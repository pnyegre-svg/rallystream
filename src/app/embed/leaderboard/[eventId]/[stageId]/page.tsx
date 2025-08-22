
import LiveTickerClient from '@/app/events/[eventId]/stages/[stageId]/LiveTickerClient';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';
import { hashLeaderboard } from '@/lib/utils.server';

export const dynamic = 'force-static';
export const revalidate = 5;

type LeaderboardRow = {
  pos: number;
  carId: string;
  timeMs: number;
  gapMs: number;
};

type LeaderboardResponse = {
  rows: LeaderboardRow[];
  updatedAt?: string;
};


async function fetchLeaderboard(
  eventId: string,
  stageId: string
): Promise<LeaderboardResponse | null> {
  const base = process.env.NEXT_PUBLIC_FUNCTIONS_URL_EU_WEST3 || process.env.NEXT_PUBLIC_FUNCTIONS_URL;
  if (!base) {
    console.error('Functions URL is not set');
    return null;
  }
  try {
    const res = await fetch(
      `${base}/getLeaderboard?eventId=${eventId}&stageId=${stageId}`,
      { next: { revalidate: 5, tags: [`leaderboard:${eventId}:${stageId}`] } }
    );
    if (!res.ok) {
      console.error(`Failed to fetch leaderboard: ${res.status}`);
      return null;
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return null;
  }
}

export default async function LeaderboardEmbedPage({
  params,
}: {
  params: { eventId: string; stageId: string };
}) {
  const data = await fetchLeaderboard(params.eventId, params.stageId);
  const rows = data?.rows ?? [];

  return (
    <div className="p-2">
      <h1 className="mb-2 text-lg font-bold">
        Live Leaderboard - Stage {params.stageId}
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
      <LiveTickerClient eventId={params.eventId} stageId={params.stageId} />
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
