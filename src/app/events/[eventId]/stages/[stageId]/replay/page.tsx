import ReplayClient from "./ReplayClient";
export const dynamic = "force-static";
export const revalidate = 30;

type Entry = { bib:string; position:number; totalMs:number; gapToLeadMs:number };
type Frame = { t:number; entries: Entry[] };

async function fetchFrames(eventId: string, stageId: string): Promise<{ frames: Frame[]; frameCount: number }> {
  const base = process.env.NEXT_PUBLIC_FUNCTIONS_URL;
  if (!base) {
    console.error("NEXT_PUBLIC_FUNCTIONS_URL is not set");
    return { frames: [], frameCount: 0 };
  }
  try {
    const res = await fetch(`${base}/getReplayFrames?eventId=${eventId}&stageId=${stageId}`, {
      next: { revalidate: 30 }
    });
    if (!res.ok) {
      console.error(`Failed to fetch replay frames: ${res.status}`);
      return { frames: [], frameCount: 0 };
    }
    return (await res.json());
  } catch (error) {
    console.error("Error fetching replay frames:", error);
    return { frames: [], frameCount: 0 };
  }
}

export default async function Page({ params }: { params:{ eventId:string; stageId:string }}) {
  const { frames, frameCount } = await fetchFrames(params.eventId, params.stageId);

  return (
    <div className="container py-6">
      <h1 className="text-2xl font-bold">Replay — Stage {params.stageId}</h1>
      <p className="text-sm text-muted-foreground">
        {frameCount} frames • scrub the timeline or hit play.
      </p>
      <div className="mt-4">
        {/* Client island handles playback & export */}
        <ReplayClient frames={frames} stageId={params.stageId} />
      </div>
    </div>
  );
}
