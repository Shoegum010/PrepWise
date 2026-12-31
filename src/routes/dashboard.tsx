import { createFileRoute, Link } from "@tanstack/react-router";
import { AccuracyChart } from "@/components/charts";
import { Shell } from "@/components/shell";
import { dashboardStats, historyPoints } from "@/lib/analytics";
import { attemptScope } from "@/lib/pyq/attempt";
import { gradeAttempt } from "@/lib/pyq/scoring";
import { formatDuration, formatMarks, formatPercent, formatWhen } from "@/lib/format";
import { setDisplayName, useHydrated, usePrepState } from "@/lib/store";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — PrepWise" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const hydrated = useHydrated();
  const state = usePrepState();
  const stats = dashboardStats(state.attempts);
  const recent = state.attempts.slice(0, 6);
  const resume = state.attempts.find((attempt) => attempt.status === "in-progress");
  const points = historyPoints(state.attempts);

  return (
    <Shell>
      {!hydrated ? (
        <p className="text-sm text-muted">Opening your saved papers…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-6">
            <header>
              <p className="text-sm font-medium text-accent">Student desk</p>
              <h1 className="mt-2 font-display text-4xl text-navy sm:text-5xl">Welcome back, {state.name.trim() || "there"}.</h1>
              <p className="mt-3 max-w-xl text-muted">
                Attempts stay on this device. Accuracy below counts only questions you actually answered.
              </p>
              <label className="mt-5 block max-w-xs text-sm">
                <span className="text-muted">Name on this device</span>
                <input
                  value={state.name}
                  onChange={(event) => setDisplayName(event.target.value)}
                  maxLength={40}
                  className="mt-1 h-11 w-full rounded-lg border border-line bg-card px-3 text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                />
              </label>
            </header>

            <dl className="grid gap-3 sm:grid-cols-3">
              <Stat label="Tests attempted" value={String(stats.tests)} />
              <Stat label="Average accuracy" value={formatPercent(stats.accuracy)} />
              <Stat label="Questions attempted" value={String(stats.attempted)} />
            </dl>

            <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
              <h2 className="font-display text-2xl text-navy">Performance</h2>
              <p className="mt-1 text-sm text-muted">Accuracy on each submitted paper, oldest to newest.</p>
              <div className="mt-4">
                <AccuracyChart data={points} />
              </div>
            </section>

            <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
              <h2 className="font-display text-2xl text-navy">Recent test history</h2>
              {recent.length === 0 ? (
                <p className="mt-4 text-sm text-muted">No papers yet. Choose an examination to draw the first one from the catalog.</p>
              ) : (
                <ul className="mt-4 divide-y divide-line">
                  {recent.map((attempt) => {
                    const grade = attempt.status === "submitted" ? gradeAttempt(attempt) : null;
                    return (
                      <li key={attempt.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <p className="font-medium">{attemptScope(attempt)}</p>
                          <p className="text-sm text-muted">
                            {formatWhen(attempt.submittedAt ?? attempt.createdAt)}
                            {grade ? ` · ${formatMarks(grade.score)} marks · ${formatPercent(grade.accuracy)} · ${formatDuration(grade.timeTakenSec)}` : " · In progress"}
                          </p>
                        </div>
                        {attempt.status === "submitted" ? (
                          <Link to="/results/$attemptId" params={{ attemptId: attempt.id }} className="text-sm font-medium text-accent">
                            Review
                          </Link>
                        ) : (
                          <Link to="/test/$attemptId" params={{ attemptId: attempt.id }} className="text-sm font-medium text-accent">
                            Resume
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <aside className="h-fit rounded-3xl bg-navy p-6 text-on-navy lg:sticky lg:top-24">
            <h2 className="font-display text-2xl">Continue preparation</h2>
            {resume ? (
              <>
                <p className="mt-3 text-sm leading-relaxed text-on-navy/80">{attemptScope(resume)}</p>
                <p className="mt-2 text-sm tabular-nums text-on-navy/80">{formatDuration(resume.remainingSec)} remaining</p>
                <Link
                  to="/test/$attemptId"
                  params={{ attemptId: resume.id }}
                  className="mt-6 inline-flex h-11 items-center rounded-lg bg-on-navy px-4 text-sm font-medium text-navy"
                >
                  Resume paper
                </Link>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm leading-relaxed text-on-navy/80">
                  No paper is open. Pick a syllabus point and generate a set from the catalog.
                </p>
                <Link to="/exams" className="mt-6 inline-flex h-11 items-center rounded-lg bg-on-navy px-4 text-sm font-medium text-navy">
                  Choose an examination
                </Link>
              </>
            )}
            <Link to="/analytics" className="mt-4 inline-flex h-11 items-center text-sm font-medium text-on-navy">
              Open analytics
            </Link>
          </aside>
        </div>
      )}
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-line bg-card p-6 shadow-card">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-display text-4xl tabular-nums text-navy">{value}</p>
    </div>
  );
}
