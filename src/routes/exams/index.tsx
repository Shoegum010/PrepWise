import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { queryCatalog } from "@/lib/pyq/repository";
import { SYLLABUS } from "@/lib/pyq/syllabus";

export const Route = createFileRoute("/exams/")({
  head: () => ({ meta: [{ title: "Examinations — PrepWise" }] }),
  component: ExamsPage,
});

function ExamsPage() {
  return (
    <Shell>
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-accent">Step 1</p>
        <h1 className="mt-2 font-display text-4xl text-navy sm:text-5xl">Choose an examination</h1>
        <p className="mt-4 leading-relaxed text-muted">
          Each examination has a fixed syllabus. You will narrow it to a subject, chapter and topic before a
          paper can be drawn.
        </p>
      </header>
      <ul className="mt-10 grid gap-4">
        {SYLLABUS.map((exam, index) => {
          const questions = queryCatalog({ examId: exam.id }).length;
          return (
            <li key={exam.id}>
              <Link
                to="/exams/$examId"
                params={{ examId: exam.id }}
                className="flex flex-col gap-4 rounded-3xl border border-line bg-card p-6 shadow-card sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm text-muted">0{index + 1}</p>
                  <h2 className="mt-1 font-display text-3xl text-navy">{exam.name}</h2>
                  <p className="mt-1 text-sm text-muted">{exam.paper}</p>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{exam.blurb}</p>
                </div>
                <dl className="grid grid-cols-2 gap-4 text-sm sm:text-right">
                  <div>
                    <dt className="text-muted">Subjects</dt>
                    <dd className="font-display text-2xl tabular-nums text-navy">{exam.subjects.length}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">Catalog items</dt>
                    <dd className="font-display text-2xl tabular-nums text-navy">{questions}</dd>
                  </div>
                </dl>
              </Link>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}
