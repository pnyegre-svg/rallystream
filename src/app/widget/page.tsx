
'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import Image from 'next/image';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

type LeaderboardRow = {
  pos: number;
  carId: string;
  timeMs: number;
  gapMs: number;
  penaltiesMs: number;
  status: string;
};

type LeaderboardResponse = {
  rows: LeaderboardRow[];
  hash: string;
  updatedAt?: string;
};

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    const error: any = new Error('An error occurred while fetching the data.');
    error.info = await res.json();
    error.status = res.status;
    throw error;
  }
  const data: LeaderboardResponse = await res.json();
  return data;
};

function LeaderboardWidget() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get('event');
  const stageId = searchParams.get('stage');

  const base = process.env.NEXT_PUBLIC_FUNCTIONS_URL_EU_WEST3 || process.env.NEXT_PUBLIC_FUNCTIONS_URL;
  const apiUrl = eventId && stageId && base
    ? `${base}/getLeaderboard?eventId=${eventId}&stageId=${stageId}`
    : null;

  const { data, error, isLoading } = useSWR(
      apiUrl,
      fetcher,
      {
          refreshInterval: 5000,
          compare: (a, b) => a?.hash === b?.hash, // Use ETag-like hash to prevent re-renders
      }
  );

  if (!eventId || !stageId) {
    return <div className="p-4 text-sm text-destructive">Error: Missing 'event' or 'stage' parameter.</div>;
  }
  
  if (isLoading) {
    return (
      <div className="p-2">
         <h1 className="mb-2 text-lg font-bold">
           Live Leaderboard - Stage {stageId}
         </h1>
         <div className="overflow-hidden rounded-lg border">
            <Skeleton className="h-48 w-full" />
         </div>
      </div>
    )
  }

  if (error) {
     return (
        <div className="p-4">
            <div className="rounded-md border border-destructive bg-destructive/10 p-3 text-center text-sm text-destructive">
                Could not load live data. Retrying...
            </div>
        </div>
     );
  }

  const rows = data?.rows ?? [];

  return (
    <div className="p-2">
      <h1 className="mb-2 text-lg font-bold">
        Live Leaderboard - Stage {stageId}
      </h1>
      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="h-8 px-2 py-1">#</TableHead>
              <TableHead className="h-8 px-2 py-1">Bib</TableHead>
              <TableHead className="h-8 px-2 py-1">Total</TableHead>
              <TableHead className="h-8 px-2 py-1 text-right">Gap</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.carId}>
                <TableCell className="px-2 py-1 font-medium">
                  {row.pos}
                </TableCell>
                <TableCell className="px-2 py-1">{row.carId}</TableCell>
                <TableCell className="px-2 py-1">
                  {(row.timeMs / 1000).toFixed(1)}s
                </TableCell>
                <TableCell className="px-2 py-1 text-right">
                  {row.gapMs > 0
                    ? `+${(row.gapMs / 1000).toFixed(1)}`
                    : '-'}
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  Waiting for data...
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
       <div className="mt-4 flex items-center justify-between gap-4 rounded-lg border bg-card p-2">
        <div className="flex items-center gap-2">
           <Image src="https://placehold.co/80x40.png" alt="Sponsor logo" width={80} height={40} className="rounded-md" data-ai-hint="company logo" />
           <div>
            <div className="text-sm font-semibold">MegaCorp</div>
            <div className="text-xs text-muted-foreground">Official Timing Partner</div>
           </div>
        </div>
        <a href="#" target="_blank" rel="noopener noreferrer">
            <Badge>Learn More</Badge>
        </a>
      </div>
      <p className="mt-2 text-right text-xs text-muted-foreground">
        Powered by RallyStream
      </p>
    </div>
  );
}


export default function WidgetPage() {
    return (
        <Suspense fallback={<div className="p-4">Loading...</div>}>
            <LeaderboardWidget />
        </Suspense>
    )
}
