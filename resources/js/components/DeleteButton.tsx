import { router } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

export function DeleteButton({
    href,
    confirmText = 'Delete this? This cannot be undone.',
    className,
    children,
}: PropsWithChildren<{ href: string; confirmText?: string; className?: string }>) {
    return (
        <button
            type="button"
            className={className}
            onClick={() => {
                if (window.confirm(confirmText)) router.delete(href);
            }}
        >
            {children}
        </button>
    );
}
