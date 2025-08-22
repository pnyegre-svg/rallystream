"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase.client";
import { doc, onSnapshot } from "firebase/firestore";

type Entry = {
  bib: string; driver?: string; vehicle?: string;
  totalMs: number; gapToLeadMs: number; position: number; delta: number;
};

export default function LiveTickerClient({ eventId, stageId }:{eventId:string; stageId:string}) {
  const [entries, setEntries] = useState<Entry[]|null>(null);

  useEffect(() => {
    const ref = doc(db, `events/${eventId}/leaderboards/${stageId}`);
    const unsub = onSnapshot(ref, (snap) => {
      const data = snap.data() as { entries?: Entry[] } | undefined;
      setEntries(data?.entries ?? null);
    });
    return () => unsub();
  }, [eventId, stageId]);

  if (!entries) return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-muted-foreground">Live updates</h2>
      <p className="text-sm text-muted-foreground">Waiting for live data...</p>
    </div>
  );

  return (
    <div className="mt-6">
      <h2 className="text-sm font-semibold text-muted-foreground">Live updates</h2>
      <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2 md:grid-cols-3">
        {entries.slice(0, 6).map(e => (
          <li key={e.bib} className="rounded-md border bg-card p-3 shadow-sm transition-all animate-in fade-in-50">
            <div className="flex items-center justify-between">
              <div className="font-bold">#{e.position} • Bib {e.bib}</div>
              <div className={`text-xs font-bold ${e.delta > 0 ? "text-green-500" : e.delta < 0 ? "text-red-500" : "text-muted-foreground"}`}>
                Δ {e.delta > 0 ? `+${e.delta}` : e.delta}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              Gap: {e.gapToLeadMs > 0 ? `+${(e.gapToLeadMs/1000).toFixed(1)}s` : '-'}
            </div>
             <div className="text-sm text-muted-foreground">
              Total: {(e.totalMs/1000).toFixed(1)}s
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
