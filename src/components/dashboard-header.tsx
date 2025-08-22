import Link from 'next/link';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { DashboardMobileNav } from './dashboard-mobile-nav';
import { SearchInput } from './search-input';
import { UserNav } from './user-nav';
import { DashboardBreadcrumbs } from './dashboard-breadcrumbs';

export default function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <DashboardMobileNav />
      <DashboardBreadcrumbs />
      <div className="relative ml-auto flex-1 md:grow-0">
        <SearchInput />
      </div>
      <UserNav />
    </header>
  );
}
