import { supabase } from "@/lib/supabase";

export type Gender = "boy" | "girl" | "other";

export type Profile = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  gender: Gender | null;
  age: number | null;
  onboarded: boolean;
  grade_id: number | null;
  avatar_url: string | null;
  settings: Record<string, unknown>;
  deletion_due_at: string | null; // set when deletion is scheduled
};

// Columns the client is allowed to write (matches the DB column grants)
export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | "name"
    | "email"
    | "grade_id"
    | "age"
    | "gender"
    | "avatar_url"
    | "onboarded"
    | "settings"
  >
>;

const AVATAR_BUCKET = "avatars";
const SIGNED_URL_SECONDS = 60 * 60;

// Uploaded photos live in a private bucket. The profile stores this marker plus
// the storage path; the UI swaps it for a short-lived signed URL.
export const STORAGE_AVATAR_PREFIX = "storage:";

export async function fetchProfile(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function updateProfile(userId: string, changes: ProfileUpdate) {
  const { error } = await supabase
    .from("profiles")
    .update(changes)
    .eq("id", userId);
  if (error) throw error;
}

// Uploads a picked photo to the user's own folder; returns the avatar value
export async function uploadAvatar(userId: string, fileUri: string) {
  const body = await (await fetch(fileUri)).arrayBuffer();
  const path = `${userId}/${Date.now()}.jpg`;

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, body, { contentType: "image/jpeg" });
  if (error) throw error;

  return `${STORAGE_AVATAR_PREFIX}${path}`;
}

export async function getAvatarSignedUrl(path: string) {
  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error) throw error;
  return data.signedUrl;
}

export async function fetchSettings(userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("settings")
    .eq("id", userId)
    .single();
  if (error) throw error;
  return (data?.settings ?? {}) as Record<string, unknown>;
}

export async function saveSettings(
  userId: string,
  settings: Record<string, unknown>,
) {
  await updateProfile(userId, { settings });
}
