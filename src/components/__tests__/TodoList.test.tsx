import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { TodoList } from "@/components/TodoList";
import { Todo } from "@/types/todo";

const createTodo = (overrides: Partial<Todo> & { id: string; text: string }): Todo => ({
  completed: false,
  createdAt: "2026-02-15T10:00:00.000Z",
  ...overrides,
});

describe("TodoList", () => {
  const defaultProps = {
    onToggle: vi.fn(),
    onDelete: vi.fn(),
    onEdit: vi.fn(),
  };

  it("未完了TODOが一覧表示される", () => {
    const todos: Todo[] = [
      createTodo({ id: "1", text: "牛乳を買う" }),
      createTodo({ id: "2", text: "レポートを書く" }),
    ];
    render(<TodoList todos={todos} {...defaultProps} />);

    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
    expect(screen.getByText("レポートを書く")).toBeInTheDocument();
  });

  it("完了TODOは表示されない", () => {
    const todos: Todo[] = [
      createTodo({ id: "1", text: "牛乳を買う", completed: false }),
      createTodo({ id: "2", text: "レポートを書く", completed: true }),
    ];
    render(<TodoList todos={todos} {...defaultProps} />);

    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
    expect(screen.queryByText("レポートを書く")).not.toBeInTheDocument();
  });

  it("TODOが0件の場合、空状態メッセージが表示される", () => {
    render(<TodoList todos={[]} {...defaultProps} />);
    expect(screen.getByText("TODOはありません")).toBeInTheDocument();
  });

  it("作成順（古い順）で表示される", () => {
    const todos: Todo[] = [
      createTodo({ id: "1", text: "最初のTODO", createdAt: "2026-02-15T10:00:00.000Z" }),
      createTodo({ id: "2", text: "次のTODO", createdAt: "2026-02-15T11:00:00.000Z" }),
    ];
    render(<TodoList todos={todos} {...defaultProps} />);

    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("最初のTODO");
    expect(items[1]).toHaveTextContent("次のTODO");
  });
});
