
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { saveTime } from './actions';
import { Timer, Zap } from 'lucide-react';

export default function TimekeeperPage() {
  const [bib, setBib] = useState('');
  const [stageId, setStageId] = useState('SS1'); // Example stage
  const [eventId, setEventId] = useState('rally-finland-2024'); // Example event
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
        // In a real PWA, these would be more robust.
        deviceId: 'web-kiosk-v1', 
        localMonotonicMs: Date.now(),
      });

      if (result.success) {
        if (result.status === 'DUPLICATE-ACK') {
           toast({
            title: 'Already Recorded',
            description: `Time for Bib #${bib} was already saved. No action taken.`,
          });
        } else { // ACCEPTED
           toast({
            title: 'Time Recorded',
            description: `Bib #${bib} ${type} time saved successfully.`,
          });
        }
        setBib(''); // Clear bib after successful submission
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
        description:
          'Failed to save time. It will be retried automatically if you are offline.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const keypadKeys = [
    '1', '2', '3',
    '4', '5', '6',
    '7', '8', '9',
    '0', 'del'
  ];

  return (
    <div className="container mx-auto flex max-w-md flex-col items-center justify-center p-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Timekeeper</CardTitle>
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
    </div>
  );
}
