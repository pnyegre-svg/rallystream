'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export function DashboardBreadcrumbs() {
  const pathname = usePathname();
  const pathSegments = pathname.split('/').filter(Boolean);

  return (
    <Breadcrumb className="hidden md:flex">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink asChild>
            <Link href="/dashboard">Dashboard</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {pathSegments.slice(1).map((segment, index) => (
          <BreadcrumbItem key={segment}>
            <BreadcrumbSeparator />
            {index < pathSegments.length - 2 ? (
              <BreadcrumbLink asChild>
                <Link href={`/${pathSegments.slice(0, index + 2).join('/')}`}>
                  {segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ')}
                </Link>
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>
                {segment.charAt(0).toUpperCase() + segment.slice(1).replace('-', ' ')}
              </BreadcrumbPage>
            )}
          </BreadcrumbItem>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
