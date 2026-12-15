import { supabase } from "@/lib/supabase";

export async function checkPin(pin?: string) {
  const { data, error } = await supabase.rpc("check_parent_pin", {
    p_pin: pin ?? null,
  });
  if (error) throw error;
  return data as { hasPin: boolean; ok?: boolean; locked?: boolean };
}

export async function setPin(pin: string) {
  const { error } = await supabase.rpc("set_parent_pin", { p_pin: pin });
  if (error) throw error;
}
