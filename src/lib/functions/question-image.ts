import { Image } from "expo-image";

import { DragPayload, LessonQuestion } from "@/services/user-lessons";

export const STORAGE_IMAGE_BASE = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images`;
const VOCAB_IMAGE_BASE = `${STORAGE_IMAGE_BASE}/vocabulary`;

const slug = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, "_").replace(/\//g, "");

export function imageUrl(
  category: string,
  name: string,
  role: "question" | "option",
) {
  const imageString =
    category === "shadow" ||
    (category === "outline" && role === "option" && "combined") ||
    category;
  const side =
    category === "half" ? (role === "question" ? "_left" : "_right") : "";
  return `${VOCAB_IMAGE_BASE}/${imageString}/${slug(name)}${side}.png`;
}

export function pieceImageUrl(type: string, value: string) {
  return type === "bead"
    ? `${STORAGE_IMAGE_BASE}/pattern/beads/${value}.png`
    : type === "puzzle"
      ? `${STORAGE_IMAGE_BASE}/pattern/puzzle/${value}.png`
      : type === "grid"
        ? `${STORAGE_IMAGE_BASE}/pattern/grid/${value}.png`
        : `${STORAGE_IMAGE_BASE}/${type}/${value}.png`;
}

export function questionImageUrls(q: LessonQuestion): string[] {
  const urls = new Set<string>();

  if (q.is_image && Array.isArray(q.options) && q.options.length > 0) {
    const answer = q.options[q.correct_index];
    if (answer) urls.add(imageUrl(q.category, answer, "question"));
    for (const opt of q.options) {
      urls.add(imageUrl(q.category, opt, "option"));
    }
  }

  if (q.type === "drag" && q.payload && "holes" in q.payload) {
    const drag = q.payload as DragPayload;
    if (drag.background) {
      urls.add(`${STORAGE_IMAGE_BASE}/${drag.background}.png`);
    }
    for (const hole of drag.holes) {
      urls.add(pieceImageUrl(drag.piece_type, hole.piece));
    }
    for (const extra of drag.extras ?? []) {
      urls.add(pieceImageUrl(drag.piece_type, extra));
    }
  }

  return Array.from(urls);
}

export function preloadQuestion(q: LessonQuestion) {
  const urls = questionImageUrls(q);
  if (urls.length === 0) return Promise.resolve();
  return Image.prefetch(urls, "memory-disk").catch(() => false);
}

export function preloadQuestions(questions: LessonQuestion[]) {
  const urls = new Set<string>();
  for (const q of questions) {
    for (const u of questionImageUrls(q)) urls.add(u);
  }
  if (urls.size === 0) return Promise.resolve();
  return Image.prefetch(Array.from(urls), "memory-disk").catch(() => false);
}
