
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/events', label: 'Events' },
  { href: '/dashboard/marketplace', label: 'Marketplace' },
  { href: '/dashboard/community', label: 'Community' },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center space-x-2 md:flex">
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={cn(
            buttonVariants({ variant: 'ghost', size: 'sm' }),
            (pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))) &&
              'bg-accent text-accent-foreground',
            'justify-start'
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
