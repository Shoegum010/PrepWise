import type { Attempt, QuestionSnapshot } from "@/lib/pyq/types";

export type MarkingScheme = {
  correct: number;
  wrong: number;
  summary: string;
};

/** Disclosed demonstration schemes. Not a claim about an official notice. */
export const MARKING: Record<string, MarkingScheme> = {
  "ugc-net": {
    correct: 2,
    wrong: 0,
    summary: "Demo scheme: +2 for a correct response, and no negative mark.",
  },
  gate: {
    correct: 2,
    wrong: 2 / 3,
    summary: "Demo scheme: +2 for a correct response, and −2/3 for an incorrect one.",
  },
  cds: {
    correct: 1,
    wrong: 1 / 3,
    summary: "Demo scheme: +1 for a correct response, and −1/3 for an incorrect one.",
  },
};

export function markingFor(examId: string): MarkingScheme {
  return (
    MARKING[examId] ?? {
      correct: 1,
      wrong: 0,
      summary: "Demo scheme: +1 for a correct response, and no negative mark.",
    }
  );
}

export type Grade = {
  correct: number;
  incorrect: number;
  unattempted: number;
  attempted: number;
  score: number;
  maxScore: number;
  accuracy: number;
  timeTakenSec: number;
};

export function gradeQuestion(question: QuestionSnapshot, answer: number | null, scheme: MarkingScheme) {
  if (answer == null) return { status: "unattempted" as const, delta: 0 };
  if (answer === question.correctIndex) return { status: "correct" as const, delta: scheme.correct };
  return { status: "incorrect" as const, delta: -scheme.wrong };
}

export function gradeAttempt(attempt: Attempt): Grade {
  const scheme = markingFor(attempt.examId);
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;
  let score = 0;
  attempt.questions.forEach((question, index) => {
    const result = gradeQuestion(question, attempt.answers[index] ?? null, scheme);
    score += result.delta;
    if (result.status === "correct") correct += 1;
    else if (result.status === "incorrect") incorrect += 1;
    else unattempted += 1;
  });
  const attempted = correct + incorrect;
  const accuracy = attempted === 0 ? 0 : (correct / attempted) * 100;
  const timeTakenSec = Math.max(0, attempt.durationSec - attempt.remainingSec);
  return {
    correct,
    incorrect,
    unattempted,
    attempted,
    score,
    maxScore: attempt.questions.length * scheme.correct,
    accuracy,
    timeTakenSec,
  };
}
