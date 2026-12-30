import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profil',
        href: edit(),
        icon: null,
    },
    {
        title: 'Keamanan',
        href: editSecurity(),
        icon: null,
    },
    {
        title: 'Tampilan',
        href: editAppearance(),
        icon: null,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <div className="flex w-full flex-col gap-6 p-4 sm:p-6 @min-[54rem]/portal:p-8">
            <Heading
                title="Pengaturan"
                description="Kelola profil dan pengaturan akun Anda"
            />

            <div className="flex flex-col gap-6 @min-[54rem]/portal:flex-row @min-[54rem]/portal:gap-10">
                <aside className="w-full @min-[54rem]/portal:w-52 @min-[54rem]/portal:shrink-0">
                    <nav
                        className="flex flex-row flex-wrap gap-1 @min-[54rem]/portal:flex-col @min-[54rem]/portal:gap-0 @min-[54rem]/portal:space-y-1"
                        aria-label="Pengaturan"
                    >
                        {sidebarNavItems.map((item, index) => (
                            <Button
                                key={`${toUrl(item.href)}-${index}`}
                                size="sm"
                                variant="ghost"
                                asChild
                                className={cn(
                                    'justify-start @min-[54rem]/portal:w-full',
                                    {
                                        'bg-muted': isCurrentOrParentUrl(
                                            item.href,
                                        ),
                                    },
                                )}
                            >
                                <Link href={item.href}>
                                    {item.icon && (
                                        <item.icon className="h-4 w-4" />
                                    )}
                                    {item.title}
                                </Link>
                            </Button>
                        ))}
                    </nav>
                </aside>

                <Separator className="@min-[54rem]/portal:hidden" />

                <div className="min-w-0 flex-1">
                    <section className="w-full max-w-3xl space-y-10 wrap-anywhere">
                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}
