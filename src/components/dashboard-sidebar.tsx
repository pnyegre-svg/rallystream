import { SidebarNav } from './sidebar-nav';

const navItems = [
  { href: '/dashboard', icon: 'Home' as const, label: 'Dashboard' },
  { href: '/dashboard/events', icon: 'Calendar' as const, label: 'Events' },
  { href: '/dashboard/marketplace', icon: 'ShoppingBag' as const, label: 'Marketplace' },
  { href: '/dashboard/community', icon: 'Users' as const, label: 'Community' },
];

const bottomNavItems = [
  { href: '/dashboard/settings', icon: 'Settings' as const, label: 'Settings' },
];

export default function DashboardSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
      <SidebarNav navItems={navItems} bottomNavItems={bottomNavItems} />
    </aside>
  );
}
