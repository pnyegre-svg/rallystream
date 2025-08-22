import type { Metadata } from "next";
import LiveTickerClient from "./LiveTickerClient";
export const dynamic = "force-static";
export const revalidate = 5;

type Entry = {
  bib: string; driver?: string; vehicle?: string;
  totalMs: number; gapToLeadMs: number; position: number; delta: number;
};

async function fetchLeaderboard(eventId: string, stageId: string): Promise<{ entries: Entry[]; updatedAt?: any } | null> {
  const base = process.env.NEXT_PUBLIC_FUNCTIONS_URL_EU_WEST3 || process.env.NEXT_PUBLIC_FUNCTIONS_URL;
  if (!base) {
    console.error("Functions URL is not set");
    return null;
  }
  try {
    const res = await fetch(`${base}/getLeaderboard?eventId=${eventId}&stageId=${stageId}`, { next: { revalidate: 5, tags: [`leaderboard:${eventId}:${stageId}`] } });
    if (!res.ok) {
      console.error(`Failed to fetch leaderboard: ${res.status}`);
      return null;
    }
    return res.json();
  } catch (error) {
    console.error("Error fetching leaderboard:", error);
    return null;
  }
}

export default async function Page({ params }: { params: { eventId: string; stageId: string }}) {
  const data = await fetchLeaderboard(params.eventId, params.stageId);
  const entries = data?.entries ?? [];
  return (
    <div className="container py-6">
      <h1 className="text-2xl font-bold">Stage {params.stageId} Leaderboard</h1>
      <p className="text-sm text-muted-foreground">Static render with live updates below.</p>
      <div className="mt-4 overflow-hidden rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-3 py-2 text-left">#</th>
              <th className="px-3 py-2 text-left">Bib</th>
              <th className="px-3 py-2 text-left">Driver</th>
              <th className="px-3 py-2 text-left">Total</th>
              <th className="px-3 py-2 text-left">Gap</th>
              <th className="px-3 py-2 text-left">Δ</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((e) => (
              <tr key={e.bib} className="border-t">
                <td className="px-3 py-2">{e.position}</td>
                <td className="px-3 py-2">{e.bib}</td>
                <td className="px-3 py-2">{e.driver ?? "-"}</td>
                <td className="px-3 py-2">{(e.totalMs/1000).toFixed(1)}s</td>
                <td className="px-3 py-2">{e.gapToLeadMs > 0 ? `+${(e.gapToLeadMs/1000).toFixed(1)}s` : '-'}</td>
                <td className="px-3 py-2">
                  <span className={e.delta > 0 ? "text-green-600" : e.delta < 0 ? "text-red-600" : "text-muted-foreground"}>
                    {e.delta > 0 ? `+${e.delta}` : e.delta < 0 ? `${e.delta}` : "0"}
                  </span>
                </td>
              </tr>
            ))}
             {entries.length === 0 && (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                    Waiting for data...
                    </TableCell>
                </TableRow>
             )}
          </tbody>
        </table>
      </div>

      {/* Live morphing via Firestore websockets */}
      <LiveTickerClient eventId={params.eventId} stageId={params.stageId} />
    </div>
  );
}

// Add TableRow and TableCell to the import statement at the top
import { TableRow, TableCell } from '@/components/ui/table';
