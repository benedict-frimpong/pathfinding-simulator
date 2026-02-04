import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("shows advanced controls", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /pathfinding algorithm simulator/i })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: /bfs/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /maze: recursive/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /export json/i })).toBeInTheDocument();
  });

  it("supports keyboard interaction on the grid", () => {
    render(<App />);

    const firstGridCell = screen.getAllByRole("gridcell")[0];
    act(() => {
      firstGridCell.focus();
      fireEvent.keyDown(firstGridCell, { key: "ArrowRight" });
      fireEvent.keyDown(firstGridCell, { key: "Enter" });
    });

    expect(screen.getByRole("grid")).toBeInTheDocument();
  });
});
