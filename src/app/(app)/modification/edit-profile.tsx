import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import Avatar from "@/components/avatar";
import { ButtonSecondary } from "@/components/ui/buttons/button-main";
import { OptionSelect } from "@/components/ui/buttons/button-option";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import DatePicker from "@/components/ui/date-picker";
import HeaderBack from "@/components/ui/header-back";
import {
  avatarSeeds,
  avatarUrl,
  Gender,
  useUploadAvatar,
} from "@/hooks/use-profile";
import { useUpdateUser, useUser } from "@/hooks/use-user";
import { feedback } from "@/lib/feedback";
import { colors, fonts, fontSizes } from "@/theme/tokens";

const PURPLE = colors.purple;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

const GENDERS: { label: string; value: Gender }[] = [
  { label: "Boy", value: "boy" },
  { label: "Girl", value: "girl" },
  { label: "Prefer not to say", value: "other" },
];

type FormState = {
  full_name: string;
  username: string;
  date_of_birth: Date | null;
  gender: Gender | null;
  avatar_url: string | null;
};

const cleanUsername = (v: string) => v.toLowerCase().replace(/[^a-z0-9_]/g, "");

function validate(form: FormState) {
  if (!form.full_name.trim()) return "Please enter your full name";
  if (!USERNAME_RE.test(form.username))
    return "Username must be 3 to 20 letters, numbers or _";
  return "";
}

function errorMessage(e: any): string {
  if (!e) return "";
  return e.code === "23505" ? "That username is already taken" : e.message;
}

export default function EditProfileScreen() {
  const { data: user } = useUser();
  const updateUser = useUpdateUser();
  const uploadAvatar = useUploadAvatar();

  const [form, setForm] = useState<FormState>({
    full_name: user?.full_name ?? "",
    username: user?.username ?? "",
    date_of_birth: user?.date_of_birth ? new Date(user.date_of_birth) : null,
    gender: user?.gender ?? null,
    avatar_url: user?.avatar_url ?? null,
  });
  const [formError, setFormError] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const saving = uploadAvatar.isPending || updateUser.isPending;
  const error =
    formError ||
    errorMessage(uploadAvatar.error) ||
    errorMessage(updateUser.error);

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (result.canceled) return;
    set("avatar_url", result.assets[0].uri); // uploaded only when the user saves
    setPickerOpen(false);
  };

  const save = async () => {
    const problem = validate(form);
    setFormError(problem);
    if (problem) return;

    let avatar_url = form.avatar_url;
    if (avatar_url?.startsWith("file:")) {
      avatar_url = await uploadAvatar.mutateAsync(avatar_url).catch(() => null);
      if (!avatar_url) return; // the error shows from uploadAvatar.error
    }

    updateUser.mutate(
      {
        full_name: form.full_name.trim(),
        username: form.username,
        date_of_birth: form.date_of_birth?.toISOString() ?? null,
        gender: form.gender,
        avatar_url,
      },
      {
        onSuccess: () => {
          Toast.show({ type: "success", text1: "Profile updated!" });
          router.back();
        },
      },
    );
  };

  return (
    <>
      <HeaderBack title="Edit Profile" />
      <SafeAreaView edges={[]} style={styles.container}>
        <KeyboardAvoidingView style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <Pressable
              style={styles.avatarWrap}
              onPress={() => setPickerOpen(true)}
            >
              <Avatar uri={form.avatar_url} size={90} />
              <View style={styles.avatarBadge}>
                <FontAwesome6 name="pen" size={13} color={colors.white} />
              </View>
            </Pressable>

            <Section label="NAME">
              <TextInput
                style={styles.input}
                value={form.full_name}
                onChangeText={(v) => set("full_name", v)}
                placeholder="Your name"
                placeholderTextColor={colors.ink300}
                autoCapitalize="words"
              />
            </Section>

            <Section label="USERNAME">
              <TextInput
                style={styles.input}
                value={form.username}
                onChangeText={(v) => set("username", cleanUsername(v))}
                placeholder="e.g. star_kid"
                placeholderTextColor={colors.ink300}
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={20}
              />
            </Section>

            <Section label="DATE OF BIRTH">
              <DatePicker
                selectDate={(d) => set("date_of_birth", new Date(d))}
                value={form.date_of_birth ?? undefined}
              />
            </Section>

            <Section label="GENDER">
              <View style={styles.wrapRow}>
                {GENDERS.map((g) => (
                  <OptionSelect
                    key={g.value}
                    title={g.label}
                    selected={form.gender === g.value}
                    onPress={() => set("gender", g.value)}
                  />
                ))}
              </View>
            </Section>

            <Section label="PHONE">
              <Pressable
                style={[styles.input, styles.phoneRow]}
                onPress={() => router.push("/modification/change-phone")}
              >
                <Text style={styles.phoneText}>{user?.phone}</Text>
                <Text style={styles.link}>Change</Text>
              </Pressable>
            </Section>

            {!!error && <Text style={styles.error}>{error}</Text>}
          </ScrollView>

          <View style={{ paddingTop: 10 }}>
            <ButtonPrimaryAnimated
              title={saving ? "Saving..." : "Save changes"}
              onPress={save}
              disabled={saving}
            />
          </View>
        </KeyboardAvoidingView>

        <AvatarSheet
          visible={pickerOpen}
          selected={form.avatar_url}
          onClose={() => setPickerOpen(false)}
          onPick={(url) => {
            feedback.select();
            set("avatar_url", url);
            setPickerOpen(false);
          }}
          onUpload={pickPhoto}
        />
      </SafeAreaView>
    </>
  );
}

