
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
import { cn } from '@/lib/utils';

const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/dashboard/events', label: 'Events', icon: Calendar },
    { href: '/dashboard/marketplace', label: 'Marketplace', icon: ShoppingBag },
    { href: '/dashboard/community', label: 'Community', icon: Users },
];

const settingsLink = { href: '/dashboard/settings', label: 'Settings', icon: Settings };

export function DashboardMobileNav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button size="icon" variant="outline" className="md:hidden">
          <PanelLeft className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="sm:max-w-xs">
        <nav className="grid gap-6 text-lg font-medium">
          <Link
            href="/dashboard"
            className="group flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-primary text-lg font-semibold text-primary-foreground md:text-base"
             onClick={() => setIsOpen(false)}
          >
            <Icons.logo className="h-5 w-5 transition-all group-hover:scale-110" />
            <span className="sr-only">RallyStream</span>
          </L'ink>
          {navLinks.map(({ href, label, icon: Icon }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setIsOpen(false)}
                className={cn("flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground",
                 (pathname === href || (href !== '/dashboard' && pathname.startsWith(href))) && 'text-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
          ))}
           <Link
            href={settingsLink.href}
             onClick={() => setIsOpen(false)}
            className={cn("mt-auto flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground", pathname.startsWith(settingsLink.href) && 'text-foreground')}
          >
            <Settings className="h-5 w-5" />
            {settingsLink.label}
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
