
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
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
            <SidebarNav navItems={navItems} bottomNavItems={bottomNavItems} />
        </div>
      </div>
      <div className="flex flex-col">
        <DashboardHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
