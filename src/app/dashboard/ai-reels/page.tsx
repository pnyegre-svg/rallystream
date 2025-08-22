import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video } from "lucide-react";
import ReelForm from "./form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Reels | RallyStream",
  description:
    "Generate short highlight reels from rally stages using your event, stage, and bib inputs.",
};

export default function AIReelsPage() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">AI Reel Generator</h1>
        <p className="text-muted-foreground">
          Create a shareable highlight in minutes. Enter an event, stage, and bib — we’ll handle the rest.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Generator */}
        <Card className="lg:col-span-2" aria-labelledby="generator-title">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" aria-hidden />
              <CardTitle id="generator-title">Generate a Reel</CardTitle>
            </div>
            <Badge variant="secondary">Beta</Badge>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="text-sm text-muted-foreground">Loading form…</div>}>
              <ReelForm />
            </Suspense>
          </CardContent>
        </Card>

        {/* Tips / How it works */}
        <Card aria-labelledby="tips-title">
          <CardHeader>
            <CardTitle id="tips-title">How it works</CardTitle>
            <CardDescription>Simple steps to a great clip.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <ol className="list-decimal pl-4 space-y-2">
              <li>Choose an event, stage, and bib.</li>
              <li>Pick a style (Hero / Recap / Teaser) and voice.</li>
              <li>Submit — we’ll assemble script, assets, VO, and render.</li>
            </ol>
            <div className="rounded-md bg-secondary/50 p-3">
              Pro tip: reruns are cached by input, so identical requests render faster and cheaper.
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
