import { router, usePage } from '@inertiajs/react';
import { Check, ChevronsUpDown, FlaskConical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function LaboratorySwitcher() {
    const { laboratory } = usePage().props;
    const current = laboratory?.current;
    const available = laboratory?.available ?? [];

    if (!current) {
        return null;
    }

    if (available.length <= 1) {
        return (
            <div className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border/60 bg-muted/40 px-2.5 text-xs font-medium text-foreground">
                <FlaskConical className="size-3.5 text-primary" />
                <span className="max-w-[min(38vw,10rem)] truncate">
                    {current.name}
                </span>
            </div>
        );
    }

    const switchTo = (laboratoryId: number) => {
        if (laboratoryId === current.id) {
            return;
        }

        router.post(
            '/active-laboratory',
            { laboratory_id: laboratoryId },
            { preserveScroll: true },
        );
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="sm"
                    className="h-10 gap-1.5 px-2.5 text-xs font-medium sm:h-8"
                    aria-label="Pilih portal laboratorium"
                >
                    <FlaskConical className="size-3.5 text-primary" />
                    <span className="max-w-[min(38vw,10rem)] truncate">
                        {current.name}
                    </span>
                    <ChevronsUpDown className="size-3.5 text-muted-foreground" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                    Portal Laboratorium
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {available.map((lab) => {
                    const isActive = lab.id === current.id;

                    return (
                        <DropdownMenuItem
                            key={lab.id}
                            onClick={() => switchTo(lab.id)}
                            className="flex items-center justify-between gap-2"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                    {lab.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {lab.code}
                                </p>
                            </div>
                            {isActive && (
                                <Check className="size-4 shrink-0 text-primary" />
                            )}
                        </DropdownMenuItem>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
