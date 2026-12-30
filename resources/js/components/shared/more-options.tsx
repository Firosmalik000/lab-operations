import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export type OptionsPage<T> = {
    data: T[];
    current_page: number;
    next_page_url: string | null;
};

export function MoreOptions({
    page,
    field,
    label,
}: {
    page: OptionsPage<unknown>;
    field: string;
    label: string;
}) {
    const [loading, setLoading] = useState(false);
    if (!page.next_page_url) return null;
    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => {
                setLoading(true);
                router.reload({
                    only: [field],
                    headers: {
                        'X-Options-Page': String(page.current_page + 1),
                    },
                    onFinish: () => setLoading(false),
                });
            }}
        >
            {loading ? 'Memuat…' : 'Muat lebih banyak ' + label}
        </Button>
    );
}
