
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GanttChartSquare, Wrench, ShoppingBag } from 'lucide-react';
import { Icons } from './icons';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: GanttChartSquare },
  { href: '/dashboard/ops', label: 'Operations', icon: Wrench },
  { href: '/dashboard/marketplace', label: 'Marketplace', icon: ShoppingBag },
];

export function DashboardNav() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path || pathname.startsWith(path);

  return (
    <div className="flex-1">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
        {navItems.map((item) => {
            const Icon = item.icon;
            return (
            <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary ${isActive(item.href) ? 'bg-muted text-primary' : ''}`}
            >
                <Icon className="h-4 w-4" />
                {item.label}
            </Link>
            );
        })}
        </nav>
    </div>
  );
}
