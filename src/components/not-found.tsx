import { Link } from "@tanstack/react-router";
import { Shell } from "@/components/shell";
import { buttonStyles } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-lg py-16">
        <p className="text-sm font-medium text-accent">Missing page</p>
        <h1 className="mt-2 font-display text-4xl text-navy">That page is not on the syllabus.</h1>
        <p className="mt-4 text-muted">The address does not match an examination or a PrepWise screen.</p>
        <Link to="/exams" className={cnSafe()}>
          Choose an examination
        </Link>
      </div>
    </Shell>
  );
}

function cnSafe() {
  return `${buttonStyles()} mt-8`;
}
