import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { feedback } from "@/lib/feedback";
import { DragPayload, Hole } from "@/services/user-lessons";

const IMAGE_BASE = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/images`;
const ASPECT = 1520 / 2160; // the stand and string images
const TRAY_H = 110;

const pieceUrl = (type: string, value: string) =>
  type === "bead"
    ? `${IMAGE_BASE}/pattern/beads/${value}.png`
    : `${IMAGE_BASE}/${type}/${value}.png`;

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

type Target = { i: number; cx: number; cy: number; d: number; ok: boolean };

function TrayBead(props: {
  uri: string;
  size: number;
  startX: number;
  startY: number;
  targets: Target[];
  onPlaced: (holeIndex: number) => void;
}) {
  const { uri, size, startX, startY, targets, onPlaced } = props;
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sc = useSharedValue(1);
  const lift = useSharedValue(0);
  const wrongDrop = () => feedback.wrong();

  const pan = Gesture.Pan()
    .onBegin(() => {
      lift.value = 1;
      sc.value = withTiming(1.15, { duration: 80 });
    })
    .onChange((e) => {
      tx.value += e.changeX;
      ty.value += e.changeY;
    })
    .onEnd(() => {
      const cx = startX + size / 2 + tx.value;
      const cy = startY + size / 2 + ty.value;
      let hit = -1;
      let wrong = false;
      for (let k = 0; k < targets.length; k++) {
        const t = targets[k];
        const dx = cx - t.cx;
        const dy = cy - t.cy;
        if (Math.sqrt(dx * dx + dy * dy) < Math.max(t.d, 30)) {
          if (t.ok) {
            hit = k;
            break;
          }
          wrong = true;
        }
      }

      if (hit >= 0) {
        const t = targets[hit];
        tx.value = withTiming(t.cx - size / 2 - startX, { duration: 120 });
        ty.value = withTiming(t.cy - size / 2 - startY, { duration: 120 });
        sc.value = withTiming(t.d / size, { duration: 120 }, (done) => {
          if (done) runOnJS(onPlaced)(t.i);
        });
      } else {
        if (wrong) runOnJS(wrongDrop)();
        tx.value = withSpring(0);
        ty.value = withSpring(0);
        sc.value = withTiming(1, { duration: 120 });
        lift.value = 0;
      }
    });

  const style = useAnimatedStyle(() => ({
    zIndex: lift.value ? 50 : 1,
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { scale: sc.value },
    ],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          {
            position: "absolute",
            left: startX,
            top: startY,
            width: size,
            height: size,
          },
          style,
        ]}
      >
        <Image source={{ uri }} style={styles.fill} contentFit="contain" />
      </Animated.View>
    </GestureDetector>
  );
}

export default function DragQuestion({
  payload,
  onSolved,
}: {
  payload: DragPayload;
  onSolved: () => void;
}) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [filled, setFilled] = useState<number[]>([]); // holes the child has filled
  const [placed, setPlaced] = useState<number[]>([]); // tray beads already used

  const open = useMemo(
    () => payload.holes.map((h, i) => ({ ...h, i })).filter((h) => !h.locked),
    [payload],
  );
  // the pieces the open holes need, plus the generated extras, mixed up
  const tray = useMemo(
    () =>
      shuffle([...open.map((h) => h.piece), ...(payload.extras ?? [])]).map(
        (value, id) => ({ id, value }),
      ),
    [payload],
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setBox((b) =>
      b.w === width && b.h === height ? b : { w: width, h: height },
    );
  };

  useEffect(() => {
    if (open.length > 0 && filled.length === open.length) onSolved();
  }, [filled.length]);

  if (!box.w) return <View style={styles.root} onLayout={onLayout} />;

  // the board is the stand image, fitted above the tray
  const boardH = Math.min(box.h - TRAY_H, box.w / ASPECT);
  const boardW = boardH * ASPECT;
  const boardLeft = (box.w - boardW) / 2;
  const boardTop = (box.h - TRAY_H - boardH) / 2;

  const BEAD_SCALE = 1.1; // raise it until the circles touch, lower it if they overlap
  const rect = (h: Hole) => {
    const d = h.w * boardW * BEAD_SCALE;
    const cx = boardLeft + (h.x + h.w / 2) * boardW;
    const cy = boardTop + (h.y + h.h / 2) * boardH;
    return { left: cx - d / 2, top: cy - d / 2, d };
  };

  const gap = 8;
  const size = Math.min(
    56,
    (box.w - 24 - (tray.length - 1) * gap) / tray.length,
  );
  const rowW = tray.length * size + (tray.length - 1) * gap;
  const trayLeft = (box.w - rowW) / 2;
  const trayTop = box.h - TRAY_H + (TRAY_H - size) / 2;

  const targetsFor = (value: string): Target[] =>
    open
      .filter((h) => !filled.includes(h.i))
      .map((h) => {
        const r = rect(h);
        return {
          i: h.i,
          cx: r.left + r.d / 2,
          cy: r.top + r.d / 2,
          d: r.d,
          ok: h.piece === value,
        };
      });

  return (
    <View style={styles.root} onLayout={onLayout}>
      {payload.background && (
        <Image
          source={{ uri: `${IMAGE_BASE}/${payload.background}.png` }}
          style={{
            position: "absolute",
            left: boardLeft,
            top: boardTop,
            width: boardW,
            height: boardH,
          }}
          contentFit="contain"
        />
      )}

      {payload.holes.map((h, i) => {
        const r = rect(h);
        const done = h.locked || filled.includes(i);
        const base = {
          position: "absolute" as const,
          left: r.left,
          top: r.top,
          width: r.d,
          height: r.d,
        };
        if (done)
          return (
            <Image
              key={i}
              source={{ uri: pieceUrl(payload.piece_type, h.piece) }}
              style={base}
              contentFit="contain"
            />
          );
        if (payload.hole_style === "faded")
          return (
            <Image
              key={i}
              source={{ uri: pieceUrl(payload.piece_type, h.piece) }}
              style={[base, { opacity: 0.3 }]}
              contentFit="contain"
            />
          );
        if (payload.hole_style === "outline")
          return (
            <View
              key={i}
              style={[base, styles.outline, { borderRadius: r.d / 2 }]}
            />
          );
        return null;
      })}

      {tray.map((t, k) =>
        placed.includes(t.id) ? null : (
          <TrayBead
            key={t.id}
            uri={pieceUrl(payload.piece_type, t.value)}
            size={size}
            startX={trayLeft + k * (size + gap)}
            startY={trayTop}
            targets={targetsFor(t.value)}
            onPlaced={(holeIndex) => {
              setFilled((f) => [...f, holeIndex]);
              setPlaced((p) => [...p, t.id]);
            }}
          />
        ),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { width: "100%", height: "100%" },
  outline: { borderWidth: 2, borderStyle: "dashed", borderColor: "#9a9a9a" },
});
