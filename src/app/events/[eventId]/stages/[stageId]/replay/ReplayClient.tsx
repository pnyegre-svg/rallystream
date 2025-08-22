"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useEffect, useMemo, useRef, useState } from "react";

type Entry = { bib:string; position:number; totalMs:number; gapToLeadMs:number };
type Frame = { t:number; entries: Entry[] };

function msToS(ms:number){ return (ms/1000).toFixed(1) + "s"; }

export default function ReplayClient({ frames, stageId }:{ frames: Frame[]; stageId: string }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState("1"); // 1x, 2x
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const frame = frames[i] ?? null;
  const max = Math.max(0, frames.length - 1);

  // Draw current frame on canvas (simple bar list)
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const W = c.width = 960;
    const H = c.height = 540;

    // bg
    ctx.fillStyle = "#0b0b0c";
    ctx.fillRect(0,0,W,H);

    // title
    ctx.fillStyle = "#e5e7eb";
    ctx.font = "20px system-ui, -apple-system, Segoe UI, Roboto";
    ctx.fillText(`Stage ${stageId} — Replay`, 24, 36);

    // timestamp
    if (frame) {
      ctx.fillStyle = "#9ca3af";
      ctx.font = "16px system-ui";
      ctx.fillText(`t=${msToS(frame.t)}`, W-160, 36);
    }

    // list header
    ctx.fillStyle = "#e5e7eb";
    ctx.font = "16px system-ui";
    ctx.fillText("#", 40, 70);
    ctx.fillText("Bib", 80, 70);
    ctx.fillText("Total", 160, 70);
    ctx.fillText("Gap", 260, 70);

    // rows
    const entries = frame?.entries ?? [];
    const rowH = 28;
    entries.slice(0, 12).forEach((e, idx) => {
      const y = 100 + idx*rowH;
      // position
      ctx.fillStyle = "#e5e7eb";
      ctx.fillText(String(e.position), 40, y);

      // bib
      ctx.fillStyle = "#f87171";
      ctx.fillText(e.bib, 80, y);

      // total
      ctx.fillStyle = "#e5e7eb";
      ctx.fillText(msToS(e.totalMs), 160, y);

      // gap
      ctx.fillStyle = e.gapToLeadMs === 0 ? "#22c55e" : "#e5e7eb";
      ctx.fillText(msToS(e.gapToLeadMs), 260, y);

      // bar showing relative time
      const barX = 360; 
      const lastEntryTotalMs = entries[entries.length - 1]?.totalMs;
      const currentEntryTotalMs = e.totalMs;
      const barW = Math.max(4, (W-420) * (currentEntryTotalMs / (lastEntryTotalMs || currentEntryTotalMs || 1)));
      ctx.fillStyle = "rgba(239,68,68,0.6)";
      ctx.fillRect(barX, y-16, barW, 18);
    });
  }, [frame, stageId]);

  // Playback loop
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const playbackSpeed = Number(speed);
    const step = () => {
      const now = performance.now();
      if (now - last > 1000/ (30 * playbackSpeed)) {
        setI((prev) => (prev >= max ? 0 : prev + 1));
        last = now;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, max]);

  // Export .webm (10–20s)
  const startExport = async () => {
    const c = canvasRef.current;
    if (!c) return;
    const stream = c.captureStream(30); // 30fps
    const rec = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" });
    chunksRef.current = [];
    mediaRecorderRef.current = rec;
    rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
    rec.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `replay-${stageId}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    };
    rec.start();
    setPlaying(true);
    // Stop after 15s by default
    setTimeout(() => {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      setPlaying(false);
    }, 15000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <Button onClick={() => setPlaying((p)=>!p)} disabled={!frames.length} variant="outline" size="sm">
          {playing ? "Pause" : "Play"}
        </Button>
        <div className="flex items-center gap-2">
          <Label htmlFor="speed-select" className="text-sm">Speed</Label>
          <Select value={speed} onValueChange={setSpeed}>
            <SelectTrigger id="speed-select" className="w-[80px]">
              <SelectValue placeholder="Speed" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0.5">0.5x</SelectItem>
              <SelectItem value="1">1x</SelectItem>
              <SelectItem value="1.5">1.5x</SelectItem>
              <SelectItem value="2">2x</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={()=>startExport()} disabled={!frames.length} variant="outline" size="sm">
          Export 15s .webm
        </Button>
      </div>

      {/* timeline scrubber */}
      <Input
        type="range"
        min={0}
        max={max}
        step={1}
        className="w-full"
        value={i}
        onChange={(e)=> setI(Number(e.target.value))}
        disabled={!frames.length}
      />

      {/* canvas output */}
      <div className="overflow-hidden rounded-lg border bg-card">
        <canvas ref={canvasRef} width={960} height={540} className="mx-auto" />
      </div>
    </div>
  );
}
