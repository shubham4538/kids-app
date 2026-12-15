import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import Avatar from "@/components/avatar";
import SafeLayoutScroll from "@/components/layouts/safe-layout-scroll";
import StateView from "@/components/layouts/state-view";
import Section, { Card, Separator } from "@/components/parent/section";
import ButtonPrimaryAnimated from "@/components/ui/buttons/ButtonPrimaryAnimated";
import HeaderTitle from "@/components/ui/header-title";
import {
  useActiveKid,
  useExitParentArea,
  useParentSwitchKid,
} from "@/hooks/use-parent";
import { useSubjects } from "@/hooks/use-subjects";
import { feedback } from "@/lib/feedback";
import { formatTime, greetingFor } from "@/lib/functions/time-left";
import {
  ADD_KID_ANSWERS_KEY,
  ADD_KID_DETAILS_KEY,
  clearSetupData,
} from "@/lib/setup-storage";
import type { Subject } from "@/services/user-subjects";
import { colors } from "@/theme/tokens";

export default function ParentHome() {
  const kids = useActiveKid();
  const subjects = useSubjects();
  const switchKid = useParentSwitchKid();
  const { exit, isParentPhone } = useExitParentArea();
  const [refreshing, setRefreshing] = useState(false);

  if (kids.isLoading) return <StateView kind="loading" />;
  if (kids.error)
    return <StateView kind="error" onRetry={() => kids.refetch()} />;

  const { list, activeId, activeKid } = kids;
  const subjectList = subjects.data ?? [];
  const totals = subjectList.reduce(
    (acc, s) => ({
      done: acc.done + (s.completedLessons ?? 0),
      total: acc.total + (s.totalLessons ?? 0),
      seconds: acc.seconds + (s.timeSpentSeconds ?? 0),
    }),
    { done: 0, total: 0, seconds: 0 },
  );
  const syncing = switchKid.isPending || (subjects.isFetching && !refreshing);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([kids.refetch(), subjects.refetch()]);
    setRefreshing(false);
  };

  const onPickKid = (kidId: string) => {
    if (kidId === activeId || switchKid.isPending) return;
    switchKid.mutate(kidId);
  };

  const onAddKid = async () => {
    feedback.tap();
    await clearSetupData(ADD_KID_DETAILS_KEY, ADD_KID_ANSWERS_KEY);
    router.push("/(parent)/add-kid");
  };

  return (
    <SafeLayoutScroll
      edges={["top"]}
      padding={40}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          colors={[colors.accent]}
        />
      }
    >
      <HeaderTitle
        style={styles.header}
        title={greetingFor(new Date())}
        subtitle="Here's how your children are doing"
        right={
          <Pressable
            style={styles.exitButton}
            onPress={exit}
            accessibilityRole="button"
            accessibilityLabel={
              isParentPhone ? "Lock parent area" : "Go to child mode"
            }
          >
            <Ionicons
              name={isParentPhone ? "lock-closed" : "happy"}
              size={18}
              color={colors.primary}
            />
            <Text style={styles.exitText}>
              {isParentPhone ? "Lock" : "Child mode"}
            </Text>
          </Pressable>
        }
      />

      {/* Children */}
      <Section
        title="Children"
        icon="people"
        right={
          <Pressable
            style={styles.addButton}
            onPress={onAddKid}
            accessibilityRole="button"
            accessibilityLabel="Add a child"
          >
            <Ionicons name="add" size={16} color={colors.primaryDark} />
            <Text style={styles.addButtonText}>Add</Text>
          </Pressable>
        }
      >
        {list.length === 0 ? (
          <View style={styles.emptyKids}>
            <Text style={styles.emptyKidsTitle}>No child profiles yet</Text>
            <Text style={styles.emptyKidsSub}>
              Add a child and complete a quick 2-part assessment to personalise
              their lessons.
            </Text>
            <ButtonPrimaryAnimated
              title="Add your first child"
              onPress={onAddKid}
            />
          </View>
        ) : (
          list.map((kid, i) => {
            const active = kid.id === activeId;
            const switching =
              switchKid.isPending && switchKid.variables === kid.id;
            return (
              <View key={kid.id}>
                {i > 0 && <Separator />}
                <Pressable
                  style={[styles.kidRow, active && styles.kidRowActive]}
                  onPress={() => onPickKid(kid.id)}
                  disabled={switchKid.isPending}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`View ${kid.name}'s progress`}
                >
                  <Avatar uri={kid.avatar_url} size={42} />
                  <Text style={styles.kidName} numberOfLines={1}>
                    {kid.name}
                  </Text>
                  {active ? (
                    <View style={styles.activePill}>
                      <Text style={styles.activePillText}>Viewing</Text>
                    </View>
                  ) : switching ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.textMuted}
                    />
                  )}
                </Pressable>
              </View>
            );
          })
        )}
      </Section>

      {/* Progress of the active child */}
      <Section
        title={activeKid ? `${activeKid.name}'s progress` : "Progress"}
        icon="stats-chart"
        iconColor={colors.lavenderDark}
        iconStyle={styles.sectionIconLavender}
        right={
          syncing ? (
            <ActivityIndicator size="small" color={colors.lavenderDark} />
          ) : null
        }
        bare
      >
        {!activeKid ? (
          <Card>
            <Text style={styles.emptyText}>
              Pick a child above to see their progress.
            </Text>
          </Card>
        ) : subjects.isLoading ? (
          <Card style={styles.cardLoading}>
            <ActivityIndicator color={colors.accent} />
          </Card>
        ) : subjects.error ? (
          <Card>
            <Pressable onPress={() => subjects.refetch()}>
              <Text style={styles.emptyText}>
                Couldn't load progress.{" "}
                <Text style={styles.link}>Try again</Text>
              </Text>
            </Pressable>
          </Card>
        ) : (
          <View style={syncing && styles.dimmed}>
            <View style={styles.statsRow}>
              <StatTile
                icon="trophy"
                iconColor={colors.primaryDark}
                tileStyle={styles.tileOrange}
                valueStyle={styles.valueOrange}
                value={`${totals.done}`}
                label={`of ${totals.total} lessons`}
              />
              <StatTile
                icon="time"
                iconColor={colors.skyDark}
                tileStyle={styles.tileSky}
                valueStyle={styles.valueSky}
                value={formatTime(totals.seconds)}
                label="time learning"
              />
              <StatTile
                icon="book"
                iconColor={colors.turquoiseDark}
                tileStyle={styles.tileTurquoise}
                valueStyle={styles.valueTurquoise}
                value={`${subjectList.length}`}
                label="subjects"
              />
            </View>

            <Card>
              {subjectList.length === 0 ? (
                <Text style={styles.emptyText}>No subjects yet.</Text>
              ) : (
                subjectList.map((s, i) => (
                  <View key={s.id}>
                    {i > 0 && <Separator />}
                    <SubjectRow subject={s} />
                  </View>
                ))
              )}
            </Card>
          </View>
        )}
      </Section>
    </SafeLayoutScroll>
  );
}

