
'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  GanttChartSquare,
  PanelLeft,
  Settings,
  ShoppingBag,
  Users,
  Wrench,
} from 'lucide-react';
import { Icons } from './icons';
import { Sheet, SheetContent, SheetTrigger } from './ui/sheet';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

const navLinks = [
  {
    href: '/dashboard',
    label: 'Overview',
    icon: GanttChartSquare,
  },
  {
    href: '/dashboard/ops',
    label: 'Operations',
    icon: Wrench,
    subLinks: [
      { href: '/dashboard/ops?tab=timekeeping', label: 'Timekeeping' },
      { href: '/dashboard/ops?tab=penalties', label: 'Penalties' },
      { href: '/dashboard/ops?tab=conflicts', label: 'Conflicts' },
    ]
  },
  { href: '/dashboard/marketplace', label: 'Marketplace', icon: ShoppingBag },
];

const settingsLink = {
  href: '/dashboard/settings',
  label: 'Settings',
  icon: Settings,
};

export function DashboardMobileNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = React.useState(false);

  const isActive = (href: string) => {
    const isBasePath = pathname === href.split('?')[0];
    if (!isBasePath) return false;
    
    // For links with query params, check if they match too
    const linkParams = new URLSearchParams(href.split('?')[1] || '');
    if (Array.from(linkParams.keys()).length > 0) {
        let allParamsMatch = true;
        for (const [key, value] of linkParams.entries()) {
            if (searchParams.get(key) !== value) {
                allParamsMatch = false;
                break;
            }
        }
        return allParamsMatch;
    }
    
    return true;
  };
  
  const isParentActive = (href: string) => pathname.startsWith(href);


  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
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
            onClick={() => setIsOpen(false)}
          >
            <Icons.logo className="h-5 w-5 transition-all group-hover:scale-110" />
            <span className="sr-only">RallyStream</span>
          </Link>
          {navLinks.map(({ href, label, icon: Icon, subLinks }) =>
            subLinks ? (
              <Accordion type="single" collapsible key={label} className="w-full">
                <AccordionItem value={label} className="border-b-0">
                  <AccordionTrigger className={cn(
                    "flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground hover:no-underline",
                     isParentActive(href) && "text-foreground"
                  )}>
                    <div className="flex items-center gap-4">
                      <Icon className="h-5 w-5" />
                      {label}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pl-8">
                    <div className="flex flex-col space-y-2">
                    {subLinks.map(sub => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        onClick={() => setIsOpen(false)}
                        className={cn(
                          'rounded-md px-2 py-1 text-muted-foreground hover:text-foreground',
                          isActive(sub.href) && 'bg-accent text-accent-foreground'
                        )}
                      >
                        {sub.label}
                      </Link>
                    ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ) : (
              <Link
                key={label}
                href={href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  'flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground',
                  isParentActive(href) && 'text-foreground'
                )}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            )
          )}
          <Link
            href={settingsLink.href}
            onClick={() => setIsOpen(false)}
            className={cn(
              'mt-auto flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground',
              isParentActive(settingsLink.href) && 'text-foreground'
            )}
          >
            <Settings className="h-5 w-5" />
            {settingsLink.label}
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
