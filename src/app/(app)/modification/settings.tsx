import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import { StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";

import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import LogOutButton from "@/components/ui/buttons/button-logout";
import HeaderBack from "@/components/ui/header-back";
import { audioService } from "@/lib/feedback/audio";
import { haptics } from "@/lib/feedback/haptics";
import { notifications } from "@/lib/notifications";
import { settingsService } from "@/services/setting-service";
import { colors } from "@/theme/tokens";

export default function SettingsScreen() {
  const [sound, setSound] = useState(settingsService.get("soundEnabled"));
  const [vibration, setVibration] = useState(
    settingsService.get("hapticsEnabled"),
  );
  const [reminders, setReminders] = useState(
    settingsService.get("notificationsEnabled"),
  );
  const [theme, setTheme] = useState("Light");
  const [language, setLanguage] = useState("English");
  const [notice, setNotice] = useState<string | null>(null);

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

  const toggleReminders = async (value: boolean) => {
    setNotice(null);
    if (!value) {
      setReminders(false);
      await settingsService.set("notificationsEnabled", false);
      await notifications.syncAll();
      return;
    }
    if (!(await notifications.requestPermission())) {
      setNotice(
        "Notifications are blocked. Turn them on for Lumio in your phone's Settings.",
      );
      return;
    }
    setReminders(true);
    await settingsService.set("notificationsEnabled", true);
    await notifications.syncAll();

    // 4. send the test right now, so the child sees it working
    await notifications.sendTest();
  };

  return (
    <>
      <HeaderBack title={"Settings"} />
      <SafeLayoutScroll padding={40}>
        {/* Sound & Experience */}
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
            value={false}
            disabled={true}
            onToggle={() => {}}
          />
          <Separator />
          <SettingSwitch
            title="Vibration"
            subtitle="Feel little feedback on taps"
            value={vibration}
            onToggle={handleToggleHaptics}
          />
        </Section>

        {/* Appearance */}
        <Section title="Appearance" icon="color-palette">
          <OptionRow
            title="Theme"
            subtitle="Choose how your app looks"
            value={theme}
            onPress={() => {
              const next = theme === "Light" ? "Dark" : "Light";
              setTheme(next);
            }}
          />
        </Section>

        {/* Language */}
        <Section title="Language" icon="language">
          <OptionRow
            title="App Language"
            subtitle="Choose your preferred language"
            value={language}
            onPress={() => {
              const next = language === "English" ? "Hindi" : "English";
              setLanguage(next);
            }}
          />
        </Section>

        {/* Notifications */}
        <Section title="Notifications" icon="notifications">
          <SettingSwitch
            title="Learning Reminders"
            subtitle="Reminders to keep learning"
            value={reminders}
            onToggle={toggleReminders}
          />
        </Section>

        {/* Permission-blocked notice */}
        {notice && <Text style={styles.notice}>{notice}</Text>}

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
  disabled?: boolean;
  onToggle: (value: boolean) => void;
};

function SettingSwitch({
  title,
  subtitle,
  value,
  disabled,
  onToggle,
}: SettingSwitchProps) {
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
        disabled={disabled}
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
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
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
