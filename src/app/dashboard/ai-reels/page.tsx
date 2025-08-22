import type { Metadata } from 'next';
import { RallyReelForm } from './form';
import { Bot } from 'lucide-react';

export const metadata: Metadata = {
  title: 'AI Rally Reel Generator | RallyStream',
  description: 'Create automated short clip reels for Rally Highlights.',
};

export default function AiReelsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          AI Rally Reel Generator
        </h1>
        <p className="text-muted-foreground">
          Summarize and create automated short clip reels for your rally
          highlights.
        </p>
      </div>
      <div className="mx-auto w-full max-w-2xl">
        <RallyReelForm />
      </div>
    </div>
  );
}
