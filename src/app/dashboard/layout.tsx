
import { SidebarNav } from '@/components/sidebar-nav';
import { DashboardHeader } from '@/components/dashboard-header';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: 'Home' as const },
  { href: '/dashboard/ops', label: 'Operations', icon: 'Wrench' as const },
  { href: '/dashboard/marketplace', label: 'Marketplace', icon: 'ShoppingBag' as const },
];

const bottomNavItems = [
    { href: '/dashboard/settings', label: 'Settings', icon: 'Settings' as const },
];


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full">
        <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
            <SidebarNav navItems={navItems} bottomNavItems={bottomNavItems} />
        </aside>
      <div className="flex flex-1 flex-col sm:pl-14">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto bg-muted/40 p-4 md:gap-8 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
