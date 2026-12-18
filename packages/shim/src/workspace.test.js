import { describe, it, expect } from "vitest";
import { isValidWorkspaceName, workspaceStatePath } from "./workspace.js";

describe("isValidWorkspaceName", () => {
  it("accepts normal workspace names", () => {
    expect(isValidWorkspaceName("Cooking")).toBe(true);
    expect(isValidWorkspaceName("My Workspace_1.2-3")).toBe(true);
  });

  it("rejects empty, over-long, and path-bearing names", () => {
    expect(isValidWorkspaceName("")).toBe(false);
    expect(isValidWorkspaceName("x".repeat(65))).toBe(false);
    expect(isValidWorkspaceName("../etc")).toBe(false);
    expect(isValidWorkspaceName("a\\b")).toBe(false);
  });
});

describe("workspaceStatePath", () => {
  it("gives the desktop and the mobile layout each a file of the workspace's own", () => {
    expect(workspaceStatePath(".obsidian/workspace.json", "pane")).toBe(
      ".obsidian/workspace.pane.json",
    );
    expect(workspaceStatePath(".obsidian/workspace-mobile.json", "pane")).toBe(
      ".obsidian/workspace-mobile.pane.json",
    );
  });

  it("leaves every other file where it is", () => {
    expect(workspaceStatePath(".obsidian/workspaces.json", "pane")).toBe(null);
    expect(workspaceStatePath("notes/workspace.json", "pane")).toBe(null);
  });
});
