import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CorporateTimeline } from "../../src/components/corporate-timeline";
import { getStoryView } from "../../src/lib/story-view";

describe("corporate timeline presentation", () => {
  it("renders ordered events, named board changes and accessible scroll controls", () => {
    const story = getStoryView();
    const html = renderToStaticMarkup(createElement(CorporateTimeline, { events: story.timeline }));
    expect(html).toContain("Scrollable filing timeline");
    expect(html).toContain("Scroll timeline left");
    expect(html).toContain("Scroll timeline right");
    expect(html).toContain("Arvind Rao");
    expect(html).toContain("Farah Khan");
    expect(html).toContain("Director departure filed");
    expect(html).toContain("Director appointment filed");
    expect(html.indexOf("Arvind Rao", html.indexOf("Director departure filed") - 150))
      .toBeLessThan(html.indexOf("Farah Khan"));
    const view = (category: string) => html.split(`data-category="${category}"`)[1].split("data-category=")[0];
    expect((view("all").match(/class="corporate-event"/g) ?? [])).toHaveLength(story.timeline.length);
    expect(view("governance")).toContain("Director departure filed");
    expect(view("governance")).toContain("Director appointment filed");
    expect(view("governance")).not.toContain("Accounts filed");
    expect(view("accounts")).toContain("Annual return filed");
    expect(view("accounts")).not.toContain("Director departure filed");
    expect(view("capital")).toContain("Share allotment filed");
    expect(view("capital")).toContain("Loan repayment filed");
    expect(view("capital")).not.toContain("Accounts filed");
    expect(html).toContain("Inspect filing S1130");
    expect(html).toContain("Inspect filing S1131");
  });

  it("handles an empty timeline", () => {
    const html = renderToStaticMarkup(createElement(CorporateTimeline, { events: [] }));
    expect(html).toContain("No timeline events available");
    expect(html).not.toContain('class="corporate-event"');
  });
});
