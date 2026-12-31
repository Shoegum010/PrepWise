import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { buttonStyles } from "@/components/ui/button";
import { catalogSize, previewQuestion } from "@/lib/pyq/repository";
import { countSubjects, SYLLABUS } from "@/lib/pyq/syllabus";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: "PrepWise — Prepare smarter with PYQs" }],
  }),
  component: Home,
});

const STEPS = [
  {
    n: "01",
    title: "Choose the examination",
    body: "UGC NET Computer Science, GATE Computer Science, or CDS.",
  },
  {
    n: "02",
    title: "Walk the syllabus",
    body: "Narrow from subject to chapter to topic. Nothing outside that tree is offered.",
  },
  {
    n: "03",
    title: "Draw a paper from the catalog",
    body: "Set the length, year range and difficulty. If the catalog is short, the paper is short.",
  },
];

function Home() {
  const preview = previewQuestion();
  const stats = [
    { value: String(SYLLABUS.length), label: "Examinations" },
    { value: String(countSubjects()), label: "Subjects" },
    { value: String(catalogSize()), label: "Catalog items" },
  ];

  return (
    <Shell>
      <section className="enter grid items-start gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16">
        <div>
          <p className="text-sm font-medium text-accent">Previous-year question practice</p>
          <h1 className="mt-3 max-w-xl font-display text-5xl leading-tight text-navy sm:text-6xl">
            Prepare Smarter. Practice with Real PYQs.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
            PrepWise is a mock-test desk for competitive exams. You pick an examination and a point in its
            syllabus. The paper is filled only with questions already stored in the catalog — never written on
            the spot.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/exams" className={buttonStyles()}>
              Get started
            </Link>
            <Link to="/dashboard" className={buttonStyles({ variant: "line" })}>
              Open dashboard
            </Link>
          </div>
        </div>
        {preview ? (
          <article className="rounded-3xl border border-line bg-card p-6 shadow-card">
            <p className="text-sm font-medium text-navy">Catalog preview · UGC NET · Normalization</p>
            <p className="mt-4 text-lg leading-relaxed">{preview.prompt}</p>
            <ol className="mt-5 space-y-2">
              {preview.options.map((option, index) => (
                <li key={option} className="flex gap-3 rounded-lg border border-line px-3 py-3 text-sm leading-relaxed">
                  <span className="font-medium text-navy">{String.fromCharCode(65 + index)}</span>
                  <span>{option}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">
              Demonstration catalog · year tag {preview.yearTag}. The answer stays hidden until you sit a paper.
            </p>
          </article>
        ) : null}
      </section>

      <dl className="mt-12 grid border-y border-line sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="border-b border-line px-1 py-6 last:border-b-0 sm:border-b-0 sm:border-r sm:px-6 sm:last:border-r-0 sm:first:pl-0">
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className="mt-1 font-display text-4xl tabular-nums text-navy">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-16">
        <h2 className="font-display text-3xl text-navy">How a paper is built</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.n} className="rounded-3xl border border-line bg-card p-6 shadow-card">
              <p className="font-display text-2xl text-accent">{step.n}</p>
              <h3 className="mt-3 font-display text-2xl text-navy">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl text-navy">Examinations</h2>
          <Link to="/exams" className="text-sm font-medium text-accent">
            Browse all
          </Link>
        </div>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {SYLLABUS.map((exam) => (
            <li key={exam.id}>
              <Link to="/exams/$examId" params={{ examId: exam.id }} className="flex flex-col gap-2 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-navy">
                    {exam.code}
                    <span className="text-muted"> · {exam.paper}</span>
                  </p>
                  <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">{exam.blurb}</p>
                </div>
                <p className="text-sm font-medium text-accent">{exam.subjects.length} subjects</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 rounded-3xl border border-line bg-navy p-6 text-on-navy sm:p-8">
        <h2 className="font-display text-3xl">The catalog is the whole paper.</h2>
        <p className="mt-3 max-w-2xl leading-relaxed text-on-navy/80">
          This preview’s {catalogSize()} items are demonstration questions, stored apart from dashboard
          statistics. They are not official extracts. When a verified bank is connected, the same screens read
          that feed and still refuse to invent a question the feed does not contain.
        </p>
        <Link to="/exams" className={cnLine()}>
          Choose an examination
        </Link>
      </section>
    </Shell>
  );
}

function cnLine() {
  return "mt-6 inline-flex h-11 items-center rounded-lg bg-on-navy px-4 text-sm font-medium text-navy";
}
