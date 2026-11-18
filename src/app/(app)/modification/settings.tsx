import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import LogOutButton from "@/components/ui/buttons/button-logout";
import HeaderBack from "@/components/ui/header-back";
import { useColors } from "@/constants/colors";
import {
  QUIET_END_HOUR,
  QUIET_START_HOUR,
  REMINDER_HOUR_CHOICES,
} from "@/constants/notifications";
import { feedback } from "@/lib/feedback";
import {
  updateFeedbackSettings,
  useFeedbackSettings,
} from "@/lib/feedback-settings";
import { notifications } from "@/lib/notifications";
import { settingsService } from "@/services/setting-service";
import { audioService } from "@/utils/audio";
import { haptics } from "@/utils/haptics";

const hourLabel = (hour: number) =>
  `${hour % 12 || 12} ${hour < 12 ? "AM" : "PM"}`;

export default function SettingsScreen() {
  // Legacy local settings (sound/haptics backed by settingsService)
  const [sound, setSound] = useState(settingsService.get("soundEnabled"));
  const [vibration, setVibration] = useState(
    settingsService.get("hapticsEnabled"),
  );
  const [music, setMusic] = useState(true);
  const [achievements, setAchievements] = useState(true);
  const [updates, setUpdates] = useState(false);
  const [theme, setTheme] = useState("Light");
  const [language, setLanguage] = useState("English");

  // Notification permission error message
  const [notice, setNotice] = useState<string | null>(null);

  // Feedback settings (notifications, reminderHour) — saved to Supabase
  const settings = useFeedbackSettings();

  const colors = useColors();
  const styles = createStyles(colors);

  const handleToggleHaptics = async (value: boolean) => {
    setVibration(value);
    await settingsService.set("hapticsEnabled", value);
    if (value) haptics.trigger("success");
  };

  const handleToggleSound = async (value: boolean) => {
    setSound(value);
    await settingsService.set("soundEnabled", value);
    if (value) audioService.play("click");
  };

  // Simple local toggle (music / achievements / updates)
  const toggleLocal = (
    name: string,
    value: boolean,
    setter: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
    setter(!value);
    console.log(`${name}: ${!value}`);
  };

  // Reminders need the system permission first; if it's refused the switch
  // stays off and the child is told where to turn it on.
  const toggleReminders = async (value: boolean) => {
    setNotice(null);
    if (value && !(await notifications.requestPermission())) {
      setNotice(
        "Notifications are blocked. Turn them on for Lumio in your phone's Settings.",
      );
      return;
    }
    updateFeedbackSettings({ notifications: value });
  };

  // ── Render ──────────────────────────────────────────────────────────────

  return (
    <>
      <HeaderBack title={"Settings"} />
      <SafeLayoutScroll padding={40}>
        {/* ── Sound & Experience ─────────────────────────────────────────── */}
        <Section title="Sound & Experience" icon="volume-high">
          <SettingSwitch
            title="Sound Effects"
            subtitle="Sounds during activities"
            value={sound}
            onToggle={handleToggleSound}
          />
          <Separator />
          <SettingSwitch
            title="Background Music"
            subtitle="Music while you learn"
            value={music}
            onToggle={() => toggleLocal("Background Music", music, setMusic)}
          />
          <Separator />
          <SettingSwitch
            title="Vibration"
            subtitle="Feel little feedback on taps"
            value={vibration}
            onToggle={handleToggleHaptics}
          />
        </Section>

        {/* ── Appearance ─────────────────────────────────────────────────── */}
        <Section title="Appearance" icon="color-palette">
          <OptionRow
            title="Theme"
            subtitle="Choose how your app looks"
            value={theme}
            onPress={() => {
              const next = theme === "Light" ? "Dark" : "Light";
              setTheme(next);
              console.log("Theme:", next);
            }}
          />
        </Section>

        {/* ── Language ───────────────────────────────────────────────────── */}
        <Section title="Language" icon="language">
          <OptionRow
            title="App Language"
            subtitle="Choose your preferred language"
            value={language}
            onPress={() => {
              const next = language === "English" ? "Hindi" : "English";
              setLanguage(next);
              console.log("Language:", next);
            }}
          />
        </Section>

        {/* ── Notifications ──────────────────────────────────────────────── */}
        <Section title="Notifications" icon="notifications">
          {/* Learning reminders — backed by useFeedbackSettings / Supabase */}
          <SettingSwitch
            title="Learning Reminders"
            subtitle="Reminders to keep learning"
            value={settings.notifications}
            onToggle={toggleReminders}
          />
          <Separator />
          <SettingSwitch
            title="Achievements"
            subtitle="Celebrate your milestones"
            value={achievements}
            onToggle={() =>
              toggleLocal("Achievements", achievements, setAchievements)
            }
          />
          <Separator />
          <SettingSwitch
            title="App Updates"
            subtitle="Hear about new activities"
            value={updates}
            onToggle={() => toggleLocal("App Updates", updates, setUpdates)}
          />
        </Section>

        {/* Permission-blocked notice */}
        {notice && <Text style={styles.notice}>{notice}</Text>}

        {/* ── Daily Reminder Time (shown only when reminders are on) ─────── */}
        {settings.notifications && (
          <Section title="Daily Reminder Time" icon="time-outline">
            <View style={styles.chipContainer}>
              {REMINDER_HOUR_CHOICES.map((hour) => {
                const selected = settings.reminderHour === hour;
                return (
                  <Pressable
                    key={hour}
                    onPress={() => {
                      updateFeedbackSettings({ reminderHour: hour });
                      feedback.select();
                    }}
                    style={[styles.chip, selected && styles.chipSelected]}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selected && styles.chipTextSelected,
                      ]}
                    >
                      {hourLabel(hour)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.testButtonWrap}>
              <Pressable
                onPress={() => notifications.sendTest()}
                style={styles.chip}
              >
                <Text style={styles.chipText}>Send a test notification</Text>
              </Pressable>
            </View>

            <Text style={styles.hint}>
              No reminders are sent between {hourLabel(QUIET_START_HOUR)} and{" "}
              {hourLabel(QUIET_END_HOUR)}.
            </Text>
          </Section>
        )}

        {/* <Section title="Help & Support" icon="help-circle">
          <OptionRow
            title="How to Play"
            onPress={() => console.log("How to Play")}
          />
          <Separator />
          <OptionRow title="FAQs" onPress={() => console.log("FAQs")} />
          <Separator />
          <OptionRow
            title="Contact Support"
            onPress={() => console.log("Contact Support")}
          />
        </Section> */}

        {/* <Section title="About" icon="information-circle">
          <OptionRow
            title="App Version"
            value="1.0.0"
            onPress={() => console.log("App Version")}
          />
          <Separator />
          <OptionRow
            title="Privacy Policy"
            onPress={() => console.log("Privacy Policy")}
          />
          <Separator />
          <OptionRow
            title="Terms & Conditions"
            onPress={() => console.log("Terms & Conditions")}
          />
        </Section> */}

        <LogOutButton />
      </SafeLayoutScroll>
    </>
  );
}

type SettingSwitchProps = {
  title: string;
  subtitle: string;
  value: boolean;
  onToggle: (value: boolean) => void;
};

function SettingSwitch({
  title,
  subtitle,
  value,
  onToggle,
}: SettingSwitchProps) {
  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <View style={styles.settingRow}>
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>

      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{
          false: colors.border,
          true: colors.primaryBg,
        }}
        thumbColor={colors.primary}
      />
    </View>
  );
}

