// lib/assessment.ts
import questions from "@/data/questions.json"; // adjust to your file path

type Answers = Record<string | number, string>;

const toGrade = (accuracy: number) =>
  accuracy < 0.2
    ? 1
    : accuracy < 0.4
      ? 2
      : accuracy < 0.6
        ? 3
        : accuracy < 0.8
          ? 4
          : 5;

export function calculateGrade(answers: Answers): number {
  if (!questions.length) return 1;
  const correct = questions.filter((q) => answers[q.id] === q.answer).length;
  return toGrade(correct / questions.length);
}

// optional: one grade per subject, e.g. { maths: 3, vocabulary: 2 }
export function calculateGradesByCategory(
  answers: Answers,
): Record<string, number> {
  const stats: Record<string, { total: number; correct: number }> = {};
  for (const q of questions) {
    const s = (stats[q.category] ??= { total: 0, correct: 0 });
    s.total += 1;
    if (answers[q.id] === q.answer) s.correct += 1;
  }
  return Object.fromEntries(
    Object.entries(stats).map(([cat, s]) => [
      cat,
      toGrade(s.correct / s.total),
    ]),
  );
}
