'use server';

/**
 * @fileOverview A flow to generate a short highlight reel from a rally event.
 *
 * - generateRallyReel - A function that generates a highlight reel from rally data.
 * - GenerateRallyReelInput - The input type for the generateRallyReel function.
 * - GenerateRallyReelOutput - The return type for the generateRallyReel function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRallyReelInputSchema = z.object({
  eventDescription: z
    .string()
    .describe('A description of the rally event, including key moments and highlights.'),
  videoFootageDataUri: z
    .string()
    .describe(
      'A video of the rally, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Corrected typo here
    ),
});
export type GenerateRallyReelInput = z.infer<typeof GenerateRallyReelInputSchema>;

const GenerateRallyReelOutputSchema = z.object({
  highlightReel: z
    .string()
    .describe('A short highlight reel of the rally event in video format (mp4).'),
});

export type GenerateRallyReelOutput = z.infer<typeof GenerateRallyReelOutputSchema>;

export async function generateRallyReel(input: GenerateRallyReelInput): Promise<GenerateRallyReelOutput> {
  return generateRallyReelFlow(input);
}

const generateRallyReelPrompt = ai.definePrompt({
  name: 'generateRallyReelPrompt',
  input: {schema: GenerateRallyReelInputSchema},
  output: {schema: GenerateRallyReelOutputSchema},
  prompt: `You are an AI that generates short highlight reels from rally events.

  Given a description of the rally event and video footage, create a highlight reel focusing on the most exciting moments.

  Event Description: {{{eventDescription}}}
  Video Footage: {{media url=videoFootageDataUri}}
  config: {
    durationSeconds: 8,
    aspectRatio: '16:9',
  }

  Please ensure the highlight reel is engaging and captures the essence of the rally.
  The video should be returned as data URI.
  `,
});

const generateRallyReelFlow = ai.defineFlow(
  {
    name: 'generateRallyReelFlow',
    inputSchema: GenerateRallyReelInputSchema,
    outputSchema: GenerateRallyReelOutputSchema,
  },
  async input => {
    let { operation } = await ai.generate({
      model: 'googleai/veo-2.0-generate-001',
      prompt: [
        {
          text: input.eventDescription,
        },
        {
          media: {
            url: input.videoFootageDataUri,
          },
        },
      ],
      config: {
        durationSeconds: 8,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes. Note that this may take some time, maybe even up to a minute. Design the UI accordingly.
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      // Sleep for 5 seconds before checking again.
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video) {
      throw new Error('Failed to find the generated video');
    }
    //await downloadVideo(video, 'output.mp4');

    return {
      highlightReel: video.media!.url,
    };
  }
);