function AvatarSheet({
  visible,
  selected,
  onClose,
  onPick,
  onUpload,
}: {
  visible: boolean;
  selected: string | null;
  onClose: () => void;
  onPick: (url: string) => void;
  onUpload: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <Text style={styles.sheetTitle}>Choose your avatar</Text>

        <View style={styles.avatarGrid}>
          {avatarSeeds.map((seed) => {
            const url = avatarUrl(seed);
            return (
              <Pressable
                key={seed}
                style={[
                  styles.avatarOption,
                  selected === url && styles.avatarSelected,
                ]}
                onPress={() => onPick(url)}
              >
                <Avatar uri={url} size={64} />
              </Pressable>
            );
          })}
        </View>

        <ButtonSecondary
          title="Upload a photo"
          onPress={onUpload}
          // style={{
          //   backgroundColor: colors.purpleLight,
          //   borderColor: colors.purpleBorder,
          // }}
          // textStyle={{ color: PURPLE }}
        />
      </View>
    </Modal>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
    paddingTop: 0,
  },
  content: {
    gap: 22,
    paddingBottom: 20,
  },
  avatarWrap: {
    alignSelf: "center",
    marginTop: 6,
  },
  avatarBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: PURPLE,
    borderWidth: 3,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    gap: 8,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.sm,
    color: colors.ink500,
    letterSpacing: 0.5,
  },
  input: {
    height: 54,
    borderWidth: 2,
    borderColor: colors.gray100,
    borderRadius: 14,
    paddingHorizontal: 16,
    fontSize: fontSizes.base,
    fontFamily: fonts.semibold,
    color: colors.ink900,
    backgroundColor: colors.paper,
  },
  phoneRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  phoneText: {
    fontSize: fontSizes.base,
    fontFamily: fonts.semibold,
    color: colors.ink900,
  },
  link: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: PURPLE,
  },
  wrapRow: {
    // flexDirection: "row",
    gap: 8,
  },
  error: {
    fontFamily: fonts.medium,
    color: colors.red,
    textAlign: "center",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    paddingBottom: 34,
    gap: 18,
  },
  sheetTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xl,
    color: colors.ink900,
    textAlign: "center",
  },
  avatarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
  avatarOption: {
    width: "23%",
    aspectRatio: 1,
    borderRadius: 999,
    borderWidth: 3,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarSelected: {
    borderColor: PURPLE,
  },
});
