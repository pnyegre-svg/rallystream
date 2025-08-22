import { DashboardMobileNav } from './dashboard-mobile-nav';
import { SearchInput } from './search-input';
import { UserNav } from './user-nav';
import { DashboardBreadcrumbs } from './dashboard-breadcrumbs';
import { DashboardNav } from './dashboard-nav';
import Link from 'next/link';
import { Icons } from './icons';

export default function DashboardHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <DashboardMobileNav />
       <div className="hidden items-center gap-6 md:flex">
        <Link href="/" className="flex items-center space-x-2">
            <Icons.logo className="h-6 w-6" aria-hidden />
            <span className="font-bold">RallyStream</span>
        </Link>
        <DashboardNav />
       </div>

      <div className="relative ml-auto flex flex-1 items-center justify-end gap-4 md:grow-0">
         <div className="hidden md:block">
          <SearchInput />
        </div>
        <UserNav />
      </div>
    </header>
  );
}
