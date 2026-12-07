import { PageShell } from "@/components/portfolio/page-shell";
import { TextLink } from "@/components/portfolio/text-link";

export default function NotFound() {
  return (
    <PageShell>
      <div className="reveal pt-24">
        <p className="font-mono text-xs text-faint">404</p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight">Nothing here.</h1>
        <p className="mt-3 text-muted-foreground">
          That page doesn&apos;t exist. Head back <TextLink href="/">home</TextLink>.
        </p>
      </div>
    </PageShell>
  );
}
