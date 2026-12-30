import { FinancialSection, Overview, QualitySection, SourcesSection, StoryError, TimelineSection } from "@/components/story-sections";
import { SourceProvider } from "@/components/source-provider";
import { StoryNavigation } from "@/components/story-navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import Image from "next/image";
import { getStoryView } from "@/lib/story-view";

export default function Home() {
  const story = getStoryView();
  if (!story.validRoot) return <StoryError />;
  return <SourceProvider sources={story.sources}>
    <a className="skip-link" href="#main-content">Skip to company story</a>
    <header className="site-header">
      <div className="header-inner">
        <a href="#overview" className="brand" aria-label="FileSure company story home">
          <Image src="/brand/filesure-logo.png" alt="" width={1985} height={293} priority unoptimized />
        </a>
        <span className="header-divider" aria-hidden="true" />
        <span className="header-product">Company intelligence</span>
        <StoryNavigation />
        <ThemeToggle />
      </div>
    </header>
    <main id="main-content" className="page-shell">
      <Overview story={story} />
      <FinancialSection story={story} />
      <TimelineSection story={story} />
      <QualitySection story={story} />
      <SourcesSection story={story} />
    </main>
    <footer className="site-footer"><div><strong>FileSure</strong><span>Company intelligence · Filing-based analysis</span></div></footer>
  </SourceProvider>;
}
