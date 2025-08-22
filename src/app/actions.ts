
'use server';

import { z } from 'zod';
import { generateRallyReel } from '@/ai/flows/generate-rally-reel';

const FormSchema = z.object({
  eventDescription: z
    .string()
    .min(10, { message: 'Event description must be at least 10 characters.' }),
  videoFootageDataUri: z
    .string()
    .startsWith('data:video', { message: 'Please upload a valid video file.' }),
});

export type State = {
  errors?: {
    eventDescription?: string[];
    videoFootageDataUri?: string[];
  };
  message?: string | null;
  data?: {
    highlightReel: string;
  } | null;
};

export async function createRallyReel(
  prevState: State,
  formData: FormData
): Promise<State> {
  const validatedFields = FormSchema.safeParse({
    eventDescription: formData.get('eventDescription'),
    videoFootageDataUri: formData.get('videoFootageDataUri'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Failed to validate form fields.',
    };
  }
  
  try {
    const result = await generateRallyReel(validatedFields.data);
    return { message: 'Highlight reel generated successfully.', data: result };
  } catch (e: any) {
    console.error(e);
    return {
      message: 'An error occurred during reel generation. Please try again.',
    };
  }
}
