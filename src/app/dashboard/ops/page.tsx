
'use client';

import { Suspense } from 'react';
import { OpsConsole } from '@/components/ops-console';

export default function OpsPage() {
  return (
    <Suspense fallback={<div>Loading Operations Console...</div>}>
      <OpsConsole />
    </Suspense>
  );
}
