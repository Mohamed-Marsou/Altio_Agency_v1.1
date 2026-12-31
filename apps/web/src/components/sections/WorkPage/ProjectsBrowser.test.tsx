import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { dictionaries } from "@/content";
import { getProjects } from "@/lib/content";
import ProjectsBrowser from "./ProjectsBrowser";

vi.mock("next/navigation", () => ({ useParams: () => ({ locale: "en" }) }));

const content = dictionaries.en.workPage;
const projects = getProjects("en");
const real = content.real.items;
const demos = projects.filter((p) => !real.some((item) => item.slug === p.slug));

describe("Work page", () => {
  beforeEach(() => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });

  const draw = () => render(<ProjectsBrowser projects={projects} content={content} nextHref="https://wa.me/1" />);

  it("switches between the real client projects", async () => {
    const user = userEvent.setup();
    draw();
    expect(screen.getByRole("heading", { name: real[0]!.title })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: real[1]!.name }));
    expect(screen.getByRole("heading", { name: real[1]!.title })).toBeInTheDocument();
  });

  it("does not repeat the real client among the demos, and filters only the demos", async () => {
    const user = userEvent.setup();
    draw();
    for (const project of demos) expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    // Its name is on the real card only: once, not again in the demo grid.
    const realName = projects.find((p) => p.slug === real[0]!.slug)!.title;
    expect(screen.queryAllByRole("heading", { name: realName }).length).toBeLessThanOrEqual(1);
    expect(document.querySelector(`[data-project="${real[0]!.slug}"]`)).toBeNull();

    await user.click(screen.getByRole("button", { name: content.filters.stores }));
    for (const project of demos) {
      const heading = screen.queryByRole("heading", { name: project.title });
      if (project.category === "stores") expect(heading).toBeInTheDocument();
      else expect(heading).not.toBeInTheDocument();
    }
    // The real client card is not affected by the filter.
    expect(screen.getByRole("heading", { name: real[0]!.title })).toBeInTheDocument();
  });
});
