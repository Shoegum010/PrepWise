import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { buttonStyles } from "@/components/ui/button";
import { formatDuration } from "@/lib/format";
import { attemptScope } from "@/lib/pyq/attempt";
import type { Attempt } from "@/lib/pyq/types";
import { patchAttempt, submitStoredAttempt } from "@/lib/store";
import { cn } from "@/lib/cn";

const LETTERS = ["A", "B", "C", "D"];

export function TestRunner({ attempt }: { attempt: Attempt }) {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(attempt.answers);
  const [marked, setMarked] = useState(attempt.marked);
  const [remaining, setRemaining] = useState(attempt.remainingSec);
  const [confirming, setConfirming] = useState(false);
  const answersRef = useRef(answers);
  const markedRef = useRef(marked);
  const remainingRef = useRef(remaining);
  const submitted = useRef(false);
  answersRef.current = answers;
  markedRef.current = marked;
  remainingRef.current = remaining;

  const question = attempt.questions[index];
  const answeredCount = answers.filter((answer) => answer != null).length;
  const markedCount = marked.filter(Boolean).length;

  function persist() {
    if (submitted.current) return;
    patchAttempt(attempt.id, {
      answers: answersRef.current,
      marked: markedRef.current,
      remainingSec: remainingRef.current,
    });
  }

  function finish(endedBy: "student" | "timer") {
    if (submitted.current) return;
    submitted.current = true;
    submitStoredAttempt(attempt.id, {
      answers: answersRef.current,
      marked: markedRef.current,
      remainingSec: endedBy === "timer" ? 0 : remainingRef.current,
      endedBy,
    });
    void navigate({ to: "/results/$attemptId", params: { attemptId: attempt.id } });
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemaining((value) => Math.max(0, value - 1));
    }, 1000);
    const save = window.setInterval(persist, 5000);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(save);
      persist();
    };
    // Persist on leave; refs keep the latest answers without restarting the clock.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt.id]);

  useEffect(() => {
    if (remaining === 0) finish("timer");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining]);

  if (!question) {
    return <p className="text-muted">This paper has no catalog items.</p>;
  }

  function choose(option: number) {
    setAnswers((current) => {
      const next = current.slice();
      next[index] = option;
      answersRef.current = next;
      persist();
      return next;
    });
  }

  function clearResponse() {
    setAnswers((current) => {
      const next = current.slice();
      next[index] = null;
      answersRef.current = next;
      persist();
      return next;
    });
  }

  function toggleMark() {
    setMarked((current) => {
      const next = current.slice();
      next[index] = !next[index];
      markedRef.current = next;
      persist();
      return next;
    });
  }

  const lowTime = remaining < 60;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="rounded-3xl border border-line bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm text-muted">{attemptScope(attempt)}</p>
            <h1 className="mt-1 font-display text-3xl text-navy">
              Question {index + 1}
              <span className="text-muted"> / {attempt.questions.length}</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <p className={cn("tabular-nums text-lg font-medium", lowTime ? "text-danger" : "text-navy")} aria-live="polite">
              {formatDuration(remaining)}
            </p>
            <button type="button" className={buttonStyles()} onClick={() => setConfirming(true)}>
              Submit test
            </button>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted">
          {question.provenance} · Year tag {question.yearTag}
          {question.difficulty ? ` · ${question.difficulty}` : ""}
        </p>
        <p className="mt-6 text-lg leading-relaxed">{question.prompt}</p>
        <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Options">
          {question.options.map((option, optionIndex) => {
            const selected = answers[index] === optionIndex;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => choose(optionIndex)}
                className={cn(
                  "flex min-h-11 items-start gap-3 rounded-lg border px-3 py-3 text-left transition-colors duration-150",
                  selected ? "border-navy bg-accent-soft" : "border-line bg-card hover:border-navy",
                )}
              >
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-sm font-medium", selected ? "bg-navy text-on-navy" : "bg-paper text-navy")}>
                  {LETTERS[optionIndex]}
                </span>
                <span className="pt-0.5 leading-relaxed">{option}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className={buttonStyles({ variant: "line", size: "sm" })} onClick={clearResponse} disabled={answers[index] == null}>
            Clear response
          </button>
          <button
            type="button"
            aria-pressed={marked[index]}
            className={cn(buttonStyles({ variant: "line", size: "sm" }), marked[index] && "border-warning bg-warning-soft")}
            onClick={toggleMark}
          >
            {marked[index] ? "Marked for review" : "Mark for review"}
          </button>
          <span className="flex-1" />
          <button type="button" className={buttonStyles({ variant: "line", size: "sm" })} onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
            Previous
          </button>
          <button
            type="button"
            className={buttonStyles({ variant: "line", size: "sm" })}
            onClick={() => setIndex((value) => Math.min(attempt.questions.length - 1, value + 1))}
            disabled={index === attempt.questions.length - 1}
          >
            Next
          </button>
        </div>
        {confirming ? (
          <div className="mt-6 rounded-2xl border border-line bg-paper p-4">
            <h2 className="font-display text-2xl text-navy">Submit this paper?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {answeredCount} of {attempt.questions.length} answered. {markedCount} marked for review. Unattempted
              questions score nothing. You can still return and change responses.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" className={buttonStyles({ variant: "line", size: "sm" })} onClick={() => setConfirming(false)}>
                Return to paper
              </button>
              <button type="button" className={buttonStyles({ size: "sm" })} onClick={() => finish("student")}>
                Submit test
              </button>
            </div>
          </div>
        ) : null}
        <p className="mt-6 text-sm text-muted">
          Progress is saved on this device. <Link to="/dashboard" className="font-medium text-accent">Save and exit</Link>
        </p>
      </section>
      <aside className="rounded-3xl border border-line bg-card p-6 shadow-card lg:sticky lg:top-24 lg:self-start">
        <h2 className="font-display text-2xl text-navy">Questions</h2>
        <p className="mt-1 text-sm text-muted">
          {answeredCount} answered · {markedCount} marked
        </p>
        <div className="mt-4 grid grid-cols-5 gap-2">
          {attempt.questions.map((item, itemIndex) => {
            const isCurrent = itemIndex === index;
            const isAnswered = answers[itemIndex] != null;
            const isMarked = marked[itemIndex];
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(itemIndex)}
                aria-current={isCurrent ? "true" : undefined}
                className={cn(
                  "grid size-11 place-items-center rounded-lg border text-sm font-medium tabular-nums",
                  isCurrent && "border-navy bg-navy text-on-navy",
                  !isCurrent && isAnswered && !isMarked && "border-accent bg-accent-soft text-navy",
                  !isCurrent && isMarked && "border-warning bg-warning-soft text-ink",
                  !isCurrent && !isAnswered && !isMarked && "border-line bg-card text-muted",
                )}
              >
                {itemIndex + 1}
              </button>
            );
          })}
        </div>
        <ul className="mt-4 space-y-1 text-xs text-muted">
          <li>Navy is the question you are on.</li>
          <li>Blue is answered. Amber is marked for review.</li>
        </ul>
      </aside>
    </div>
  );
}
