
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { OpsHeader } from './ops-header';
import { TimekeeperConsole } from './ops-timekeeper-console';
import { StewardConsole } from './ops-steward-console';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const getInitialTab = (mode: string | null) => {
  switch (mode) {
    case 'timekeeper':
      return 'timekeeping';
    case 'steward':
      return 'penalties';
    case 'organizer':
      return 'conflicts';
    default:
      return 'timekeeping';
  }
}

export function OpsConsole() {
  const searchParams = useSearchParams();
  const [eventId, setEventId] = useState('rally-finland-2024');
  const [stageId, setStageId] = useState('SS1');
  const [activeTab, setActiveTab] = useState(getInitialTab(searchParams.get('mode')));

  // Update URL when tab changes, preserving the mode
  useEffect(() => {
    const mode = searchParams.get('mode');
    const params = new URLSearchParams();
    if (mode) params.set('mode', mode);
    params.set('tab', activeTab);
    window.history.pushState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [activeTab, searchParams]);

  // Update tab if mode changes
  useEffect(() => {
    setActiveTab(getInitialTab(searchParams.get('mode')));
  }, [searchParams]);

  return (
    <div className="grid flex-1 items-start gap-4">
      <div className="flex items-center gap-4">
        <OpsHeader
            eventId={eventId}
            stageId={stageId}
            onEventChange={setEventId}
            onStageChange={setStageId}
        />
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timekeeping">Timekeeping</TabsTrigger>
          <TabsTrigger value="penalties">Penalties</TabsTrigger>
          <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
        </TabsList>
        <TabsContent value="timekeeping">
          <TimekeeperConsole eventId={eventId} stageId={stageId} />
        </TabsContent>
        <TabsContent value="penalties">
            <StewardConsole eventId={eventId} stageId={stageId} />
        </TabsContent>
        <TabsContent value="conflicts">
          <div className="flex items-center justify-center rounded-lg border border-dashed shadow-sm h-[450px]">
            <div className="flex flex-col items-center gap-1 text-center">
              <h3 className="text-2xl font-bold tracking-tight">
                No Active Conflicts
              </h3>
              <p className="text-sm text-muted-foreground">
                Conflicting time submissions will appear here for resolution.
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
