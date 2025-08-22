
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { saveTime } from '@/app/dashboard/ops/actions';
import { Timer, Zap } from 'lucide-react';

interface TimekeeperConsoleProps {
    eventId: string;
    stageId: string;
}

export function TimekeeperConsole({ eventId, stageId }: TimekeeperConsoleProps) {
  const [bib, setBib] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const handleKeyPress = (key: string) => {
    if (key === 'del') {
      setBib((prev) => prev.slice(0, -1));
    } else {
      setBib((prev) => prev + key);
    }
  };

  const handleSubmitTime = async (type: 'start' | 'finish') => {
    if (!bib) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please enter a Bib number.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await saveTime({
        eventId,
        stageId,
        bib,
        type,
        deviceId: 'web-kiosk-v2', 
        localMonotonicMs: Date.now(),
      });

      if (result.success) {
        toast({
            title: `Time Recorded (${result.status})`,
            description: `Bib #${bib} ${type} time saved successfully.`,
        });
        setBib('');
      } else {
         if (result.status === 'CONFLICT') {
             toast({
              variant: 'destructive',
              title: 'Submission Conflict',
              description: 'A different time was already recorded for this action. Steward review required.',
            });
         }
      }

    } catch (error) {
      console.error('Failed to save time:', error);
      toast({
        variant: 'destructive',
        title: 'Submission Error',
        description: 'Failed to save time. It may be retried automatically if offline.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const keypadKeys = [ '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'del' ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl">Timekeeping Console</CardTitle>
        <CardDescription>
            Use this interface to log start and finish times for stage <span className="font-bold">{stageId}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-center">
          <Input
            id="bib-display"
            readOnly
            value={bib || 'Enter Bib #'}
            className="h-16 text-center text-5xl font-bold tracking-wider"
          />
        </div>

        <div className="grid grid-cols-3 gap-2">
          {keypadKeys.map((key) => (
            <Button
              key={key}
              onClick={() => handleKeyPress(key)}
              variant="outline"
              className="h-20 text-2xl font-bold"
              aria-label={`Enter ${key}`}
            >
              {key === 'del' ? '⌫' : key}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button
            onClick={() => handleSubmitTime('start')}
            disabled={isSubmitting || !bib}
            className="h-24 bg-green-600 text-2xl font-bold text-white hover:bg-green-700"
          >
            <Timer className="mr-2 h-8 w-8" /> Start
          </Button>
          <Button
            onClick={() => handleSubmitTime('finish')}
            disabled={isSubmitting || !bib}
            className="h-24 bg-red-600 text-2xl font-bold text-white hover:bg-red-700"
          >
            <Zap className="mr-2 h-8 w-8" /> Finish
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
