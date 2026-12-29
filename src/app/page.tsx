import { FileText, Layers3 } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 sm:px-8">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Layers3 size={21} aria-hidden="true" />
          </span>
          <div>
            <div className="text-lg font-semibold tracking-tight">FileSure</div>
            <div className="text-xs text-muted-foreground">Company research</div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Company workspace
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Company Story
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          Explore company history and financial filings in a clear, traceable view.
        </p>
        <Card className="mt-9 max-w-2xl">
          <CardHeader className="flex-row items-center gap-3 pb-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
              <FileText size={20} aria-hidden="true" />
            </span>
            <h2 className="text-lg font-semibold">Filing workspace</h2>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted-foreground">
              The application foundation is ready for the company overview,
              financial analysis and filing timeline.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
