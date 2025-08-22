'use client';

import type { ReactNode } from 'react';

type RoleInfo = {
  title: string;
  description: string;
};

interface DashboardPageContentProps {
  children: ReactNode;
  role: string;
  roleInfo: Record<string, RoleInfo>;
}

export function DashboardPageContent({
  children,
  role,
  roleInfo,
}: DashboardPageContentProps) {
  const { title, description } =
    (roleInfo as Record<string, RoleInfo>)[role] ?? roleInfo.default;

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </header>
      {children}
    </div>
  );
}
