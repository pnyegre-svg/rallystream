
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { applyPenalty, getLeaderboardHash } from '@/app/dashboard/ops/actions';
import { Gavel, Loader2 } from 'lucide-react';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const penaltySchema = z.object({
  bib: z.string().min(1, 'Bib number is required.'),
  penaltySeconds: z.coerce
    .number()
    .int()
    .positive('Penalty must be a positive number.'),
  reason: z.string().min(1, 'A reason is required.'),
});

type PenaltyFormValues = z.infer<typeof penaltySchema>;
type SubmissionStatus = 'idle' | 'submitting' | 'polling' | 'success' | 'timeout';

const reasonCodes = [
    { value: "JUMP_START", label: "Jump Start" },
    { value: "SPEEDING", label: "Speeding Violation" },
    { value: "WAYPOINT_MISS", label: "Waypoint Missed" },
    { value: "LATE_CHECKIN", label: "Late Check-in" },
    { value: "RED_FLAG_CREDIT", label: "Red Flag Time Credit (-ve value)" },
    { value: "SUPER_RALLY", label: "Super Rally Penalty" },
    { value: "TECHNICAL_DSQ", label: "Technical Disqualification" },
    { value: "OTHER", label: "Other" },
];

interface StewardConsoleProps {
    eventId: string;
    stageId: string;
}

export function StewardConsole({ eventId, stageId }: StewardConsoleProps) {
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatus>('idle');
  const [initialHash, setInitialHash] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const { toast } = useToast();

  const form = useForm<PenaltyFormValues>({
    resolver: zodResolver(penaltySchema),
    defaultValues: {
      bib: '',
      penaltySeconds: 10,
      reason: 'LATE_CHECKIN',
    },
  });

  const handleConfirmedSubmit = async (values: PenaltyFormValues) => {
    setSubmissionStatus('submitting');
    try {
      const currentHash = await getLeaderboardHash(eventId, stageId);
      setInitialHash(currentHash);
      
      await applyPenalty({...values, eventId, stageId });
      toast({
        title: 'Applying Penalty...',
        description: `Submitting penalty for Bib #${values.bib}. Waiting for leaderboard update...`,
      });
      setSubmissionStatus('polling');
    } catch (error) {
      console.error('Failed to apply penalty:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to apply penalty. Please try again.',
      });
      setSubmissionStatus('idle');
    }
  }

  const onSubmit = async (values: PenaltyFormValues) => {
    if (values.penaltySeconds > 600) { // 10 minutes
      setShowConfirmation(true);
    } else {
      handleConfirmedSubmit(values);
    }
  };

  useEffect(() => {
    if (submissionStatus !== 'polling') return;

    const interval = setInterval(async () => {
      const newHash = await getLeaderboardHash(eventId, stageId);
      if (newHash && newHash !== initialHash) {
        setSubmissionStatus('success');
      }
    }, 1000);

    const timeout = setTimeout(() => {
      if (submissionStatus === 'polling') {
        setSubmissionStatus('timeout');
      }
    }, 8000); // 8-second timeout

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [submissionStatus, initialHash, eventId, stageId]);

  useEffect(() => {
    if (submissionStatus === 'success') {
      toast({
        title: 'Penalty Applied Successfully',
        description: 'The leaderboard has been updated.',
      });
      form.reset({ ...form.getValues(), bib: '' });
      setSubmissionStatus('idle');
    } else if (submissionStatus === 'timeout') {
      toast({
        variant: 'destructive',
        title: 'Confirmation Timeout',
        description: 'Leaderboard update was not confirmed within 8 seconds. It may still be processing.',
      });
      setSubmissionStatus('idle');
    }
  }, [submissionStatus, form, toast]);

  const isSubmitting = submissionStatus === 'submitting' || submissionStatus === 'polling';
  const buttonText = () => {
    switch (submissionStatus) {
      case 'submitting': return 'Submitting...';
      case 'polling': return 'Confirming...';
      default: return 'Apply Penalty';
    }
  };
  
  const currentPenaltySeconds = form.watch('penaltySeconds');

  return (
     <AlertDialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                    <Gavel /> Apply Penalty
                </CardTitle>
                <CardDescription>
                    Manually apply a time penalty or adjustment to a competitor for stage <span className="font-bold">{stageId}</span>.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6"
                    >
                        <FormField
                            control={form.control}
                            name="bib"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Bib Number</FormLabel>
                                <FormControl>
                                <Input placeholder="e.g., 42" {...field} disabled={isSubmitting} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="penaltySeconds"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Penalty (seconds)</FormLabel>
                                <FormControl>
                                <Input type="number" {...field} disabled={isSubmitting} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="reason"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Reason</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isSubmitting}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a reason" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {reasonCodes.map(code => (
                                            <SelectItem key={code.value} value={code.value}>{code.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button
                            type="submit"
                            className="w-full"
                            disabled={isSubmitting}
                        >
                            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {buttonText()}
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
        <AlertDialogContent>
             <AlertDialogHeader>
                <AlertDialogTitle>Confirm Large Penalty</AlertDialogTitle>
                <AlertDialogDescription>
                    You are about to apply a penalty of {currentPenaltySeconds} seconds ({Math.floor(currentPenaltySeconds / 60)} minutes). This is a significant adjustment. Please confirm you want to proceed.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleConfirmedSubmit(form.getValues())}>
                    Yes, Apply Penalty
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
  );
}
