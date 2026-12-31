export type TopicNode = { id: string; name: string };
export type ChapterNode = { id: string; name: string; topics: TopicNode[] };
export type SubjectNode = { id: string; name: string; chapters: ChapterNode[] };

export type ExamNode = {
  id: string;
  code: string;
  name: string;
  paper: string;
  blurb: string;
  subjects: SubjectNode[];
};

export const SYLLABUS: ExamNode[] = [
  {
    id: "ugc-net",
    code: "UGC NET",
    name: "UGC NET",
    paper: "Computer Science",
    blurb:
      "Paper II practice organised from the catalog by subject, chapter and topic.",
    subjects: [
      {
        id: "dbms",
        name: "Database Management Systems",
        chapters: [
          {
            id: "design",
            name: "Database Design",
            topics: [
              { id: "er", name: "ER Modeling" },
              { id: "normalization", name: "Normalization" },
            ],
          },
          {
            id: "transactions",
            name: "Transaction Management",
            topics: [{ id: "acid", name: "ACID and Schedules" }],
          },
        ],
      },
      {
        id: "os",
        name: "Operating Systems",
        chapters: [
          {
            id: "process",
            name: "Process Management",
            topics: [{ id: "scheduling", name: "CPU Scheduling" }],
          },
          {
            id: "memory",
            name: "Memory Management",
            topics: [{ id: "paging", name: "Paging" }],
          },
        ],
      },
      {
        id: "networks",
        name: "Computer Networks",
        chapters: [
          {
            id: "models",
            name: "Reference Models",
            topics: [{ id: "osi", name: "OSI and TCP/IP" }],
          },
        ],
      },
    ],
  },
  {
    id: "gate",
    code: "GATE",
    name: "GATE",
    paper: "Computer Science",
    blurb: "Core CS subjects drawn only from items already filed in the catalog.",
    subjects: [
      {
        id: "algorithms",
        name: "Algorithms",
        chapters: [
          {
            id: "sorting",
            name: "Sorting",
            topics: [{ id: "comparison", name: "Comparison Sorts" }],
          },
          {
            id: "graphs",
            name: "Graphs",
            topics: [{ id: "shortest", name: "Shortest Paths" }],
          },
        ],
      },
      {
        id: "toc",
        name: "Theory of Computation",
        chapters: [
          {
            id: "regular",
            name: "Regular Languages",
            topics: [{ id: "automata", name: "Finite Automata" }],
          },
        ],
      },
      {
        id: "coa",
        name: "Computer Organization",
        chapters: [
          {
            id: "pipeline",
            name: "Pipelining",
            topics: [{ id: "hazards", name: "Hazards" }],
          },
        ],
      },
      {
        id: "databases",
        name: "Databases",
        chapters: [
          {
            id: "relational",
            name: "Relational Model",
            topics: [{ id: "algebra", name: "Relational Algebra" }],
          },
        ],
      },
    ],
  },
  {
    id: "cds",
    code: "CDS",
    name: "CDS",
    paper: "Combined Defence Services",
    blurb: "English, General Knowledge and Elementary Mathematics from the catalog.",
    subjects: [
      {
        id: "english",
        name: "English",
        chapters: [
          {
            id: "vocabulary",
            name: "Vocabulary",
            topics: [{ id: "synonyms", name: "Synonyms" }],
          },
        ],
      },
      {
        id: "gk",
        name: "General Knowledge",
        chapters: [
          {
            id: "polity",
            name: "Indian Polity",
            topics: [{ id: "constitution", name: "Constitution" }],
          },
          {
            id: "history",
            name: "Modern History",
            topics: [{ id: "movement", name: "National Movement" }],
          },
        ],
      },
      {
        id: "mathematics",
        name: "Elementary Mathematics",
        chapters: [
          {
            id: "arithmetic",
            name: "Arithmetic",
            topics: [{ id: "percentages", name: "Percentages and Interest" }],
          },
        ],
      },
    ],
  },
];

export function getExam(examId: string) {
  return SYLLABUS.find((exam) => exam.id === examId) ?? null;
}

export function countSubjects() {
  return SYLLABUS.reduce((n, exam) => n + exam.subjects.length, 0);
}

export type ResolvedScope = {
  exam: ExamNode;
  subject: SubjectNode | null;
  chapter: ChapterNode | null;
  topic: TopicNode | null;
};

export function resolveScope(
  examId: string,
  subjectId?: string | null,
  chapterId?: string | null,
  topicId?: string | null,
): ResolvedScope | null {
  const exam = getExam(examId);
  if (!exam) return null;
  const subject = subjectId ? (exam.subjects.find((s) => s.id === subjectId) ?? null) : null;
  if (subjectId && !subject) return null;
  const chapter = subject && chapterId ? (subject.chapters.find((c) => c.id === chapterId) ?? null) : null;
  if (chapterId && !chapter) return null;
  const topic = chapter && topicId ? (chapter.topics.find((t) => t.id === topicId) ?? null) : null;
  if (topicId && !topic) return null;
  return { exam, subject, chapter, topic };
}

export function scopeTitle(scope: ResolvedScope) {
  return [scope.exam.name, scope.subject?.name, scope.chapter?.name, scope.topic?.name]
    .filter(Boolean)
    .join(" · ");
}
