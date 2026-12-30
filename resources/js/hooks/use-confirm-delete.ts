import { router } from '@inertiajs/react';
import { useState } from 'react';

export function useConfirmDelete<T>(url: (item: T) => string) {
    const [target, select] = useState<T | null>(null);
    const [loading, setLoading] = useState(false);

    const onConfirm = () => {
        if (target === null || loading) return;
        setLoading(true);
        router.delete(url(target), {
            preserveScroll: true,
            onSuccess: () => select(null),
            onFinish: () => setLoading(false),
        });
    };

    const onOpenChange = (open: boolean) => {
        if (!open && !loading) select(null);
    };

    return {
        target,
        select,
        dialog: { open: target !== null, loading, onConfirm, onOpenChange },
    };
}
