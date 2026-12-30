import { FinancialSection, Overview, QualitySection, SourcesSection, StoryError, TimelineSection } from "@/components/story-sections";
import { SourceProvider } from "@/components/source-provider";
import { StoryNavigation } from "@/components/story-navigation";
import { getStoryView } from "@/lib/story-view";

export default function Home() {
  const story = getStoryView();
  if (!story.validRoot) return <StoryError />;
  return <SourceProvider sources={story.sources}>
    <a className="skip-link" href="#main-content">Skip to company story</a>
    <header className="site-header">
      <div className="header-inner">
        <a href="#overview" className="brand" aria-label="FileSure company story home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M8 22V10h16M8 15h12M13 22v-7" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M18 22v-3h6" stroke="#a9d7bb" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>FileSure<span className="brand-period">.</span></span>
        </a>
        <span className="header-divider" aria-hidden="true" />
        <span className="header-product">Company intelligence</span>
        <StoryNavigation />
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
