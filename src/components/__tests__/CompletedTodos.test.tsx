import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { CompletedTodos } from "@/components/CompletedTodos";
import { Todo } from "@/types/todo";

const createTodo = (overrides: Partial<Todo> & { id: string; text: string }): Todo => ({
  completed: true,
  createdAt: "2026-02-15T10:00:00.000Z",
  ...overrides,
});

describe("CompletedTodos", () => {
  const defaultProps = {
    onToggle: vi.fn(),
    onDelete: vi.fn(),
    onEdit: vi.fn(),
    onClearAll: vi.fn(),
  };

  it("初期状態では折りたたまれている", () => {
    const todos: Todo[] = [createTodo({ id: "1", text: "メール返信" })];
    render(<CompletedTodos todos={todos} {...defaultProps} />);

    expect(screen.queryByText("メール返信")).not.toBeInTheDocument();
  });

  it("クリックで展開・折りたたみをトグルできる", async () => {
    const todos: Todo[] = [createTodo({ id: "1", text: "メール返信" })];
    const user = userEvent.setup();
    render(<CompletedTodos todos={todos} {...defaultProps} />);

    await user.click(screen.getByText(/完了済み \(/));
    expect(screen.getByText("メール返信")).toBeInTheDocument();

    await user.click(screen.getByText(/完了済み \(/));
    expect(screen.queryByText("メール返信")).not.toBeInTheDocument();
  });

  it("完了件数がヘッダーに表示される", () => {
    const todos: Todo[] = [
      createTodo({ id: "1", text: "メール返信" }),
      createTodo({ id: "2", text: "資料作成" }),
    ];
    render(<CompletedTodos todos={todos} {...defaultProps} />);

    expect(screen.getByText(/完了済み.*2件/)).toBeInTheDocument();
  });

  it("展開時に完了TODOが一覧表示される", async () => {
    const todos: Todo[] = [
      createTodo({ id: "1", text: "メール返信" }),
      createTodo({ id: "2", text: "資料作成" }),
    ];
    const user = userEvent.setup();
    render(<CompletedTodos todos={todos} {...defaultProps} />);

    await user.click(screen.getByText(/完了済み \(/));
    expect(screen.getByText("メール返信")).toBeInTheDocument();
    expect(screen.getByText("資料作成")).toBeInTheDocument();
  });

  it("完了TODOが0件の場合、セクション自体が非表示になる", () => {
    render(<CompletedTodos todos={[]} {...defaultProps} />);

    expect(screen.queryByText(/完了済み/)).not.toBeInTheDocument();
  });

  it("「完了済みを削除」ボタンをクリックするとonClearAllが呼ばれる", async () => {
    const onClearAll = vi.fn();
    const todos: Todo[] = [createTodo({ id: "1", text: "メール返信" })];
    const user = userEvent.setup();
    render(<CompletedTodos todos={todos} {...defaultProps} onClearAll={onClearAll} />);

    await user.click(screen.getByText(/完了済み \(/));
    await user.click(screen.getByRole("button", { name: "完了済みを削除" }));

    expect(onClearAll).toHaveBeenCalled();
  });
});
