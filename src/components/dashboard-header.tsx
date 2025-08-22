import Link from 'next/link';
import {
  Home,
  ShoppingBag,
  Users,
  Settings,
  GanttChartSquare,
  Wrench,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { DashboardMobileNav } from './dashboard-mobile-nav';
import { SearchInput } from './search-input';
import { UserNav } from './user-nav';
import { Icons } from './icons';
import { DashboardBreadcrumbs } from './dashboard-breadcrumbs';


export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <DashboardMobileNav />
      <DashboardBreadcrumbs />
      <div className="relative ml-auto flex flex-1 items-center justify-end gap-4 md:grow-0">
        <SearchInput />
        <UserNav />
      </div>
    </header>
  );
}
