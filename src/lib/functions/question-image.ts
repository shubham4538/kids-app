import { Image } from "expo-image";

const IMAGE_BASE = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images/vocabulary`;

const slug = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, "_").replace(/\//g, "");

export function imageUrl(
  category: string,
  name: string,
  role: "question" | "option",
) {
  console.log(category, name, role);
  const imageString =
    category === "shadow" ||
    (category === "outline" && role === "option" && "combined") ||
    category;
  const side =
    category === "half" ? (role === "question" ? "_left" : "_right") : "";
  return `${IMAGE_BASE}/${imageString}/${slug(name)}${side}.png`;
}

export function preloadQuestion(q: {
  category: string;
  is_image: boolean;
  options: string[];
  correct_index: number;
}) {
  if (!q.is_image) return Promise.resolve();
  const urls = [
    imageUrl(q.category, q.options[q.correct_index], "question"),
    ...q.options.map((o) => imageUrl(q.category, o, "option")),
  ];
  return Image.prefetch(urls);
}
