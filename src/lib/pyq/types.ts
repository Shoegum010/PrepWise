export type Difficulty = "easy" | "medium" | "hard";

/**
 * A catalog question. The UI may render an item only if it came from this
 * shape via `queryCatalog`. `origin` separates the bundled demonstration
 * bank from a future verified PYQ feed — never invent a third source.
 */
export type PyqQuestion = {
  id: string;
  examId: string;
  subjectId: string;
  chapterId: string;
  topicId: string;
  yearTag: number;
  difficulty: Difficulty;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  origin: "demo-catalog" | "verified";
  /** Set only when origin is verified, e.g. "UGC NET June 2019, Paper II". */
  paperLabel?: string;
};

export type QuestionSnapshot = PyqQuestion & {
  examName: string;
  subjectName: string;
  chapterName: string;
  topicName: string;
  provenance: string;
};

export type AttemptConfig = {
  countRequested: number;
  yearFrom: number | null;
  yearTo: number | null;
  difficulty: Difficulty | "all";
  secondsPerQuestion: number;
};

export type Attempt = {
  id: string;
  createdAt: string;
  submittedAt: string | null;
  status: "in-progress" | "submitted";
  endedBy: "student" | "timer" | null;
  examId: string;
  examName: string;
  subjectId: string | null;
  subjectName: string | null;
  chapterId: string | null;
  chapterName: string | null;
  topicId: string | null;
  topicName: string | null;
  config: AttemptConfig;
  durationSec: number;
  remainingSec: number;
  questions: QuestionSnapshot[];
  answers: (number | null)[];
  marked: boolean[];
};

export type QuestionFilter = {
  examId: string;
  subjectId?: string | null;
  chapterId?: string | null;
  topicId?: string | null;
  yearFrom?: number | null;
  yearTo?: number | null;
  difficulty?: Difficulty | "all";
};

export const SECONDS_PER_QUESTION = 90;

export const DEMO_PROVENANCE =
  "Demonstration catalog. Not an official examination extract.";
