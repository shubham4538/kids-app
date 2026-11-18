import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import StateView from "@/components/layouts/state-view";
import ProgressBar from "@/components/lesson/progress-bar";
import ParentGate from "@/components/subscription/parent-gate";
import { ButtonLongSecondary } from "@/components/ui/buttons/button-long";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import HeaderBack from "@/components/ui/header-back";
import { useEntitlements } from "@/hooks/use-entitlements";
import {
  useCancelDeletion,
  useDeletionGraceDays,
  useParentReport,
  useRequestDeletion,
} from "@/hooks/use-parent";
import { useProfile } from "@/hooks/use-profile";
import { feedback } from "@/lib/feedback";
import { ParentReport } from "@/services/parent.service";
import {
  borders,
  colors,
  fonts,
  fontSizes,
  radii,
  spacing,
  subjectColor,
} from "@/theme/tokens";

const ICON_SIZE = 16;
const BAR_HEIGHT = 64;
// A subject needs this many answers before it can be called strongest / weakest
const MIN_ANSWERS = 5;
const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

const percent = (correct: number, answered: number) =>
  answered === 0 ? null : Math.round((correct / answered) * 100);

// For parents: progress report, reminders, plan and account deletion.
// Behind the parent gate every time it is opened.
export default function ParentScreen() {
  const [unlocked, setUnlocked] = useState(false);
  const report = useParentReport(unlocked);
  const { plan } = useEntitlements();
  const { data: profile } = useProfile();
  const graceDays = useDeletionGraceDays().data;
  const remove = useRequestDeletion();
  const cancelDeletion = useCancelDeletion();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const dueAt = profile?.deletion_due_at;

  if (!unlocked) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <HeaderBack title="Parent area" />
        <ParentGate
          visible
          onPass={() => setUnlocked(true)}
          onCancel={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const renderReport = (r: ParentReport) => {
    const weekAccuracy = percent(r.week.correct, r.week.answered);
    const maxDay = Math.max(1, ...r.week.days.map((d) => d.lessons));
    const ranked = r.subjects
      .filter((s) => s.answered >= MIN_ANSWERS)
      .sort((a, b) => b.correct / b.answered - a.correct / a.answered);
    const strongest = ranked[0];
    const weakest = ranked.length > 1 ? ranked[ranked.length - 1] : undefined;

    return (
      <>
        <View style={styles.totals}>
          <Total
            icon="fire"
            color={colors.streak}
            value={r.totals.streak_days}
            label="Day streak"
          />
          <Total
            icon="star"
            color={colors.stars}
            value={r.totals.stars}
            label="Stars"
          />
          <Total
            icon="medal"
            color={colors.accent}
            value={r.totals.badges}
            label="Badges"
          />
          <Total icon="bolt" color={colors.xp} value={r.totals.xp} label="XP" />
        </View>

        <Text style={styles.section}>This week</Text>
        <View style={styles.card}>
          <View style={styles.weekStats}>
            <Stat value={r.week.lessons} label="lessons" />
            <Stat value={r.week.minutes} label="minutes" />
            <Stat
              value={weekAccuracy === null ? "–" : `${weekAccuracy}%`}
              label="correct"
            />
            <Stat value={r.week.active_days} label="days active" />
          </View>
          <View style={styles.bars}>
            {r.week.days.map((d) => (
              <View key={d.date} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      { height: (BAR_HEIGHT * d.lessons) / maxDay },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>
                  {DAY_LETTERS[new Date(d.date).getDay()]}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {(strongest || weakest) && (
          <View style={styles.insights}>
            {strongest && (
              <Text style={styles.insight}>
                💪 Strongest: <Text style={styles.bold}>{strongest.name}</Text>{" "}
                ({percent(strongest.correct, strongest.answered)}% correct)
              </Text>
            )}
            {weakest && weakest.id !== strongest?.id && (
              <Text style={styles.insight}>
                🌱 Needs practice:{" "}
                <Text style={styles.bold}>{weakest.name}</Text> (
                {percent(weakest.correct, weakest.answered)}% correct)
              </Text>
            )}
            {r.totals.mistakes > 0 && (
              <Text style={styles.insight}>
                🔁 {r.totals.mistakes} questions to practise again (Home →
                Practice mistakes)
              </Text>
            )}
          </View>
        )}

        <Text style={styles.section}>Subjects</Text>
        {r.subjects.map((s) => {
          const accuracy = percent(s.correct, s.answered);
          return (
            <View key={s.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.subjectName}>{s.name}</Text>
                <Text style={styles.muted}>
                  {accuracy === null ? "Not started" : `${accuracy}% correct`}
                </Text>
              </View>
              <ProgressBar
                current={s.levels_done}
                total={s.levels_total}
                progressColor={subjectColor(s.id).main}
              />
              <Text style={styles.muted}>
                {s.levels_done} of {s.levels_total} levels · {s.stars} ⭐
              </Text>
            </View>
          );
        })}

        <Text style={styles.section}>Recent lessons</Text>
        {r.recent.length === 0 ? (
          <Text style={styles.muted}>No lessons yet.</Text>
        ) : (
          r.recent.map((l) => (
            <View key={l.finished_at} style={styles.recentRow}>
              <FontAwesome6
                name={l.passed ? "circle-check" : "circle-xmark"}
                size={ICON_SIZE}
                color={l.passed ? colors.success : colors.danger}
                solid
              />
              <View style={styles.flex}>
                <Text style={styles.recentTitle}>{l.title}</Text>
                <Text style={styles.muted}>
                  {new Date(l.finished_at).toLocaleString()}
                </Text>
              </View>
              <Text style={styles.bold}>{l.percent}%</Text>
            </View>
          ))
        )}
      </>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HeaderBack title="Parent area" />
      <ScrollView contentContainerStyle={styles.content}>
        {report.isPending ? (
          <StateView kind="loading" />
        ) : report.error ? (
          <StateView kind="error" onRetry={report.refetch} />
        ) : (
          renderReport(report.data)
        )}

        <Text style={styles.section}>Settings</Text>
        <LinkRow
          icon="bell"
          title="Reminders"
          subtitle="Daily practice, streak and quiet hours"
          onPress={() => router.push("/modification/settings")}
        />
        <LinkRow
          icon="crown"
          title="Plan"
          subtitle={plan?.name ?? "…"}
          onPress={() => router.push("/modification/plans")}
        />

        <Text style={styles.section}>Account</Text>
        {dueAt ? (
          <View style={styles.scheduled}>
            <Text style={styles.deleteText}>
              Deletion scheduled for {new Date(dueAt).toLocaleDateString()}
            </Text>
            <Text style={styles.sheetText}>
              The account and all its data will be deleted on that day. Cancel
              to keep it.
            </Text>
            <ButtonPrimaryAnimated
              title={
                cancelDeletion.isPending ? "Cancelling…" : "Cancel deletion"
              }
              disabled={cancelDeletion.isPending}
              onPress={() => cancelDeletion.mutate()}
            />
          </View>
        ) : (
          <Pressable
            style={styles.deleteRow}
            onPress={() => {
              feedback.tap();
              setConfirmDelete(true);
            }}
            accessibilityRole="button"
          >
            <FontAwesome6
              name="trash"
              size={ICON_SIZE}
              color={colors.danger}
              solid
            />
            <Text style={styles.deleteText}>Delete account and all data</Text>
          </Pressable>
        )}
      </ScrollView>

      <Modal
        visible={confirmDelete}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmDelete(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Delete this account?</Text>
            <Text style={styles.sheetText}>
              {graceDays
                ? `The profile, progress, stars, gems, badges, plan and purchase history will be deleted in ${graceDays} days, and you'll be signed out now. Photos are removed straight away. Signing in again before then cancels the deletion.`
                : "This permanently deletes the profile, progress, stars, gems, badges, plan and purchase history, and signs out. It can't be undone."}
            </Text>
            {remove.error && (
              <Text style={styles.error}>
                {
                  "Couldn't delete the account. Check the internet and try again."
                }
              </Text>
            )}
            <ButtonPrimaryAnimated
              title={
                remove.isPending
                  ? "Please wait…"
                  : graceDays
                    ? `Delete in ${graceDays} days`
                    : "Delete forever"
              }
              disabled={remove.isPending}
              onPress={() => remove.mutate()}
              // style={styles.dangerButton}
            />
            <ButtonLongSecondary
              title="Keep my account"
              onPress={() => setConfirmDelete(false)}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Total({
  icon,
  color,
  value,
  label,
}: {
  icon: string;
  color: string;
  value: number;
  label: string;
}) {
  return (
    <View style={styles.total}>
      <FontAwesome6 name={icon as any} size={ICON_SIZE} color={color} solid />
      <Text style={styles.totalValue}>{value}</Text>
      <Text style={styles.totalLabel}>{label}</Text>
    </View>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.totalLabel}>{label}</Text>
    </View>
  );
}

function LinkRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={styles.linkRow}
      onPress={() => {
        feedback.tap();
        onPress();
      }}
      accessibilityRole="button"
    >
      <FontAwesome6
        name={icon as any}
        size={ICON_SIZE}
        color={colors.accent}
        solid
      />
      <View style={styles.flex}>
        <Text style={styles.recentTitle}>{title}</Text>
        <Text style={styles.muted}>{subtitle}</Text>
      </View>
      <FontAwesome6
        name="chevron-right"
        size={ICON_SIZE}
        color={colors.ink300}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  totals: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  total: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xxs,
    paddingVertical: spacing.md,
    borderRadius: radii.xl,
    backgroundColor: colors.surfaceMuted,
  },
  totalValue: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.lg,
    color: colors.text,
  },
  totalLabel: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  section: {
    marginTop: spacing.md,
    fontFamily: fonts.bold,
    fontSize: fontSizes.xl,
    color: colors.text,
  },
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii["2xl"],
    borderWidth: borders.thin,
    borderColor: colors.border,
  },
  weekStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  stat: {
    alignItems: "center",
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xl,
    color: colors.accent,
  },
  bars: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: spacing.sm,
  },
  barCol: {
    alignItems: "center",
    gap: spacing.xs,
  },
  barTrack: {
    width: spacing.xl,
    height: BAR_HEIGHT,
    justifyContent: "flex-end",
    borderRadius: radii.sm,
    backgroundColor: colors.gray50,
    overflow: "hidden",
  },
  bar: {
    backgroundColor: colors.accent,
  },
  barLabel: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  insights: {
    gap: spacing.xs,
    padding: spacing.lg,
    borderRadius: radii["2xl"],
    backgroundColor: colors.accentSoft,
  },
  insight: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  bold: {
    fontFamily: fonts.bold,
    color: colors.text,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subjectName: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  muted: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: borders.hairline,
    borderBottomColor: colors.border,
  },
  recentTitle: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: borders.thin,
    borderColor: colors.border,
  },
  deleteRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: borders.thin,
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
  },
  scheduled: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radii.xl,
    borderWidth: borders.thin,
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
  },
  deleteText: {
    fontFamily: fonts.bold,
    fontSize: fontSizes.md,
    color: colors.danger,
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: spacing["2xl"],
    backgroundColor: colors.overlay,
  },
  sheet: {
    gap: spacing.md,
    padding: spacing["2xl"],
    borderRadius: radii["3xl"],
    backgroundColor: colors.surface,
  },
  sheetTitle: {
    fontFamily: fonts.bold,
    fontSize: fontSizes["2xl"],
    color: colors.text,
  },
  sheetText: {
    fontFamily: fonts.medium,
    fontSize: fontSizes.md,
    color: colors.textMuted,
  },
  error: {
    fontFamily: fonts.semibold,
    fontSize: fontSizes.sm,
    color: colors.danger,
  },
  dangerButton: {
    backgroundColor: colors.danger,
    borderColor: colors.maroonBorder,
  },
});
