import { gradeAttempt } from "@/lib/pyq/scoring";
import type { Attempt } from "@/lib/pyq/types";

export function submittedAttempts(attempts: Attempt[]) {
  return attempts
    .filter((attempt) => attempt.status === "submitted")
    .slice()
    .sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""));
}

export function dashboardStats(attempts: Attempt[]) {
  const done = attempts.filter((attempt) => attempt.status === "submitted");
  let correct = 0;
  let attempted = 0;
  for (const attempt of done) {
    const grade = gradeAttempt(attempt);
    correct += grade.correct;
    attempted += grade.attempted;
  }
  return {
    tests: done.length,
    attempted,
    accuracy: attempted === 0 ? 0 : (correct / attempted) * 100,
  };
}

export function historyPoints(attempts: Attempt[]) {
  return submittedAttempts(attempts).map((attempt, index) => ({
    label: `P${index + 1}`,
    accuracy: Math.round(gradeAttempt(attempt).accuracy),
    score: gradeAttempt(attempt).score,
  }));
}

export type GroupStat = {
  id: string;
  label: string;
  correct: number;
  attempted: number;
  accuracy: number;
};

function groupBy(
  attempts: Attempt[],
  keyOf: (attempt: Attempt, index: number) => { id: string; label: string } | null,
) {
  const map = new Map<string, GroupStat>();
  for (const attempt of submittedAttempts(attempts)) {
    attempt.questions.forEach((question, index) => {
      const key = keyOf(attempt, index);
      if (!key) return;
      const answer = attempt.answers[index] ?? null;
      if (answer == null) return;
      const current = map.get(key.id) ?? { id: key.id, label: key.label, correct: 0, attempted: 0, accuracy: 0 };
      current.attempted += 1;
      if (answer === question.correctIndex) current.correct += 1;
      current.accuracy = (current.correct / current.attempted) * 100;
      map.set(key.id, current);
    });
  }
  return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
}

export function subjectStats(attempts: Attempt[]) {
  return groupBy(attempts, (_attempt, index) => {
    const question = _attempt.questions[index];
    if (!question) return null;
    return { id: `${question.examId}:${question.subjectId}`, label: question.subjectName };
  });
}

export function chapterStats(attempts: Attempt[]) {
  return groupBy(attempts, (attempt, index) => {
    const question = attempt.questions[index];
    if (!question) return null;
    return {
      id: `${question.examId}:${question.subjectId}:${question.chapterId}`,
      label: `${question.subjectName} · ${question.chapterName}`,
    };
  });
}

export function topicStats(attempts: Attempt[]) {
  return groupBy(attempts, (attempt, index) => {
    const question = attempt.questions[index];
    if (!question) return null;
    return { id: question.topicId + question.chapterId + question.examId, label: question.topicName };
  });
}

export function topicSplit(attempts: Attempt[]) {
  const topics = topicStats(attempts).filter((topic) => topic.attempted >= 2);
  return {
    strong: topics.filter((topic) => topic.accuracy >= 80),
    weak: topics.filter((topic) => topic.accuracy < 60),
  };
}
