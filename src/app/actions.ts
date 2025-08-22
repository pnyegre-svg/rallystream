"use server";

import "server-only";
import { z } from "zod";
import { generateRallyReel } from "@/ai/flows/generate-rally-reel";

const MAX_BYTES = 4 * 1024 * 1024; // 4MB
const ALLOWED_MIMES = new Set([
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/webm",
  "video/ogg",
]);

const FormSchema = z.object({
  eventDescription: z.preprocess(
    (v) => (typeof v === "string" ? v.trim() : v),
    z
      .string()
      .min(10, { message: "Event description must be at least 10 characters." })
  ),
  videoFootageDataUri: z
    .string()
    .regex(/^data:video\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+$/i, {
      message: "Please upload a valid video file.",
    }),
});

export type State = {
  errors?: {
    eventDescription?: string[];
    videoFootageDataUri?: string[];
  };
  message?: string | null;
  data?: { highlightReel: string } | null;
};

function parseDataUriInfo(dataUri: string) {
  const match = /^data:([^;]+);base64,(.*)$/i.exec(dataUri);
  if (!match) return null;
  const mime = match[1];
  const base64 = match[2];
  const size = Buffer.byteLength(base64, "base64");
  return { mime, size };
}

export async function createRallyReel(
  _prevState: State,
  formData: FormData
): Promise<State> {
  const validated = FormSchema.safeParse({
    eventDescription: formData.get("eventDescription"),
    videoFootageDataUri: formData.get("videoFootageDataUri"),
  });

  if (!validated.success) {
    return {
      errors: validated.error.flatten().fieldErrors,
      message: "Failed to validate form fields.",
    };
  }

  // Server-side file checks (don’t trust client)
  const info = parseDataUriInfo(validated.data.videoFootageDataUri);
  if (!info || !ALLOWED_MIMES.has(info.mime)) {
    return {
      errors: { videoFootageDataUri: ["Unsupported video type."] },
      message: "Failed to validate form fields.",
    };
  }
  if (info.size > MAX_BYTES) {
    return {
      errors: { videoFootageDataUri: ["File exceeds 4MB limit."] },
      message: "Failed to validate form fields.",
    };
  }

  try {
    const result = await generateRallyReel(validated.data);
    return {
      message: "Highlight reel generated successfully.",
      data: result,
    };
  } catch (err) {
    console.error("createRallyReel error:", err);
    return {
      message: "An error occurred during reel generation. Please try again.",
    };
  }
}
