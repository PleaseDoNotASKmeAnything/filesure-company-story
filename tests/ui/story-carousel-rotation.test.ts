import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { storyCarouselInit } from "../../src/lib/story-carousel-init";

function createCarousel(reducedMotion = false) {
  let selected = 0;
  const radios = Array.from({ length: 3 }, (_, index) => ({
    get checked() { return selected === index; },
    set checked(value: boolean) { if (value) selected = index; },
  }));
  const pause = { checked: false };
  const rootEvents: Record<string, () => void> = {};
  const documentEvents: Record<string, () => void> = {};
  const timers = new Map<number, () => void>();
  let nextTimer = 0;
  const root = {
    isConnected: true,
    querySelectorAll: () => radios,
    querySelector: () => pause,
    addEventListener: (name: string, handler: () => void) => { rootEvents[name] = handler; },
  };
  const document = {
    readyState: "complete",
    hidden: false,
    querySelector: (selector: string) => selector === ".brief-carousel" ? root : null,
    addEventListener: (name: string, handler: () => void) => { documentEvents[name] = handler; },
  };
  const window = {
    matchMedia: () => ({ matches: reducedMotion }),
    setTimeout: (handler: () => void, delay: number) => {
      expect(delay).toBe(2500);
      timers.set(++nextTimer, handler);
      return nextTimer;
    },
    clearTimeout: (id: number) => { timers.delete(id); },
  };
  runInNewContext(storyCarouselInit, { window, document });
  function tick() {
    const entry = timers.entries().next().value;
    if (!entry) throw new Error("No rotation scheduled");
    timers.delete(entry[0]);
    entry[1]();
  }
  return { radios, pause, rootEvents, document, documentEvents, timers, tick, selected: () => selected };
}

describe("story carousel rotation", () => {
  it("cycles through every highlight and wraps back to the first", () => {
    const carousel = createCarousel();
    for (const expected of [1, 2, 0, 1]) {
      carousel.tick();
      expect(carousel.selected()).toBe(expected);
    }
  });

  it("restarts after manual selection and supports pausing and resuming", () => {
    const carousel = createCarousel();
    carousel.radios[2].checked = true;
    carousel.rootEvents.change();
    carousel.tick();
    expect(carousel.selected()).toBe(0);
    carousel.pause.checked = true;
    carousel.rootEvents.change();
    expect(carousel.timers.size).toBe(0);
    carousel.pause.checked = false;
    carousel.rootEvents.change();
    carousel.tick();
    expect(carousel.selected()).toBe(1);
  });

  it("respects reduced motion and resumes when the tab becomes visible", () => {
    const carousel = createCarousel(true);
    expect(carousel.pause.checked).toBe(true);
    expect(carousel.timers.size).toBe(0);
    carousel.pause.checked = false;
    carousel.rootEvents.change();
    carousel.document.hidden = true;
    carousel.documentEvents.visibilitychange();
    expect(carousel.timers.size).toBe(0);
    carousel.document.hidden = false;
    carousel.documentEvents.visibilitychange();
    carousel.tick();
    expect(carousel.selected()).toBe(1);
  });
});
