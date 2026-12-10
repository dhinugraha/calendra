import { useEffect, useRef } from 'react';

import type { CaptchaConfig } from '../types/models';

interface CaptchaApi {
    render(
        container: HTMLElement,
        options: {
            sitekey: string;
            theme: 'light' | 'dark';
            callback: (token: string) => void;
            'expired-callback': () => void;
            'error-callback': () => void;
        },
    ): string | number;
    /** Both Turnstile and reCAPTCHA expose this: the global loads before the API inside it is ready. */
    ready(callback: () => void): void;
}

declare global {
    interface Window {
        turnstile?: CaptchaApi;
        grecaptcha?: CaptchaApi;
    }
}

const SCRIPT_SRC: Record<'turnstile' | 'recaptcha', string> = {
    turnstile: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
    recaptcha: 'https://www.google.com/recaptcha/api.js?render=explicit',
};

function loadScript(src: string): Promise<void> {
    return new Promise((resolve) => {
        if (document.querySelector(`script[src="${src}"]`)) {
            resolve();
            return;
        }

        const script = document.createElement('script');
        script.src = src;
        // A script element created via createElement defaults to `async = true` even when the
        // attribute is never set explicitly (the HTML spec's "force-async" flag) — Turnstile's
        // api.js throws if it detects that, since it breaks the internal readiness tracking
        // `turnstile.ready()` depends on. Setting it to `false` here is required, not redundant.
        script.async = false;
        script.onload = () => resolve();
        document.head.appendChild(script);
    });
}

/** Renders the configured captcha widget (or nothing, when the driver is "off") and reports the token. */
export function Captcha({ config, onToken }: { config: CaptchaConfig; onToken: (token: string | null) => void }) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (config.driver === 'off' || !config.site_key || !containerRef.current) return;

        const driver = config.driver;
        const siteKey = config.site_key;
        let cancelled = false;

        loadScript(SCRIPT_SRC[driver]).then(() => {
            if (cancelled || !containerRef.current) return;

            const api = driver === 'turnstile' ? window.turnstile : window.grecaptcha;
            if (!api) return;

            const render = () => {
                if (cancelled || !containerRef.current) return;

                const isDark = document.documentElement.classList.contains('dark');

                api.render(containerRef.current, {
                    sitekey: siteKey,
                    theme: isDark ? 'dark' : 'light',
                    callback: (token) => onToken(token),
                    'expired-callback': () => onToken(null),
                    'error-callback': () => onToken(null),
                });
            };

            // The script tag firing `onload` only means the global exists, not that its render
            // API is ready yet — both providers document waiting on `.ready()` before calling it.
            if (typeof api.ready === 'function') {
                api.ready(render);
            } else {
                render();
            }
        });

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [config.driver, config.site_key]);

    if (config.driver === 'off') return null;

    return <div ref={containerRef} />;
}
