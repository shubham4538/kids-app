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

// Days between asking for deletion and the account being deleted
// (game_rules.deletion_grace_days, from config/game-rules.js)
export async function fetchDeletionGraceDays() {
  const { data, error } = await supabase.from("game_rules").select("deletion_grace_days").single();
  if (error) throw error;
  return data.deletion_grace_days as number;
}

// Schedules deletion of the account and all its data. Photos are removed
// now (files can't be deleted later from the database); everything else is
// deleted by a daily job on the due date. The child is signed out: signing
// in again before the due date cancels the deletion (database trigger).
// Returns the due date, or null when the grace period is 0 (deleted now).
export async function requestAccountDeletion(userId: string) {
  const { data: files, error: listError } = await supabase.storage.from(AVATAR_BUCKET).list(userId);
  if (listError) throw listError;
  if (files.length) {
    const { error } = await supabase.storage
      .from(AVATAR_BUCKET)
      .remove(files.map((f) => `${userId}/${f.name}`));
    if (error) throw error;
  }
  const { data, error } = await supabase.rpc("request_account_deletion");
  if (error) throw error;
  await supabase.auth.signOut({ scope: "local" });
  return data as string | null;
}

export async function cancelAccountDeletion() {
  const { error } = await supabase.rpc("cancel_account_deletion");
  if (error) throw error;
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
