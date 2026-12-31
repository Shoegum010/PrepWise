import { useState, type ReactNode } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { buttonStyles } from "@/components/ui/button";
import { queryCatalog } from "@/lib/pyq/repository";
import { getExam } from "@/lib/pyq/syllabus";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/exams/$examId")({
  loader: ({ params }) => {
    const exam = getExam(params.examId);
    if (!exam) throw notFound();
    return { exam };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.exam.name} syllabus — PrepWise` : "Syllabus — PrepWise" }],
  }),
  component: SyllabusPage,
});

function scrollNext(id: string) {
  if (typeof window === "undefined" || window.innerWidth >= 1024) return;
  const node = document.getElementById(id);
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  node?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

function SyllabusPage() {
  const { exam } = Route.useLoaderData();
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [chapterId, setChapterId] = useState<string | null>(null);
  const [topicId, setTopicId] = useState<string | null>(null);
  const subject = exam.subjects.find((item) => item.id === subjectId) ?? null;
  const chapter = subject?.chapters.find((item) => item.id === chapterId) ?? null;
  const topic = chapter?.topics.find((item) => item.id === topicId) ?? null;

  return (
    <Shell>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-accent">
          <Link to="/exams" className="hover:underline">
            Examinations
          </Link>
          {" · "}
          {exam.code}
        </p>
        <h1 className="mt-2 font-display text-4xl text-navy sm:text-5xl">{exam.name}</h1>
        <p className="mt-3 leading-relaxed text-muted">
          {exam.paper}. Select a subject, then a chapter, then a topic. Counts are items currently in the catalog.
        </p>
      </header>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <Column title="Subject" id="subjects">
          {exam.subjects.map((item) => (
            <Choice
              key={item.id}
              active={item.id === subjectId}
              label={item.name}
              meta={`${queryCatalog({ examId: exam.id, subjectId: item.id }).length} items`}
              onClick={() => {
                setSubjectId(item.id);
                setChapterId(null);
                setTopicId(null);
                scrollNext("chapters");
              }}
            />
          ))}
        </Column>
        <Column title="Chapter" id="chapters">
          {subject ? (
            subject.chapters.map((item) => (
              <Choice
                key={item.id}
                active={item.id === chapterId}
                label={item.name}
                meta={`${queryCatalog({ examId: exam.id, subjectId: subject.id, chapterId: item.id }).length} items`}
                onClick={() => {
                  setChapterId(item.id);
                  setTopicId(null);
                  scrollNext("topics");
                }}
              />
            ))
          ) : (
            <Empty>Choose a subject to see its chapters.</Empty>
          )}
        </Column>
        <Column title="Topic" id="topics">
          {chapter ? (
            chapter.topics.map((item) => (
              <Choice
                key={item.id}
                active={item.id === topicId}
                label={item.name}
                meta={`${queryCatalog({ examId: exam.id, subjectId: subject?.id, chapterId: chapter.id, topicId: item.id }).length} items`}
                onClick={() => setTopicId(item.id)}
              />
            ))
          ) : (
            <Empty>Choose a chapter to see its topics.</Empty>
          )}
        </Column>
      </div>

      <section className="mt-6 rounded-3xl border border-line bg-card p-6 shadow-card">
        <h2 className="font-display text-2xl text-navy">Selected path</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {[exam.name, subject?.name, chapter?.name, topic?.name].filter(Boolean).join(" → ")}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {subject ? (
            <Link to="/configure" search={{ exam: exam.id, subject: subject.id, chapter: "", topic: "" }} className={buttonStyles({ variant: "line", size: "sm" })}>
              Whole subject
            </Link>
          ) : (
            <span className={cn(buttonStyles({ variant: "line", size: "sm" }), "opacity-45")}>Whole subject</span>
          )}
          {chapter && subject ? (
            <Link
              to="/configure"
              search={{ exam: exam.id, subject: subject.id, chapter: chapter.id, topic: "" }}
              className={buttonStyles({ variant: "line", size: "sm" })}
            >
              Whole chapter
            </Link>
          ) : (
            <span className={cn(buttonStyles({ variant: "line", size: "sm" }), "opacity-45")}>Whole chapter</span>
          )}
          {topic && chapter && subject ? (
            <Link
              to="/configure"
              search={{ exam: exam.id, subject: subject.id, chapter: chapter.id, topic: topic.id }}
              className={buttonStyles({ size: "sm" })}
            >
              Configure this topic
            </Link>
          ) : (
            <span className={cn(buttonStyles({ size: "sm" }), "opacity-45")}>Configure this topic</span>
          )}
        </div>
      </section>
    </Shell>
  );
}

function Column({ title, id, children }: { title: string; id: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-3xl border border-line bg-card p-4 shadow-card">
      <h2 className="px-2 font-display text-2xl text-navy">{title}</h2>
      <div className="mt-3 grid gap-2">{children}</div>
    </section>
  );
}

function Choice({
  label,
  meta,
  active,
  onClick,
}: {
  label: string;
  meta: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex min-h-11 flex-col items-start rounded-lg border px-3 py-3 text-left",
        active ? "border-navy bg-navy text-on-navy" : "border-line bg-card hover:border-navy",
      )}
    >
      <span className="font-medium">{label}</span>
      <span className={cn("text-sm", active ? "text-on-navy/80" : "text-muted")}>{meta}</span>
    </button>
  );
}

function Empty({ children }: { children: string }) {
  return <p className="px-2 py-6 text-sm text-muted">{children}</p>;
}
