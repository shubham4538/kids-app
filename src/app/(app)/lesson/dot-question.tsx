import { RotateCcw, Undo2 } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";

import { feedback } from "@/lib/feedback";
import { DotPayload } from "@/services/user-lessons";

type Point = { x: number; y: number };

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

const edgeKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);

const parseEdgeKey = (key: string): [number, number] => {
  const [a, b] = key.split("-").map(Number);
  return [a, b];
};

function SegmentLine({
  p1,
  p2,
  thickness,
  color,
}: {
  p1: Point;
  p2: Point;
  thickness: number;
  color: string;
}) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const length = Math.hypot(dx, dy);
  if (length < 1) return null;
  const angle = Math.atan2(dy, dx);
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: mx - length / 2,
        top: my - thickness / 2,
        width: length,
        height: thickness,
        borderRadius: thickness / 2,
        backgroundColor: color,
        transform: [{ rotate: `${angle}rad` }],
      }}
    />
  );
}

function getBoardMetrics(rows: number, cols: number, size: number) {
  const maxDim = Math.max(rows, cols);
  const padFrac = maxDim >= 7 ? 0.065 : maxDim >= 5 ? 0.095 : 0.14;
  const pad = Math.max(10, Math.min(34, size * padFrac));
  const stepX = cols > 1 ? (size - pad * 2) / (cols - 1) : size;
  const stepY = rows > 1 ? (size - pad * 2) / (rows - 1) : size;
  const pts: Point[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      pts.push({ x: pad + c * stepX, y: pad + r * stepY });
    }
  }
  return { pts, step: Math.min(stepX, stepY) };
}

