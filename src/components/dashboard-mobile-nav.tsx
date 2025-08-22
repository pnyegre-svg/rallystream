'use client';

import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import {
  Calendar,
  Home,
  PanelLeft,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { Icons } from './icons';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';

const navIcons = {
  Home,
  Calendar,
  ShoppingBag,
  Users,
  Settings,
} as const;

type NavIconName = keyof typeof navIcons;

const navLinks: { href: string; label: string; icon: NavIconName }[] = [
    { href: '/dashboard', label: 'Dashboard', icon: 'Home' },
    { href: '/dashboard/events', label: 'Events', icon: 'Calendar' },
    { href: '/dashboard/marketplace', label: 'Marketplace', icon: 'ShoppingBag' },
    { href: '/dashboard/community', label: 'Community', icon: 'Users' },
];

const settingsLink = { href: '/dashboard/settings', label: 'Settings', icon: 'Settings' as const };

export function DashboardMobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button size="icon" variant="outline" className="sm:hidden">
          <PanelLeft className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="sm:max-w-xs">
        <nav className="grid gap-6 text-lg font-medium">
          <Link
            href="/dashboard"
            className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
          >
            <Icons.logo className="h-5 w-5 transition-all group-hover:scale-110" />
            <span className="sr-only">RallyStream</span>
          </Link>
          {navLinks.map(({ href, label, icon }) => {
            const Icon = navIcons[icon];
            return (
              <Link
                key={label}
                href={href}
                className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            );
          })}
          <Link
            href={settingsLink.href}
            className="mt-auto flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground"
          >
            <Settings className="h-5 w-5" />
            {settingsLink.label}
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
