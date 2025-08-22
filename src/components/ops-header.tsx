
'use client';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface OpsHeaderProps {
    eventId: string;
    stageId: string;
    onEventChange: (eventId: string) => void;
    onStageChange: (stageId: string) => void;
}

export function OpsHeader({ eventId, stageId, onEventChange, onStageChange }: OpsHeaderProps) {
  // Mock data for selectors. In a real app, this would be fetched.
  const events = [{ id: 'rally-finland-2024', name: 'Rally Finland 2024' }];
  const stages = Array.from({ length: 12 }, (_, i) => ({
    id: `SS${i + 1}`,
    name: `Stage ${i + 1}`,
  }));

  return (
    <div className="flex w-full items-center gap-4">
       <div className="flex flex-col gap-1.5">
         <span className="text-sm font-medium text-muted-foreground">Event</span>
         <Select value={eventId} onValueChange={onEventChange}>
            <SelectTrigger className="w-48">
                <SelectValue placeholder="Select Event" />
            </SelectTrigger>
            <SelectContent>
                {events.map((e) => (
                    <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                ))}
            </SelectContent>
        </Select>
       </div>
       <div className="flex flex-col gap-1.5">
         <span className="text-sm font-medium text-muted-foreground">Stage</span>
        <Select value={stageId} onValueChange={onStageChange}>
            <SelectTrigger className="w-48">
                <SelectValue placeholder="Select Stage" />
            </SelectTrigger>
            <SelectContent>
                {stages.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                ))}
            </SelectContent>
        </Select>
       </div>
    </div>
  );
}
