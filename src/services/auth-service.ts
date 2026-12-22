import { supabase } from "@/lib/supabase";

export async function sendOtp(phone: string, isSignUp: boolean, name?: string) {
  if (isSignUp) {
    const { data: exists, error: checkError } = await supabase.rpc(
      "phone_exists",
      {
        p_phone: phone,
      },
    );
    if (checkError) throw checkError;
    if (exists)
      throw Object.assign(new Error("Number already exists"), {
        code: "PHONE_EXISTS",
      });
  }

  const { error } = await supabase.auth.signInWithOtp({
    phone,
    options: {
      shouldCreateUser: isSignUp,
      data: { name },
    },
  });

  if (error) {
    const notFound =
      !isSignUp &&
      (error.code === "otp_disabled" ||
        /signups not allowed/i.test(error.message));

    if (notFound) {
      throw Object.assign(new Error("Cannot find user with this mobile"), {
        code: "USER_NOT_FOUND",
      });
    }
    throw error;
  }
}

export async function verifyOtp(phone: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: "sms",
  });
  if (error) throw error;

  const user = data.user;
  if (!user) throw new Error("No user returned from session");

  return user;
}

export async function requestPhoneChange(phone: string) {
  const { error } = await supabase.auth.updateUser({ phone });
  if (error) throw error;
}

export async function verifyPhoneChange(phone: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({
    phone,
    token,
    type: "phone_change",
  });
  if (error) throw error;
  return data.user;
}
