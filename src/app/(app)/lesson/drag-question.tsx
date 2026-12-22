import { Image } from "expo-image";
import { useEffect, useMemo, useState } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  ZoomIn,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useOnline } from "@/context/network-context";
import { feedback } from "@/lib/feedback";
import {
  pieceImageUrl,
  STORAGE_IMAGE_BASE,
} from "@/lib/functions/question-image";
import { DragPayload, Hole } from "@/services/user-lessons";

const IMAGE_BASE = STORAGE_IMAGE_BASE;
const ASPECT = 1520 / 2160; // the stand and string images
const TRAY_H = 130;
const MAX_TRAY_SLOTS = 8;

const pieceUrl = pieceImageUrl;

const shuffle = <T,>(list: T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

type Target = {
  i: number;
  cx: number;
  cy: number;
  d: number;
  ok: boolean;
  rotate?: number;
};

function TrayBead(props: {
  uri: string;
  size: number;
  startX: number;
  startY: number;
  initialRotate?: number;
  targets: Target[];
  onPlaced: (holeIndex: number) => void;
}) {
  const { uri, size, startX, startY, initialRotate = 0, targets, onPlaced } =
    props;
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const sc = useSharedValue(1);
  const rot = useSharedValue(initialRotate);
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
      let bestDist = Infinity;
      let wrong = false;
      for (let k = 0; k < targets.length; k++) {
        const t = targets[k];
        const dx = cx - t.cx;
        const dy = cy - t.cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < Math.max(t.d * 0.65, 34)) {
          if (t.ok && dist < bestDist) {
            hit = k;
            bestDist = dist;
          } else if (!t.ok) {
            wrong = true;
          }
        }
      }

      if (hit >= 0) {
        const t = targets[hit];
        tx.value = withTiming(t.cx - size / 2 - startX, { duration: 120 });
        ty.value = withTiming(t.cy - size / 2 - startY, { duration: 120 });
        rot.value = withTiming(t.rotate ?? 0, { duration: 120 });
        sc.value = withTiming(t.d / size, { duration: 120 }, (done) => {
          if (done) runOnJS(onPlaced)(t.i);
        });
      } else {
        if (wrong) runOnJS(wrongDrop)();
        tx.value = withSpring(0);
        ty.value = withSpring(0);
        rot.value = withTiming(initialRotate, { duration: 120 });
        sc.value = withTiming(1, { duration: 120 });
        lift.value = 0;
      }
    });

  const style = useAnimatedStyle(() => ({
    zIndex: lift.value ? 100 : 20,
    transform: [
      { translateX: tx.value },
      { translateY: ty.value },
      { rotate: `${rot.value}deg` },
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
        <Animated.View entering={ZoomIn.duration(180)} style={styles.fill}>
          <Image
            source={{ uri }}
            cachePolicy="memory-disk"
            style={styles.fill}
            contentFit="contain"
          />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

type TrayItem = { id: number; value: string; rotate?: number };

export default function DragQuestion({
  payload,
  onSolved,
}: {
  payload: DragPayload;
  onSolved: () => void;
}) {
  const { isOnline } = useOnline();
  const [imgRetry, setImgRetry] = useState(0);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [filled, setFilled] = useState<number[]>([]); // holes the child has filled

  // Re-trigger image load automatically when connectivity returns
  useEffect(() => {
    if (isOnline) setImgRetry((n) => n + 1);
  }, [isOnline]);

  const open = useMemo(
    () => payload.holes.map((h, i) => ({ ...h, i })).filter((h) => !h.locked),
    [payload],
  );
  // the pieces the open holes need, plus the generated extras, mixed up
  const tray = useMemo<TrayItem[]>(
    () =>
      shuffle([
        ...open.map((h) => ({ value: h.piece, rotate: h.rotate })),
        ...(payload.extras ?? []).map((value) => ({ value, rotate: 0 })),
      ]).map((item, id) => ({ id, ...item })),
    [payload],
  );

  // Show up to MAX_TRAY_SLOTS pieces at a time; each placed slot refills from the queue
  const [trayState, setTrayState] = useState<{
    slots: (TrayItem | null)[];
    nextIdx: number;
  }>(() => {
    const count = Math.min(tray.length, MAX_TRAY_SLOTS);
    return { slots: tray.slice(0, count), nextIdx: count };
  });

  useEffect(() => {
    const count = Math.min(tray.length, MAX_TRAY_SLOTS);
    setTrayState({ slots: tray.slice(0, count), nextIdx: count });
    setFilled([]);
  }, [tray]);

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

  // no coordinates and no background: the component places the holes itself
  const auto =
    !payload.background && payload.holes.every((h) => h.x === undefined);
  const n = payload.holes.length;
  const cols = n <= 3 ? n : n <= 8 ? 4 : 5;
  const rowsN = Math.ceil(n / cols);
  const areaH = box.h - TRAY_H;
  const hg = 12;
  const hs = Math.min(
    110,
    (box.w - 32 - (cols - 1) * hg) / cols,
    (areaH - 32 - (rowsN - 1) * hg) / rowsN,
  );

  const rect = (h: Hole, i: number) => {
    if (!auto) {
      return {
        left: boardLeft + h.x! * boardW,
        top: boardTop + h.y! * boardH,
        d: h.w! * boardW,
      };
    }
    const row = Math.floor(i / cols);
    const col = i % cols;
    const inRow = row === rowsN - 1 ? n - row * cols : cols;
    const rowW = inRow * hs + (inRow - 1) * hg;
    const blockH = rowsN * hs + (rowsN - 1) * hg;
    return {
      left: (box.w - rowW) / 2 + col * (hs + hg),
      top: (areaH - blockH) / 2 + row * (hs + hg),
      d: hs,
    };
  };

  const slotCount = trayState.slots.length;
  const gap = 10;
  const rows = slotCount > 4 ? 2 : 1;
  const perRow = Math.max(1, Math.ceil(slotCount / rows));
  const size = Math.min(
    58,
    (box.w - 24 - (perRow - 1) * gap) / perRow,
    (TRAY_H - 16 - (rows - 1) * gap) / rows,
  );

  const trayPos = (k: number) => {
    const row = Math.floor(k / perRow);
    const col = k % perRow;
    const inRow = row === rows - 1 ? slotCount - row * perRow : perRow; // the last row may be shorter
    const rowW = inRow * size + (inRow - 1) * gap;
    const blockH = rows * size + (rows - 1) * gap;
    return {
      x: (box.w - rowW) / 2 + col * (size + gap),
      y: box.h - TRAY_H + (TRAY_H - blockH) / 2 + row * (size + gap),
    };
  };

  const targetsFor = (value: string): Target[] =>
    open
      .filter((h) => !filled.includes(h.i))
      .map((h) => {
        const r = rect(h, h.i);
        return {
          i: h.i,
          cx: r.left + r.d / 2,
          cy: r.top + r.d / 2,
          d: r.d,
          ok: h.piece === value,
          rotate: h.rotate,
        };
      });

  return (
    <View style={styles.root} onLayout={onLayout}>
      {payload.background && (
          <Image
            key={`bg-${imgRetry}`}
            source={{ uri: `${IMAGE_BASE}/${payload.background}.png` }}
            cachePolicy="memory-disk"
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
        const r = rect(h, i);
        const done = h.locked || filled.includes(i);
        const base = {
          position: "absolute" as const,
          left: r.left,
          top: r.top,
          width: r.d,
          height: r.d,
          zIndex: h.z ?? i,
          transform: h.rotate ? [{ rotate: `${h.rotate}deg` }] : undefined,
        };
        if (done)
          return (
            <View key={i} style={base} pointerEvents="none">
              <Image
                key={`h-${i}-${imgRetry}`}
                source={{ uri: pieceUrl(payload.piece_type, h.piece) }}
                cachePolicy="memory-disk"
                style={styles.fill}
                contentFit="contain"
              />
            </View>
          );
        if (payload.hole_style === "faded")
          return (
            <View key={i} style={[base, { opacity: 0.3 }]} pointerEvents="none">
              <Image
                key={`f-${i}-${imgRetry}`}
                source={{ uri: pieceUrl(payload.piece_type, h.piece) }}
                cachePolicy="memory-disk"
                style={styles.fill}
                contentFit="contain"
              />
            </View>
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

      {trayState.slots.map((t, k) =>
        !t ? null : (
          <TrayBead
            key={t.id}
            uri={pieceUrl(payload.piece_type, t.value)}
            size={size}
            startX={trayPos(k).x}
            startY={trayPos(k).y}
            initialRotate={t.rotate}
            targets={targetsFor(t.value)}
            onPlaced={(holeIndex) => {
              setFilled((f) => [...f, holeIndex]);
              setTrayState((prev) => {
                const nextSlots = [...prev.slots];
                nextSlots[k] =
                  prev.nextIdx < tray.length ? tray[prev.nextIdx] : null;
                return {
                  slots: nextSlots,
                  nextIdx: Math.min(prev.nextIdx + 1, tray.length),
                };
              });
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
