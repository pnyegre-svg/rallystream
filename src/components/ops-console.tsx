
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { OpsHeader } from './ops-header';
import { TimekeeperConsole } from './ops-timekeeper-console';
import { StewardConsole } from './ops-steward-console';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function OpsConsole() {
  const searchParams = useSearchParams();
  const [eventId, setEventId] = useState('rally-finland-2024');
  const [stageId, setStageId] = useState('SS1');
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'timekeeping');

  // Update URL when tab changes
  useEffect(() => {
    const newurl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?tab=${activeTab}`;
    window.history.pushState({path:newurl},'',newurl);
  }, [activeTab]);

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
