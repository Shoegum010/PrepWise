import { queryCatalog, shuffle, toSnapshot } from "@/lib/pyq/repository";
import { resolveScope, scopeTitle } from "@/lib/pyq/syllabus";
import { SECONDS_PER_QUESTION, type Attempt, type Difficulty } from "@/lib/pyq/types";
import { saveAttempt } from "@/lib/store";

export type PaperRequest = {
  examId: string;
  subjectId?: string | null;
  chapterId?: string | null;
  topicId?: string | null;
  count: number;
  yearFrom: number | null;
  yearTo: number | null;
  difficulty: Difficulty | "all";
};

export function createAttempt(request: PaperRequest): Attempt | null {
  const scope = resolveScope(
    request.examId,
    request.subjectId,
    request.chapterId,
    request.topicId,
  );
  if (!scope) return null;
  const matched = queryCatalog({
    examId: request.examId,
    subjectId: request.subjectId,
    chapterId: request.chapterId,
    topicId: request.topicId,
    yearFrom: request.yearFrom,
    yearTo: request.yearTo,
    difficulty: request.difficulty,
  });
  const snapshots = shuffle(matched)
    .map(toSnapshot)
    .filter((item): item is NonNullable<typeof item> => item != null);
  if (snapshots.length === 0) return null;
  const questions = snapshots.slice(0, Math.max(1, request.count));
  const durationSec = questions.length * SECONDS_PER_QUESTION;
  const attempt: Attempt = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    submittedAt: null,
    status: "in-progress",
    endedBy: null,
    examId: scope.exam.id,
    examName: scope.exam.name,
    subjectId: scope.subject?.id ?? null,
    subjectName: scope.subject?.name ?? null,
    chapterId: scope.chapter?.id ?? null,
    chapterName: scope.chapter?.name ?? null,
    topicId: scope.topic?.id ?? null,
    topicName: scope.topic?.name ?? null,
    config: {
      countRequested: request.count,
      yearFrom: request.yearFrom,
      yearTo: request.yearTo,
      difficulty: request.difficulty,
      secondsPerQuestion: SECONDS_PER_QUESTION,
    },
    durationSec,
    remainingSec: durationSec,
    questions,
    answers: questions.map(() => null),
    marked: questions.map(() => false),
  };
  saveAttempt(attempt);
  return attempt;
}

export function attemptScope(attempt: Pick<Attempt, "examName" | "subjectName" | "chapterName" | "topicName">) {
  return [attempt.examName, attempt.subjectName, attempt.chapterName, attempt.topicName].filter(Boolean).join(" · ");
}

export function scopeLine(request: PaperRequest) {
  const scope = resolveScope(request.examId, request.subjectId, request.chapterId, request.topicId);
  return scope ? scopeTitle(scope) : "Unknown syllabus selection";
}
