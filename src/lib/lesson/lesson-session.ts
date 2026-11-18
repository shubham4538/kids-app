// lib/lesson-session.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "lessonSession";

export type LessonSession = {
  lessonId: string;
  subjectId: string;
  startedAt: string; // ISO
  endedAt?: string; // set on the first finish attempt, so a retry reports the same time
  wrongIds: string[]; // each question once, even if it's retried
};

export async function getSession(): Promise<LessonSession | null> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

const save = (s: LessonSession) => AsyncStorage.setItem(KEY, JSON.stringify(s));

// clears anything left from an earlier lesson, then starts the clock
export async function startSession(lessonId: string, subjectId: string) {
  console.log("started");
  await AsyncStorage.removeItem(KEY);
  const s: LessonSession = {
    lessonId,
    subjectId,
    startedAt: new Date().toISOString(),
    wrongIds: [],
  };
  await save(s);
  return s;
}

// true only the first time this question is wrong in this lesson
export async function addWrong(questionId: string): Promise<boolean> {
  const s = await getSession();
  if (!s || s.wrongIds.includes(questionId)) return false;
  s.wrongIds.push(questionId);
  await save(s);
  return true;
}

export async function markEnded() {
  const s = await getSession();
  if (!s) return null;
  if (!s.endedAt) {
    s.endedAt = new Date().toISOString();
    await save(s);
  }
  return s;
}

export const clearSession = () => AsyncStorage.removeItem(KEY);
