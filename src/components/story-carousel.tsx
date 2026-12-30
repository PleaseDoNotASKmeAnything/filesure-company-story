import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { ReactNode } from "react";

export function StoryCarousel({ slides }: { slides: { title: string; content: ReactNode }[] }) {
  return <div className="brief-carousel">
    <fieldset className="brief-picker">
      <legend className="sr-only">Choose a story highlight</legend>
      {slides.map((slide, index) => <input className="brief-radio" key={slide.title} type="radio"
        name="story-highlight" id={`brief-slide-${index}`} aria-label={slide.title} defaultChecked={index === 0} />)}
      <div className="brief-slides">{slides.map((slide, index) => <article key={slide.title}
        className="brief-slide" data-slide={index}>
        <h3>{slide.title}</h3>{slide.content}
      </article>)}</div>
      <div className="brief-controls">
        <div className="brief-dots">{slides.map((slide, index) => <label key={slide.title}
          htmlFor={`brief-slide-${index}`} title={slide.title}><span className="sr-only">{slide.title}</span></label>)}</div>
        <div className="brief-control-actions">
          <label className="brief-pause" title="Pause or resume automatic rotation">
            <input id="brief-pause" type="checkbox" aria-label="Pause automatic rotation" />
            <Pause className="brief-pause-icon" size={16} aria-hidden="true" />
            <Play className="brief-play-icon" size={16} aria-hidden="true" />
          </label>
          {slides.map((slide, index) => <div key={slide.title} className="brief-arrow-pair" data-slide={index}>
            <label className="brief-arrow" htmlFor={`brief-slide-${(index + slides.length - 1) % slides.length}`}
              title="Previous highlight" role="button" tabIndex={0} aria-label="Previous highlight"><ChevronLeft size={19} /></label>
            <label className="brief-arrow" htmlFor={`brief-slide-${(index + 1) % slides.length}`}
              title="Next highlight" role="button" tabIndex={0} aria-label="Next highlight"><ChevronRight size={19} /></label>
          </div>)}
        </div>
      </div>
    </fieldset>
  </div>;
}
