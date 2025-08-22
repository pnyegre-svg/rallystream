import { Home, Calendar, ShoppingBag, Users, Settings } from 'lucide-react';
import { SidebarNav } from './sidebar-nav';

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/dashboard/events', icon: Calendar, label: 'Events' },
  { href: '/dashboard/marketplace', icon: ShoppingBag, label: 'Marketplace' },
  { href: '/dashboard/community', icon: Users, label: 'Community' },
];

const bottomNavItems = [
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardSidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
      <SidebarNav navItems={navItems} bottomNavItems={bottomNavItems} />
    </aside>
  );
}
