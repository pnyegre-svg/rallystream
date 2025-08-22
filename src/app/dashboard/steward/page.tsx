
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
import { useToast } from '@/hooks/use-toast';
import { applyPenalty } from './actions';
import { Gavel, ShieldAlert } from 'lucide-react';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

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
            Apply penalties and resolve timing conflicts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="penalties">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="penalties">Penalties</TabsTrigger>
              <TabsTrigger value="conflicts">Conflicts</TabsTrigger>
            </TabsList>
            <TabsContent value="penalties">
              <p className="mb-4 text-sm text-muted-foreground">
                Manually apply a time penalty or adjustment to a competitor.
              </p>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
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
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Applying...' : 'Apply Penalty'}
                  </Button>
                </form>
              </Form>
            </TabsContent>
            <TabsContent value="conflicts">
              <Alert>
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle>Conflict Resolution</AlertTitle>
                <AlertDescription>
                  When a timekeeping device submits a record that conflicts with
                  an existing one, it will appear here. You can then choose to
                  keep the original, accept the new one, or manually apply a
                  correction.
                </AlertDescription>
              </Alert>
              <div className="mt-4 text-center text-sm text-muted-foreground">
                No active conflicts.
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
