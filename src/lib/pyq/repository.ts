import { CATALOG } from "@/lib/pyq/catalog";
import { resolveScope } from "@/lib/pyq/syllabus";
import {
  DEMO_PROVENANCE,
  type Difficulty,
  type PyqQuestion,
  type QuestionFilter,
  type QuestionSnapshot,
} from "@/lib/pyq/types";

/**
 * The only read path for questions.
 *
 * Replace the body of `queryCatalog` with a FastAPI call when PostgreSQL is
 * connected. Suggested request:
 *   GET /api/pyq?exam=&subject=&chapter=&topic=&year_from=&year_to=&difficulty=
 * Map each row into `PyqQuestion`. If the response is short, return it as-is.
 * Do not synthesize extra questions to fill a requested paper length.
 */
export function queryCatalog(filter: QuestionFilter): PyqQuestion[] {
  const yearFrom = filter.yearFrom ?? null;
  const yearTo = filter.yearTo ?? null;
  const difficulty: Difficulty | "all" = filter.difficulty ?? "all";
  return CATALOG.filter((question) => {
    if (question.examId !== filter.examId) return false;
    if (filter.subjectId && question.subjectId !== filter.subjectId) return false;
    if (filter.chapterId && question.chapterId !== filter.chapterId) return false;
    if (filter.topicId && question.topicId !== filter.topicId) return false;
    if (yearFrom != null && question.yearTag < yearFrom) return false;
    if (yearTo != null && question.yearTag > yearTo) return false;
    if (difficulty !== "all" && question.difficulty !== difficulty) return false;
    return true;
  });
}

export function catalogSize() {
  return CATALOG.length;
}

export function toSnapshot(question: PyqQuestion): QuestionSnapshot | null {
  const scope = resolveScope(
    question.examId,
    question.subjectId,
    question.chapterId,
    question.topicId,
  );
  if (!scope?.subject || !scope.chapter || !scope.topic) return null;
  const provenance =
    question.origin === "verified"
      ? (question.paperLabel ?? "Verified catalog item")
      : DEMO_PROVENANCE;
  return {
    ...question,
    options: [...question.options] as PyqQuestion["options"],
    examName: scope.exam.name,
    subjectName: scope.subject.name,
    chapterName: scope.chapter.name,
    topicName: scope.topic.name,
    provenance,
  };
}

export function shuffle<T>(items: readonly T[]): T[] {
  const next = items.slice();
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = next[i] as T;
    next[i] = next[j] as T;
    next[j] = swap;
  }
  return next;
}

export function previewQuestion() {
  return CATALOG.find((question) => question.id === "ugc-dbms-norm-01") ?? CATALOG[0];
}