type SectionProps = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children: React.ReactNode;
};

function Section({ title, icon, children }: SectionProps) {
  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <Ionicons name={icon} size={20} color={colors.primary} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>

      <View style={styles.card}>{children}</View>
    </View>
  );
}

type OptionRowProps = {
  title: string;
  subtitle?: string;
  value?: string;
  onPress: () => void;
};

function OptionRow({ title, subtitle, value, onPress }: OptionRowProps) {
  const colors = useColors();
  const styles = createStyles(colors);

  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.settingText}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>

      <View style={styles.optionValue}>
        {value ? <Text style={styles.optionText}>{value}</Text> : null}
        <Ionicons
          name="chevron-forward"
          size={18}
          color={colors.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );
}

function Separator() {
  const colors = useColors();
  const styles = createStyles(colors);

  return <View style={styles.separator} />;
}

const createStyles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
      gap: 10,
    },
    sectionIcon: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.primary + "18",
      justifyContent: "center",
      alignItems: "center",
    },
    sectionTitle: {
      fontSize: 17,
      fontFamily: "QuicksandBold",
      color: colors.text,
    },
    card: {
      borderRadius: 14,
      borderWidth: 2,
      borderColor: colors.border,
    },
    settingRow: {
      minHeight: 68,
      paddingHorizontal: 14,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 10,
    },
    settingText: {
      flex: 1,
      paddingRight: 12,
    },
    settingTitle: {
      fontSize: 15,
      fontFamily: "QuicksandBold",
      color: colors.text,
    },
    settingSubtitle: {
      fontSize: 12,
      fontFamily: "QuicksandSemibold",
      color: colors.textSecondary,
      marginTop: 4,
    },
    separator: {
      height: 2,
      backgroundColor: colors.border,
    },
    optionValue: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
    },
    optionText: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.textSecondary,
    },
    notice: {
      fontSize: 12,
      fontFamily: "QuicksandSemibold",
      color: colors.error,
      marginBottom: 16,
    },
    chipContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
      padding: 14,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: colors.white,
    },
    chipSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primaryBg,
    },
    chipText: {
      fontSize: 13,
      fontFamily: "QuicksandBold",
      color: colors.textSecondary,
    },
    chipTextSelected: {
      color: colors.primary,
    },
    testButtonWrap: {
      paddingHorizontal: 14,
      paddingBottom: 8,
    },
    hint: {
      fontSize: 12,
      fontFamily: "QuicksandSemibold",
      color: colors.textSecondary,
      paddingHorizontal: 14,
      paddingBottom: 12,
    },
    footer: {
      textAlign: "center",
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 24,
    },
  });
