
'use client';

import { useState } from 'react';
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
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { applyPenalty } from './actions';
import { Gavel } from 'lucide-react';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

const penaltySchema = z.object({
  eventId: z.string().min(1, 'Event ID is required.'),
  stageId: z.string().min(1, 'Stage ID is required.'),
  bib: z.string().min(1, 'Bib number is required.'),
  penaltySeconds: z.coerce
    .number()
    .int()
    .positive('Penalty must be a positive number.'),
  reason: z.string().min(1, 'A reason is required.'),
});

type PenaltyFormValues = z.infer<typeof penaltySchema>;

export default function StewardPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const form = useForm<PenaltyFormValues>({
    resolver: zodResolver(penaltySchema),
    defaultValues: {
      eventId: 'rally-finland-2024',
      stageId: 'SS1',
      bib: '',
      penaltySeconds: 10,
      reason: 'Late Check-in',
    },
  });

  const onSubmit = async (values: PenaltyFormValues) => {
    setIsSubmitting(true);
    try {
      const result = await applyPenalty(values);
      toast({
        title: 'Penalty Applied',
        description: `Successfully applied a ${values.penaltySeconds}s penalty to Bib #${values.bib}.`,
      });
      form.reset({ ...form.getValues(), bib: '' }); // Clear bib field
    } catch (error) {
      console.error('Failed to apply penalty:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to apply penalty. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto flex max-w-lg flex-col items-center justify-center p-4">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Gavel /> Steward Console
          </CardTitle>
          <CardDescription>
            Apply penalties or time adjustments to competitors.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="eventId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Event ID</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="stageId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stage ID</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bib"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bib Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 42" {...field} />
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
                      <Input type="number" {...field} />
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
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Applying...' : 'Apply Penalty'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