/* ---------- Pieces ---------- */

type StatTileProps = {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  tileStyle: StyleProp<ViewStyle>;
  valueStyle: StyleProp<TextStyle>;
  value: string;
  label: string;
};

function StatTile({
  icon,
  iconColor,
  tileStyle,
  valueStyle,
  value,
  label,
}: StatTileProps) {
  return (
    <View style={[styles.statTile, tileStyle]}>
      <Ionicons name={icon} size={20} color={iconColor} />
      <Text style={[styles.statValue, valueStyle]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

function SubjectRow({ subject }: { subject: Subject }) {
  const total = subject.totalLessons || 0;
  const done = Math.min(subject.completedLessons ?? 0, total);
  const pct = total ? (done / total) * 100 : 0;
  const finished = total > 0 && done >= total;

  return (
    <View style={styles.subjectRow}>
      <View style={styles.subjectIcon}>
        <MaterialCommunityIcons
          name={subject.slug === "maths" ? "calculator" : "book-open-variant"}
          size={22}
          color={colors.primaryDark}
        />
      </View>

      <View style={styles.subjectBody}>
        <View style={styles.subjectTop}>
          <Text style={styles.subjectName} numberOfLines={1}>
            {subject.name}
          </Text>
          <Text style={styles.subjectCount}>
            {done}/{total}
          </Text>
        </View>

        <View style={styles.track}>
          <View style={[styles.fill, { width: `${pct}%` }]} />
        </View>

        <Text style={styles.subjectMeta}>
          {finished
            ? "All lessons done"
            : `On lesson ${subject.currentLessonNo}`}
          {"  •  "}
          {formatTime(subject.timeSpentSeconds ?? 0)}
        </Text>
      </View>
    </View>
  );
}

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
  header: {
    marginBottom: 24,
  },
  exitButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.primary + "90",
    backgroundColor: colors.primaryBg + "20",
  },
  exitText: {
    fontFamily: "QuicksandBold",
    fontSize: 13,
    color: colors.primary,
  },
  sectionIconLavender: {
    backgroundColor: colors.lavenderBg + "90",
  },
  cardLoading: {
    padding: 16,
  },
  emptyText: {
    padding: 16,
    fontFamily: "QuicksandSemibold",
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
  },
  link: {
    fontFamily: "QuicksandBold",
    color: colors.primary,
  },

  // Children
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg + "50",
  },
  addButtonText: {
    fontFamily: "QuicksandBold",
    fontSize: 12,
    color: colors.primaryDark,
  },
  emptyKids: {
    padding: 18,
    gap: 10,
    alignItems: "center",
  },
  emptyKidsTitle: {
    fontFamily: "QuicksandBold",
    fontSize: 16,
    color: colors.text,
  },
  emptyKidsSub: {
    fontFamily: "QuicksandMedium",
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 4,
  },
  kidRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 68,
  },
  kidRowActive: {
    backgroundColor: colors.primaryBg + "30",
  },
  kidName: {
    flex: 1,
    fontFamily: "QuicksandBold",
    fontSize: 15,
    color: colors.text,
  },
  activePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.primaryBorder,
    backgroundColor: colors.primaryBg,
  },
  activePillText: {
    fontFamily: "QuicksandBold",
    fontSize: 11,
    color: colors.primaryDark,
  },

  // Progress
  dimmed: {
    opacity: 0.5,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  statTile: {
    flex: 1,
    gap: 2,
    padding: 12,
    borderRadius: 14,
    borderWidth: 2,
  },
  tileOrange: {
    backgroundColor: colors.primaryBg + "70",
    borderColor: colors.primaryBorder + "80",
  },
  tileSky: {
    backgroundColor: colors.skyBg,
    borderColor: colors.skyBorder + "60",
  },
  tileTurquoise: {
    backgroundColor: colors.turquoiseBg,
    borderColor: colors.turquoiseBorder,
  },
  statValue: {
    marginTop: 4,
    fontFamily: "QuicksandBold",
    fontSize: 19,
  },
  valueOrange: {
    color: colors.primaryDark,
  },
  valueSky: {
    color: colors.skyDark,
  },
  valueTurquoise: {
    color: colors.turquoiseDark,
  },
  statLabel: {
    fontFamily: "QuicksandSemibold",
    fontSize: 11,
    color: colors.textSecondary,
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  subjectIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.primaryBg + "70",
    justifyContent: "center",
    alignItems: "center",
  },
  subjectBody: {
    flex: 1,
    gap: 6,
  },
  subjectTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  subjectName: {
    flex: 1,
    fontFamily: "QuicksandBold",
    fontSize: 15,
    color: colors.text,
  },
  subjectCount: {
    fontFamily: "QuicksandBold",
    fontSize: 13,
    color: colors.textSecondary,
  },
  track: {
    height: 10,
    borderRadius: 999,
    overflow: "hidden",
    backgroundColor: colors.primaryBg + "70",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  subjectMeta: {
    fontFamily: "QuicksandSemibold",
    fontSize: 11,
    color: colors.textMuted,
  },
});
