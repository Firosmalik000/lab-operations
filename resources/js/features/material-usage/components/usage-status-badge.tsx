import { Badge } from '@/components/ui/badge';
import type { UsageStatus } from '@/features/material-usage/types';
import { cn } from '@/lib/utils';

const variants = {
    DRAFT: 'outline',
    SUBMITTED: 'secondary',
    VOIDED: 'destructive',
} as const;

export function UsageStatusBadge({
    status,
    className,
}: {
    status: UsageStatus;
    className?: string;
}) {
    return (
        <Badge
            variant={variants[status]}
            className={cn(
                'text-xs',
                status === 'SUBMITTED' &&
                    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
                className,
            )}
        >
            {status}
        </Badge>
    );
}
