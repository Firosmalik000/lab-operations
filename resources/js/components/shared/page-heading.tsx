import type { ReactNode } from 'react';

export function PageHeading({
    title,
    description,
    actions,
}: {
    title: string;
    description?: string;
    actions?: ReactNode;
}) {
    return (
        <header className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="min-w-0">
                <h1 className="text-xl font-bold tracking-tight wrap-anywhere text-foreground sm:text-2xl">
                    {title}
                </h1>
                {description && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </header>
    );
}
