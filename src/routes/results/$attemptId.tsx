import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { buttonStyles } from "@/components/ui/button";
import { formatDuration, formatMarks, formatPercent } from "@/lib/format";
import { attemptScope } from "@/lib/pyq/attempt";
import { gradeAttempt, gradeQuestion, markingFor } from "@/lib/pyq/scoring";
import { useHydrated, usePrepState } from "@/lib/store";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/results/$attemptId")({
  head: () => ({ meta: [{ title: "Results — PrepWise" }] }),
  component: ResultsPage,
});

const LETTERS = ["A", "B", "C", "D"];

function ResultsPage() {
  const { attemptId } = Route.useParams();
  const hydrated = useHydrated();
  const { attempts } = usePrepState();
  const attempt = attempts.find((item) => item.id === attemptId);

  if (!hydrated) {
    return (
      <Shell>
        <p className="text-sm text-muted">Opening the result…</p>
      </Shell>
    );
  }
  if (!attempt) {
    return (
      <Shell>
        <h1 className="font-display text-4xl text-navy">No result saved here</h1>
        <p className="mt-3 text-muted">This browser does not have that attempt.</p>
        <Link to="/dashboard" className={cn(buttonStyles(), "mt-6")}>
          Back to dashboard
        </Link>
      </Shell>
    );
  }
  if (attempt.status !== "submitted") {
    return <Navigate to="/test/$attemptId" params={{ attemptId }} replace />;
  }

  const grade = gradeAttempt(attempt);
  const scheme = markingFor(attempt.examId);
  const tiles = [
    { label: "Total marks", value: formatMarks(grade.score) },
    { label: "Correct", value: String(grade.correct) },
    { label: "Incorrect", value: String(grade.incorrect) },
    { label: "Unattempted", value: String(grade.unattempted) },
  ];

  return (
    <Shell>
      <header className="max-w-3xl">
        <p className="text-sm font-medium text-accent">Result</p>
        <h1 className="mt-2 font-display text-4xl text-navy sm:text-5xl">{attemptScope(attempt)}</h1>
        <p className="mt-3 text-muted">
          {scheme.summary} Maximum {formatMarks(grade.maxScore)}. Time taken {formatDuration(grade.timeTakenSec)}.
          {attempt.endedBy === "timer" ? " Submitted when the timer reached zero." : ""}
        </p>
      </header>

      <dl className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <dt className="text-sm text-muted">{tile.label}</dt>
            <dd className="mt-2 font-display text-4xl tabular-nums text-navy">{tile.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl border border-line bg-card p-6 shadow-card">
          <p className="text-sm text-muted">Accuracy</p>
          <p className="mt-2 font-display text-4xl tabular-nums text-navy">{formatPercent(grade.accuracy)}</p>
          <p className="mt-1 text-sm text-muted">Correct responses among questions you answered.</p>
        </div>
        <div className="rounded-3xl border border-line bg-card p-6 shadow-card">
          <p className="text-sm text-muted">Time taken</p>
          <p className="mt-2 font-display text-4xl tabular-nums text-navy">{formatDuration(grade.timeTakenSec)}</p>
          <p className="mt-1 text-sm text-muted">Out of {formatDuration(attempt.durationSec)} allotted.</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-3xl text-navy">Question-wise solutions</h2>
        <ol className="mt-4 space-y-4">
          {attempt.questions.map((question, index) => {
            const answer = attempt.answers[index] ?? null;
            const result = gradeQuestion(question, answer, scheme);
            return (
              <li key={question.id} className="rounded-3xl border border-line bg-card p-6 shadow-card">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl text-navy">Question {index + 1}</h3>
                  <p className={cn("text-sm font-medium", result.status === "correct" && "text-success", result.status === "incorrect" && "text-danger", result.status === "unattempted" && "text-muted")}>
                    {result.status === "correct" ? "Correct" : result.status === "incorrect" ? "Incorrect" : "Unattempted"}
                  </p>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {question.topicName} · Year tag {question.yearTag} · {question.provenance}
                </p>
                <p className="mt-4 leading-relaxed">{question.prompt}</p>
                <ul className="mt-4 grid gap-2">
                  {question.options.map((option, optionIndex) => {
                    const chosen = answer === optionIndex;
                    const correct = question.correctIndex === optionIndex;
                    return (
                      <li
                        key={option}
                        className={cn(
                          "flex gap-3 rounded-lg border px-3 py-3 text-sm leading-relaxed",
                          correct && "border-success bg-success-soft",
                          chosen && !correct && "border-danger bg-danger-soft",
                          !chosen && !correct && "border-line",
                        )}
                      >
                        <span className="font-medium text-navy">{LETTERS[optionIndex]}</span>
                        <span>
                          {option}
                          {correct ? " · Correct answer" : ""}
                          {chosen && !correct ? " · Your answer" : ""}
                          {chosen && correct ? " · Your answer" : ""}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-muted">{question.explanation}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/analytics" className={buttonStyles()}>
          View analytics
        </Link>
        <Link to="/exams/$examId" params={{ examId: attempt.examId }} className={buttonStyles({ variant: "line" })}>
          Practice again
        </Link>
      </div>
    </Shell>
  );
}
