import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { TestRunner } from "@/components/test-runner";
import { buttonStyles } from "@/components/ui/button";
import { useHydrated, usePrepState } from "@/lib/store";

export const Route = createFileRoute("/test/$attemptId")({
  head: () => ({ meta: [{ title: "Mock test — PrepWise" }] }),
  component: TestPage,
});

function TestPage() {
  const { attemptId } = Route.useParams();
  const hydrated = useHydrated();
  const { attempts } = usePrepState();
  const attempt = attempts.find((item) => item.id === attemptId);

  return (
    <Shell variant="exam">
      {!hydrated ? (
        <p className="text-sm text-muted">Opening the paper…</p>
      ) : !attempt ? (
        <div className="max-w-lg">
          <h1 className="font-display text-4xl text-navy">This paper is not on this device</h1>
          <p className="mt-3 text-muted">Saved attempts live in this browser. Generate a new paper from the catalog.</p>
          <Link to="/exams" className={cnButton()}>
            Choose an examination
          </Link>
        </div>
      ) : attempt.status === "submitted" ? (
        <Navigate to="/results/$attemptId" params={{ attemptId }} replace />
      ) : (
        <TestRunner key={attempt.id} attempt={attempt} />
      )}
    </Shell>
  );
}

function cnButton() {
  return `${buttonStyles()} mt-6`;
}
