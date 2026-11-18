import React from "react";

export type QuestionLayoutType = {
  started: boolean;
  setStarted: (value: boolean) => void;
  current: number;
  setCurrent: React.Dispatch<React.SetStateAction<number>>;
  total: number;
  answers: Record<string, string>;
  question: any;
  onComplete: () => Promise<void>;
  children: React.ReactNode;
};

export type Question = {
  id: string;
  subject: "maths" | "vocabulary";
  category: string;
  difficulty: number;
  type: "mcq" | "fib";
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
};

export type QuestionParams = {
  subject: "maths" | "vocabulary";
  min?: number;
  max?: number;
  category?: string | null;
  limit?: number;
};
