import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AccuracyChart, SubjectChart } from "@/components/charts";
import { Shell } from "@/components/shell";
import { buttonStyles } from "@/components/ui/button";
import { chapterStats, historyPoints, subjectStats, submittedAttempts, topicSplit } from "@/lib/analytics";
import { attemptScope } from "@/lib/pyq/attempt";
import { gradeAttempt } from "@/lib/pyq/scoring";
import { formatMarks, formatPercent, formatWhen } from "@/lib/format";
import { clearAttempts, useHydrated, usePrepState } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [{ title: "Analytics — PrepWise" }] }),
  component: AnalyticsPage,
});

function AnalyticsPage() {
  const hydrated = useHydrated();
  const { attempts } = usePrepState();
  const [confirmClear, setConfirmClear] = useState(false);
  const subjects = subjectStats(attempts);
  const chapters = chapterStats(attempts);
  const { strong, weak } = topicSplit(attempts);
  const history = submittedAttempts(attempts).slice().reverse();
  const points = historyPoints(attempts);

  return (
    <Shell>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-accent">Performance</p>
        <h1 className="mt-2 font-display text-4xl text-navy sm:text-5xl">Analytics</h1>
        <p className="mt-3 leading-relaxed text-muted">
          Figures come only from papers you submitted on this device. A topic is called strong at 80% or above,
          and weak below 60%, once you have answered it at least twice.
        </p>
      </header>

      {!hydrated ? (
        <p className="mt-8 text-sm text-muted">Reading saved attempts…</p>
      ) : (
        <div className="mt-8 space-y-6">
          <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <h2 className="font-display text-2xl text-navy">Historical progress</h2>
            <div className="mt-4">
              <AccuracyChart data={points} />
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <h2 className="font-display text-2xl text-navy">Subject-wise performance</h2>
            <div className="mt-4">
              <SubjectChart
                data={subjects.map((subject) => ({
                  label: subject.label.length > 22 ? `${subject.label.slice(0, 20)}…` : subject.label,
                  accuracy: Math.round(subject.accuracy),
                }))}
              />
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <h2 className="font-display text-2xl text-navy">Chapter-wise accuracy</h2>
            {chapters.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Answer a few questions to see chapters.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span>{chapter.label}</span>
                      <span className="tabular-nums text-muted">
                        {formatPercent(chapter.accuracy)} · {chapter.correct}/{chapter.attempted}
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-lg bg-paper">
                      <div className="h-2 rounded-lg bg-navy" style={{ width: `${Math.max(0, Math.min(100, chapter.accuracy))}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <TopicList title="Strong topics" items={strong} empty="None yet. Strength shows after two solid answers on a topic." />
            <TopicList title="Weak topics" items={weak} empty="None under 60% with at least two answers." />
          </div>

          <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <h2 className="font-display text-2xl text-navy">Previous mock tests</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Submitted papers will be listed here.</p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {history.map((attempt) => {
                  const grade = gradeAttempt(attempt);
                  return (
                    <li key={attempt.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium">{attemptScope(attempt)}</p>
                        <p className="text-sm text-muted">
                          {formatWhen(attempt.submittedAt ?? attempt.createdAt)} · {formatMarks(grade.score)} marks · {formatPercent(grade.accuracy)}
                        </p>
                      </div>
                      <Link to="/results/$attemptId" params={{ attemptId: attempt.id }} className="text-sm font-medium text-accent">
                        Open result
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            <div className="mt-4">
              {confirmClear ? (
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={buttonStyles({ variant: "danger", size: "sm" })} onClick={() => clearAttempts()}>
                    Confirm clear
                  </button>
                  <button type="button" className={buttonStyles({ variant: "line", size: "sm" })} onClick={() => setConfirmClear(false)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" className={buttonStyles({ variant: "line", size: "sm" })} onClick={() => setConfirmClear(true)} disabled={attempts.length === 0}>
                  Clear saved attempts
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </Shell>
  );
}

function TopicList({
  title,
  items,
  empty,
}: {
  title: string;
  items: { id: string; label: string; accuracy: number; attempted: number }[];
  empty: string;
}) {
  return (
    <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
      <h2 className="font-display text-2xl text-navy">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm leading-relaxed text-muted">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-3 text-sm">
              <span>{item.label}</span>
              <span className={cn("tabular-nums", title.startsWith("Weak") ? "text-danger" : "text-success")}>
                {formatPercent(item.accuracy)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