export default function DotQuestion({
  payload,
  onSolved,
}: {
  payload: DotPayload;
  onSolved: () => void;
}) {
  const { rows, cols, edges: targetEdges } = payload;

  const targetSet = useMemo(() => {
    const s = new Set<string>();
    for (const [a, b] of targetEdges) {
      s.add(edgeKey(a, b));
    }
    return s;
  }, [targetEdges]);

  const [container, setContainer] = useState({ w: 0, h: 0 });
  const [drawnEdges, setDrawnEdges] = useState<string[]>([]);
  const [strokes, setStrokes] = useState<string[][]>([]);
  const [activeDot, setActiveDot] = useState<number | null>(null);
  const [finger, setFinger] = useState<Point | null>(null);
  const [solved, setSolved] = useState(false);

  const drawnRef = useRef<string[]>([]);
  const activeDotRef = useRef<number | null>(null);
  const currentStrokeRef = useRef<string[]>([]);
  const solvedRef = useRef(false);

  useEffect(() => {
    drawnRef.current = [];
    activeDotRef.current = null;
    currentStrokeRef.current = [];
    solvedRef.current = false;
    setDrawnEdges([]);
    setStrokes([]);
    setActiveDot(null);
    setFinger(null);
    setSolved(false);
  }, [payload]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setContainer((prev) =>
      prev.w === width && prev.h === height ? prev : { w: width, h: height },
    );
  };

  // Interactive drawing board on top (large), reference board below (compact)
  const maxDim = Math.max(rows, cols);
  const chromeH = 92;
  const availH = Math.max(200, container.h - chromeH);
  const maxW = Math.max(160, container.w - 24);
  const maxDraw = maxDim >= 7 ? 330 : 300;
  const maxRef = maxDim >= 7 ? 175 : 160;
  const drawSize = Math.min(maxW, availH * 0.62, maxDraw);
  const refSize = Math.min(maxW * 0.68, availH - drawSize, drawSize * 0.58, maxRef);

  const { pts: drawPositions, step: drawStep } = useMemo(
    () =>
      drawSize > 0
        ? getBoardMetrics(rows, cols, drawSize)
        : { pts: [], step: 40 },
    [rows, cols, drawSize],
  );
  const { pts: refPositions, step: refStep } = useMemo(
    () =>
      refSize > 0
        ? getBoardMetrics(rows, cols, refSize)
        : { pts: [], step: 20 },
    [rows, cols, refSize],
  );

  // Keep hitRadius strictly below half-step so dense grids (up to 9x9) never overlap
  const hitRadius = Math.max(12, Math.min(drawStep * 0.45, 36));
  const drawDotRadius = Math.max(3.5, Math.min(9.5, drawStep * 0.17));
  const drawLineWidth = Math.max(2.5, Math.min(6.5, drawStep * 0.11));
  const refDotRadius = Math.max(2.2, Math.min(6.5, refStep * 0.18));
  const refLineWidth = Math.max(1.8, Math.min(4.5, refStep * 0.12));

  const hitDot = (x: number, y: number): number | null => {
    let best: number | null = null;
    let bestDist = hitRadius;
    for (let i = 0; i < drawPositions.length; i++) {
      const d = Math.hypot(x - drawPositions[i].x, y - drawPositions[i].y);
      if (d <= bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  };

  const connectDots = (from: number, to: number) => {
    const r1 = Math.floor(from / cols);
    const c1 = from % cols;
    const r2 = Math.floor(to / cols);
    const c2 = to % cols;
    const dr = r2 - r1;
    const dc = c2 - c1;
    const steps = gcd(Math.abs(dr), Math.abs(dc));

    const existing = new Set(drawnRef.current);
    const added: string[] = [];
    let prev = from;
    for (let s = 1; s <= steps; s++) {
      const nr = r1 + (dr / steps) * s;
      const nc = c1 + (dc / steps) * s;
      const next = nr * cols + nc;
      const key = edgeKey(prev, next);
      if (!existing.has(key)) {
        existing.add(key);
        added.push(key);
      }
      prev = next;
    }

    if (added.length > 0) {
      const nextList = [...drawnRef.current, ...added];
      drawnRef.current = nextList;
      currentStrokeRef.current = [...currentStrokeRef.current, ...added];
      setDrawnEdges(nextList);

      const isComplete =
        nextList.length === targetSet.size &&
        nextList.every((k) => targetSet.has(k));

      if (isComplete) {
        solvedRef.current = true;
        activeDotRef.current = null;
        currentStrokeRef.current = [];
        setSolved(true);
        setActiveDot(null);
        setFinger(null);
        feedback.correct();
        onSolved();
      } else {
        feedback.select();
      }
    }
  };

  const pan = Gesture.Pan()
    .runOnJS(true)
    .minDistance(0)
    .onBegin((e) => {
      if (solvedRef.current) return;
      const dot = hitDot(e.x, e.y);
      if (dot !== null) {
        activeDotRef.current = dot;
        currentStrokeRef.current = [];
        setActiveDot(dot);
        setFinger({ x: e.x, y: e.y });
        feedback.tap();
      }
    })
    .onUpdate((e) => {
      if (solvedRef.current) return;
      setFinger({ x: e.x, y: e.y });
      const dot = hitDot(e.x, e.y);
      if (dot === null) return;

      if (activeDotRef.current === null) {
        activeDotRef.current = dot;
        currentStrokeRef.current = [];
        setActiveDot(dot);
        feedback.tap();
        return;
      }

      if (dot !== activeDotRef.current) {
        connectDots(activeDotRef.current, dot);
        if (!solvedRef.current) {
          activeDotRef.current = dot;
          setActiveDot(dot);
        }
      }
    })
    .onFinalize(() => {
      if (currentStrokeRef.current.length > 0 && !solvedRef.current) {
        const finished = [...currentStrokeRef.current];
        setStrokes((prev) => [...prev, finished]);
      }
      currentStrokeRef.current = [];
      activeDotRef.current = null;
      setActiveDot(null);
      setFinger(null);
    });

  const handleUndo = () => {
    if (solved || strokes.length === 0) return;
    feedback.tap();
    const lastStroke = strokes[strokes.length - 1];
    const removeSet = new Set(lastStroke);
    const nextList = drawnRef.current.filter((k) => !removeSet.has(k));
    drawnRef.current = nextList;
    setDrawnEdges(nextList);
    setStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (solved || drawnEdges.length === 0) return;
    feedback.tap();
    drawnRef.current = [];
    setDrawnEdges([]);
    setStrokes([]);
  };

  const connectedDots = useMemo(() => {
    const s = new Set<number>();
    for (const key of drawnEdges) {
      const [a, b] = parseEdgeKey(key);
      s.add(a);
      s.add(b);
    }
    return s;
  }, [drawnEdges]);

  const strokeColor = solved ? "#22C55E" : "#3B82F6";

  return (
    <View style={styles.root} onLayout={onLayout}>
      {container.w > 0 && (
        <View style={styles.stack}>
          {/* Top Interactive Drawing Board */}
          <View style={styles.section}>
            <View style={[styles.drawHeader, { width: drawSize }]}>
              <Text style={styles.label}>
                {solved ? "Great job!" : "Draw here"}
              </Text>
              <View style={styles.actions}>
                <Pressable
                  onPress={handleUndo}
                  disabled={solved || strokes.length === 0}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    (solved || strokes.length === 0) && styles.actionDisabled,
                    pressed && styles.actionPressed,
                  ]}
                  accessibilityLabel="Undo last line"
                >
                  <Undo2 size={14} color="#475569" />
                  <Text style={styles.actionText}>Undo</Text>
                </Pressable>
                <Pressable
                  onPress={handleClear}
                  disabled={solved || drawnEdges.length === 0}
                  style={({ pressed }) => [
                    styles.actionBtn,
                    (solved || drawnEdges.length === 0) &&
                      styles.actionDisabled,
                    pressed && styles.actionPressed,
                  ]}
                  accessibilityLabel="Reset drawing"
                >
                  <RotateCcw size={14} color="#475569" />
                  <Text style={styles.actionText}>Reset</Text>
                </Pressable>
              </View>
            </View>

            <GestureDetector gesture={pan}>
              <View
                style={[
                  styles.boardCard,
                  styles.drawCard,
                  solved && styles.drawCardSolved,
                  { width: drawSize, height: drawSize },
                ]}
              >
                {drawnEdges.map((key) => {
                  const [a, b] = parseEdgeKey(key);
                  return (
                    <SegmentLine
                      key={key}
                      p1={drawPositions[a]}
                      p2={drawPositions[b]}
                      thickness={drawLineWidth}
                      color={strokeColor}
                    />
                  );
                })}

                {activeDot !== null && finger && !solved && (
                  <SegmentLine
                    p1={drawPositions[activeDot]}
                    p2={finger}
                    thickness={drawLineWidth}
                    color="#93C5FD"
                  />
                )}

                {drawPositions.map((pt, i) => {
                  const isActive = activeDot === i;
                  const isConnected = connectedDots.has(i);
                  const haloRadius = drawDotRadius * 2.1;
                  return (
                    <View key={i} pointerEvents="none">
                      {(isActive || isConnected) && (
                        <View
                          style={{
                            position: "absolute",
                            left: pt.x - haloRadius,
                            top: pt.y - haloRadius,
                            width: haloRadius * 2,
                            height: haloRadius * 2,
                            borderRadius: haloRadius,
                            backgroundColor: solved
                              ? "rgba(34, 197, 94, 0.18)"
                              : isActive
                                ? "rgba(59, 130, 246, 0.28)"
                                : "rgba(59, 130, 246, 0.14)",
                          }}
                        />
                      )}
                      <View
                        style={[
                          styles.dot,
                          {
                            width: drawDotRadius * 2,
                            height: drawDotRadius * 2,
                            borderRadius: drawDotRadius,
                            left: pt.x - drawDotRadius,
                            top: pt.y - drawDotRadius,
                            backgroundColor: solved
                              ? "#22C55E"
                              : isActive || isConnected
                                ? "#3B82F6"
                                : "#334155",
                          },
                        ]}
                      />
                    </View>
                  );
                })}
              </View>
            </GestureDetector>
          </View>

          {/* Bottom Compact Reference Board */}
          <View style={styles.section}>
            <Text style={styles.refLabel}>Reference</Text>
            <View
              style={[
                styles.boardCard,
                styles.refCard,
                { width: refSize, height: refSize },
              ]}
            >
              {targetEdges.map(([a, b], idx) => (
                <SegmentLine
                  key={idx}
                  p1={refPositions[a]}
                  p2={refPositions[b]}
                  thickness={refLineWidth}
                  color="#1E293B"
                />
              ))}
              {refPositions.map((pt, i) => (
                <View
                  key={i}
                  pointerEvents="none"
                  style={[
                    styles.dot,
                    {
                      width: refDotRadius * 2,
                      height: refDotRadius * 2,
                      borderRadius: refDotRadius,
                      left: pt.x - refDotRadius,
                      top: pt.y - refDotRadius,
                      backgroundColor: "#1E293B",
                    },
                  ]}
                />
              ))}
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  stack: {
    alignItems: "center",
    gap: 14,
  },
  section: {
    alignItems: "center",
    gap: 6,
  },
  drawHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: {
    fontFamily: "QuicksandBold",
    fontSize: 15,
    color: "#475569",
  },
  refLabel: {
    fontFamily: "QuicksandBold",
    fontSize: 13,
    color: "#64748B",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  actionText: {
    fontFamily: "QuicksandBold",
    fontSize: 13,
    color: "#475569",
  },
  actionDisabled: {
    opacity: 0.35,
  },
  actionPressed: {
    transform: [{ scale: 0.94 }],
  },
  boardCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    position: "relative",
    overflow: "hidden",
  },
  refCard: {
    borderRadius: 16,
  },
  drawCard: {
    borderColor: "#BFDBFE",
    backgroundColor: "#F8FAFC",
  },
  drawCardSolved: {
    borderColor: "#22C55E",
    backgroundColor: "#F0FDF4",
  },
  dot: {
    position: "absolute",
  },
});
