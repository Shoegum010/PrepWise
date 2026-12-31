export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:px-6">
        <p className="font-display text-lg text-navy">PrepWise</p>
        <p className="max-w-3xl leading-relaxed">
          Papers are assembled only from the question catalog. This preview uses a labeled demonstration
          catalog so the full flow can run without a server. It is kept separate from any future verified
          PYQ feed. The generator never writes a new question to fill a paper.
        </p>
      </div>
    </footer>
  );
}
