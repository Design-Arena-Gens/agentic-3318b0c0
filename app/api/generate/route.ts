import { NextResponse } from "next/server";
import { generatePosts } from "@/lib/generator";
import type { GenerationRequest } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const data = (await request.json()) as Record<string, unknown>;

    const requireString = (value: unknown, field: string) => {
      if (typeof value !== "string" || !value.trim()) {
        throw new Error(`Missing required field: ${field}`);
      }
      return value.trim();
    };

    const normalizeString = (value: unknown) => (typeof value === "string" ? value.trim() : "");

    const topic = requireString(data.topic, "topic");
    const audience = requireString(data.audience, "audience");
    const offer = requireString(data.offer, "offer");
    const cta = normalizeString(data.cta);

    const validTones: GenerationRequest["tone"][] = [
      "Inspiring",
      "Analytical",
      "Conversational",
      "Bold",
      "Product Launch"
    ];
    const validFormats: GenerationRequest["format"][] = [
      "Story",
      "Playbook",
      "Announcement",
      "Industry Insight"
    ];
    const validLengths: GenerationRequest["length"][] = ["Short", "Medium", "Long"];

    const tone = validTones.includes(data.tone as GenerationRequest["tone"])
      ? (data.tone as GenerationRequest["tone"])
      : "Inspiring";
    const format = validFormats.includes(data.format as GenerationRequest["format"])
      ? (data.format as GenerationRequest["format"])
      : "Story";
    const length = validLengths.includes(data.length as GenerationRequest["length"])
      ? (data.length as GenerationRequest["length"])
      : "Medium";

    const rawKeyPoints = data.keyPoints;
    const keyPoints: string[] = Array.isArray(rawKeyPoints)
      ? rawKeyPoints
          .map((item) => (typeof item === "string" ? item : String(item ?? "")))
          .flatMap((entry) => entry.split(/\r?\n/))
      : typeof rawKeyPoints === "string"
        ? rawKeyPoints.split(/\r?\n|,/)
        : [];

    if (!keyPoints.length) {
      throw new Error("Please include at least one key point");
    }

    const rawHashtags = data.hashtags;
    const hashtags: string[] = Array.isArray(rawHashtags)
      ? rawHashtags
          .map((item) => (typeof item === "string" ? item : String(item ?? "")))
          .flatMap((entry) => entry.split(/[,\s]/))
      : typeof rawHashtags === "string"
        ? rawHashtags.split(/\r?\n|,|\s/)
        : [];

    const payload: GenerationRequest = {
      topic,
      audience,
      offer,
      keyPoints: keyPoints.map((item) => item.trim()).filter(Boolean),
      tone,
      format,
      hashtags: hashtags.map((tag) => tag.trim()).filter(Boolean),
      cta,
      length
    };

    const posts = generatePosts(payload);
    return NextResponse.json(posts, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
