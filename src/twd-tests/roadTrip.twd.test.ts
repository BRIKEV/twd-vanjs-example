import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach, afterEach } from "twd-js/runner";
import tripTodos from "./mocks/tripTodos.json";

const [pack, fill, lake] = tripTodos;

describe("Road trip", () => {
  beforeEach(async () => {
    twd.clearRequestMockRules();
    await twd.mockRequest("getTodoList", {
      method: "GET",
      url: "/api/todos",
      response: tripTodos,
      status: 200,
    });
  });

  afterEach(() => {
    twd.clearRequestMockRules();
  });

  it("should drive the van to the last stop as todos are completed", async () => {
    await twd.mockRequest("completeFill", {
      method: "PATCH",
      url: "/api/todos/2",
      response: { ...fill, done: true },
      status: 200,
    });
    await twd.mockRequest("completeLake", {
      method: "PATCH",
      url: "/api/todos/3",
      response: { ...lake, done: true },
      status: 200,
    });
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");

    const trip = await screenDom.findByRole("progressbar", { name: "Stops visited" });
    await screenDom.findByText("1 of 3 stops visited");
    await screenDom.findByRole("img", { name: "Fill the tank: next on the road" });

    await userEvent.click(await screenDom.findByRole("checkbox", { name: "Complete Fill the tank" }));
    const rule = await twd.waitForRequest("completeFill");
    expect(rule.request).to.deep.equal({ done: true });
    await screenDom.findByRole("img", { name: "Fill the tank: visited" });
    await screenDom.findByText("2 of 3 stops visited");
    twd.should(trip, "have.attr", "aria-valuenow", "67");
    expect(screenDom.queryByRole("status")).to.equal(null);

    await userEvent.click(await screenDom.findByRole("checkbox", { name: "Complete Reach the lake" }));
    await twd.waitForRequest("completeLake");
    const arrival = await screenDom.findByRole("status");
    twd.should(arrival, "contain.text", "You made it!");
    twd.should(trip, "have.attr", "aria-valuenow", "100");
  });

  it("should drive back when a todo is reopened", async () => {
    await twd.mockRequest("reopenPack", {
      method: "PATCH",
      url: "/api/todos/1",
      response: { ...pack, done: false },
      status: 200,
    });
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");
    await screenDom.findByRole("img", { name: "Pack the van: visited" });

    const checkbox = await screenDom.findByRole("checkbox", { name: "Complete Pack the van" });
    await userEvent.click(checkbox);
    const rule = await twd.waitForRequest("reopenPack");
    expect(rule.request).to.deep.equal({ done: false });

    await screenDom.findByRole("img", { name: "Pack the van: next on the road" });
    await screenDom.findByText("0 of 3 stops visited");
    twd.should(checkbox, "have.attr", "aria-checked", "false");
  });

  it("should stay at the same stop and explain when the update fails", async () => {
    await twd.mockRequest("completeFill", {
      method: "PATCH",
      url: "/api/todos/2",
      response: null,
      status: 500,
    });
    await twd.visit("/todos");
    await twd.waitForRequest("getTodoList");

    const checkbox = await screenDom.findByRole("checkbox", { name: "Complete Fill the tank" });
    await userEvent.click(checkbox);
    await twd.waitForRequest("completeFill");

    const alert = await screenDom.findByRole("alert");
    twd.should(alert, "have.text", 'Could not update "Fill the tank". Try again.');
    twd.should(checkbox, "have.attr", "aria-checked", "false");
    await screenDom.findByText("1 of 3 stops visited");
  });
});
