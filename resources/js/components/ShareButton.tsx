import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';

export function ShareButton({ url, label = 'Share' }: { url: string; label?: string }) {
    const [open, setOpen] = useState(false);
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        QRCode.toDataURL(url, { width: 220, margin: 1 })
            .then(setQrDataUrl)
            .catch(() => setQrDataUrl(null));
    }, [open, url]);

    useEffect(() => {
        if (!open) {
            return;
        }

        function onClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', onClickOutside);
        return () => document.removeEventListener('mousedown', onClickOutside);
    }, [open]);

    async function copy() {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    }

    return (
        <div ref={containerRef} className="relative inline-block">
            <button type="button" onClick={() => setOpen((v) => !v)} className="font-semibold text-ink hover:underline">
                {label}
            </button>

            {open && (
                <div className="absolute right-0 z-10 mt-2 w-64 rounded-xl border border-line bg-surface p-4 shadow-lg">
                    <div className="mb-3 flex items-center justify-center">
                        {qrDataUrl ? (
                            <img src={qrDataUrl} alt="QR code" width={160} height={160} className="rounded-lg" />
                        ) : (
                            <div className="h-40 w-40 animate-pulse rounded-lg bg-surface-2" />
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            readOnly
                            value={url}
                            onFocus={(e) => e.target.select()}
                            className="flex-1 truncate rounded-lg border border-line bg-bg px-2 py-1.5 text-xs"
                        />
                        <button
                            type="button"
                            onClick={copy}
                            className="shrink-0 rounded-lg bg-accent px-2.5 py-1.5 text-xs font-semibold text-accent-ink"
                        >
                            {copied ? 'Copied' : 'Copy'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
