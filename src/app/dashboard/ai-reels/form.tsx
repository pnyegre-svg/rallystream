'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createRallyReel, type State } from '@/app/actions';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Bot, Loader2, UploadCloud, Video } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Bot className="mr-2 h-4 w-4" />
          Generate Reel
        </>
      )}
    </Button>
  );
}

export function RallyReelForm() {
  const initialState: State = { message: null, errors: {} };
  const [state, dispatch] = useFormState(createRallyReel, initialState);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [videoDataUri, setVideoDataUri] = useState<string | null>(null);
  const { toast } = useToast();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: 'destructive',
          title: 'File too large',
          description: 'Please upload a video file smaller than 4MB.',
        });
        setVideoPreview(null);
        setVideoDataUri(null);
        event.target.value = ''; // Reset file input
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setVideoPreview(URL.createObjectURL(file));
        setVideoDataUri(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
        setVideoPreview(null);
        setVideoDataUri(null);
    }
  };

  const formAction = (formData: FormData) => {
    if (videoDataUri) {
      formData.append('videoFootageDataUri', videoDataUri);
      dispatch(formData);
    } else {
        toast({
            variant: 'destructive',
            title: 'No video selected',
            description: 'Please upload a video file to generate a reel.',
        });
    }
  };

  return (
    <Card>
      <form action={formAction}>
        <CardHeader>
          <CardTitle>Create Highlight Reel</CardTitle>
          <CardDescription>
            Provide an event description and upload a video clip. The AI will
            generate an 8-second highlight reel. This may take a few minutes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="eventDescription">Event Description</Label>
            <Textarea
              id="eventDescription"
              name="eventDescription"
              placeholder="e.g., 'A dramatic run through the forest stage, featuring a close call at the hairpin turn and a big jump over the crest.'"
              required
              rows={3}
            />
            {state.errors?.eventDescription && (
              <p className="text-sm font-medium text-destructive">
                {state.errors.eventDescription[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="video">Video Footage (Max 4MB)</Label>
            <div className="flex items-center justify-center w-full">
              <label htmlFor="video" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                      <p className="text-xs text-muted-foreground">MP4, MOV, AVI (MAX. 4MB)</p>
                  </div>
                  <Input id="video" name="video" type="file" className="hidden" accept="video/*" onChange={handleFileChange} />
              </label>
            </div>
            {videoPreview && (
                <div className="mt-4">
                    <p className="text-sm font-medium">Video Preview:</p>
                    <video src={videoPreview} controls className="w-full rounded-md mt-2" />
                </div>
            )}
            {state.errors?.videoFootageDataUri && (
              <p className="text-sm font-medium text-destructive">
                {state.errors.videoFootageDataUri[0]}
              </p>
            )}
          </div>

          {state.message && !state.data && (
            <p className="text-sm font-medium text-destructive">{state.message}</p>
          )}

          {state.data?.highlightReel && (
            <div className="space-y-2 rounded-lg border bg-green-50 p-4 dark:bg-green-950">
              <h3 className="flex items-center font-semibold text-green-800 dark:text-green-200">
                <Video className="mr-2 h-5 w-5" />
                Your Highlight Reel is Ready!
              </h3>
              <video
                src={state.data.highlightReel}
                controls
                className="w-full rounded-md"
              />
            </div>
          )}
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
