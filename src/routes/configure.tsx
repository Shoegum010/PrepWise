import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { buttonStyles } from "@/components/ui/button";
import { createAttempt } from "@/lib/pyq/attempt";
import { queryCatalog } from "@/lib/pyq/repository";
import { markingFor } from "@/lib/pyq/scoring";
import { resolveScope, scopeTitle } from "@/lib/pyq/syllabus";
import { SECONDS_PER_QUESTION, type Difficulty } from "@/lib/pyq/types";
import { cn } from "@/lib/cn";

type YearBand = "all" | "early" | "recent";

export const Route = createFileRoute("/configure")({
  validateSearch: (search: Record<string, unknown>) => ({
    exam: typeof search.exam === "string" ? search.exam : "",
    subject: typeof search.subject === "string" ? search.subject : "",
    chapter: typeof search.chapter === "string" ? search.chapter : "",
    topic: typeof search.topic === "string" ? search.topic : "",
  }),
  head: () => ({ meta: [{ title: "Configure paper — PrepWise" }] }),
  component: ConfigurePage,
});

const COUNTS = [5, 10, 15, 20];
const DIFFICULTIES: Array<Difficulty | "all"> = ["all", "easy", "medium", "hard"];

function ConfigurePage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const scope = resolveScope(search.exam, search.subject, search.chapter, search.topic);
  const [count, setCount] = useState(5);
  const [year, setYear] = useState<YearBand>("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [note, setNote] = useState<string | null>(null);

  if (!scope) {
    return (
      <Shell>
        <h1 className="font-display text-4xl text-navy">Choose a syllabus point first</h1>
        <p className="mt-3 max-w-xl text-muted">A paper needs an examination from the predefined list.</p>
        <Link to="/exams" className={cn(buttonStyles(), "mt-6")}>
          Browse examinations
        </Link>
      </Shell>
    );
  }

  const yearFrom = year === "early" ? 2016 : year === "recent" ? 2020 : null;
  const yearTo = year === "early" ? 2019 : year === "recent" ? 2024 : null;
  const filter = {
    examId: scope.exam.id,
    subjectId: scope.subject?.id,
    chapterId: scope.chapter?.id,
    topicId: scope.topic?.id,
    yearFrom,
    yearTo,
    difficulty,
  };
  const available = queryCatalog(filter).length;
  const paperSize = Math.min(count, available);
  const scheme = markingFor(scope.exam.id);

  function generate() {
    if (paperSize < 1) {
      setNote("No catalog items match these filters. Widen the year or difficulty. PrepWise will not write a question to fill the gap.");
      return;
    }
    const attempt = createAttempt({
      examId: scope!.exam.id,
      subjectId: scope!.subject?.id,
      chapterId: scope!.chapter?.id,
      topicId: scope!.topic?.id,
      count: paperSize,
      yearFrom,
      yearTo,
      difficulty,
    });
    if (!attempt) {
      setNote("The catalog returned nothing for this selection.");
      return;
    }
    void navigate({ to: "/test/$attemptId", params: { attemptId: attempt.id } });
  }

  return (
    <Shell>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-accent">Mock test configuration</p>
        <h1 className="mt-2 font-display text-4xl text-navy sm:text-5xl">Build the paper</h1>
        <p className="mt-3 leading-relaxed text-muted">{scopeTitle(scope)}</p>
      </header>

      <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="space-y-4">
          <fieldset className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <legend className="font-display text-2xl text-navy">Number of questions</legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {COUNTS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={count === value}
                  onClick={() => setCount(value)}
                  className={cn(chip(count === value), "min-w-14")}
                >
                  {value}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted">
              {available} catalog items match. The paper will contain {paperSize || 0}
              {count > available && available > 0 ? `, not the ${count} you asked for` : ""}.
            </p>
          </fieldset>

          <fieldset className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <legend className="font-display text-2xl text-navy">Examination year range</legend>
            <p className="mt-1 text-sm text-muted">Year tags are catalog metadata. Demonstration items are not official papers.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <YearButton current={year} value="all" onSelect={setYear} label="All years" />
              <YearButton current={year} value="early" onSelect={setYear} label="2016–2019" />
              <YearButton current={year} value="recent" onSelect={setYear} label="2020–2024" />
            </div>
          </fieldset>

          <fieldset className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <legend className="font-display text-2xl text-navy">Difficulty</legend>
            <p className="mt-1 text-sm text-muted">Used only where the catalog recorded a difficulty tag.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {DIFFICULTIES.map((value) => {
                const total = queryCatalog({ ...filter, difficulty: value }).length;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={difficulty === value}
                    onClick={() => setDifficulty(value)}
                    className={chip(difficulty === value)}
                  >
                    {value === "all" ? "All" : value[0]?.toUpperCase() + value.slice(1)} · {total}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <aside className="h-fit rounded-3xl border border-line bg-card p-6 shadow-card lg:sticky lg:top-24">
          <h2 className="font-display text-2xl text-navy">This paper</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <Row label="Questions" value={String(paperSize)} />
            <Row label="Time" value={paperSize ? `${paperSize} × ${SECONDS_PER_QUESTION}s` : "—"} />
            <Row label="Source" value="Catalog only" />
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted">{scheme.summary}</p>
          {note ? <p className="mt-3 text-sm text-danger">{note}</p> : null}
          <button type="button" className={cn(buttonStyles(), "mt-6 w-full")} onClick={generate} disabled={paperSize < 1}>
            Generate mock test
          </button>
          <Link to="/exams/$examId" params={{ examId: scope.exam.id }} className="mt-3 block text-center text-sm font-medium text-accent">
            Change syllabus
          </Link>
        </aside>
      </div>
    </Shell>
  );
}

function chip(active: boolean) {
  return cn(
    "h-11 rounded-lg border px-3 text-sm font-medium",
    active ? "border-navy bg-navy text-on-navy" : "border-line bg-card text-ink hover:border-navy",
  );
}

function YearButton({
  current,
  value,
  label,
  onSelect,
}: {
  current: YearBand;
  value: YearBand;
  label: string;
  onSelect: (value: YearBand) => void;
}) {
  return (
    <button type="button" aria-pressed={current === value} className={chip(current === value)} onClick={() => onSelect(value)}>
      {label}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  );
}
