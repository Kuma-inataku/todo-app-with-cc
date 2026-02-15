import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { TodoItem } from "@/components/TodoItem";
import { Todo } from "@/types/todo";

const createTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: "1",
  text: "牛乳を買う",
  completed: false,
  createdAt: "2026-02-15T10:00:00.000Z",
  ...overrides,
});

describe("TodoItem", () => {
  const defaultProps = {
    onToggle: vi.fn(),
    onDelete: vi.fn(),
    onEdit: vi.fn(),
  };

  it("TODOのテキストが表示される", () => {
    render(<TodoItem todo={createTodo()} {...defaultProps} />);
    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
  });

  it("未完了TODOはチェックボックスが未チェック", () => {
    render(<TodoItem todo={createTodo({ completed: false })} {...defaultProps} />);
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("完了TODOはチェックボックスがチェック済みで取り消し線が付く", () => {
    render(<TodoItem todo={createTodo({ completed: true })} {...defaultProps} />);
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(screen.getByText("牛乳を買う")).toHaveClass("line-through");
  });

  it("チェックボックスをクリックするとonToggleが呼ばれる", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();
    render(<TodoItem todo={createTodo()} {...defaultProps} onToggle={onToggle} />);

    await user.click(screen.getByRole("checkbox"));
    expect(onToggle).toHaveBeenCalledWith("1");
  });

  it("削除ボタンをクリックするとonDeleteが呼ばれる", async () => {
    const onDelete = vi.fn();
    const user = userEvent.setup();
    render(<TodoItem todo={createTodo()} {...defaultProps} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: "削除" }));
    expect(onDelete).toHaveBeenCalledWith("1");
  });

  it("ダブルクリックで編集モードに切り替わる", async () => {
    const user = userEvent.setup();
    render(<TodoItem todo={createTodo()} {...defaultProps} />);

    await user.dblClick(screen.getByText("牛乳を買う"));
    expect(screen.getByDisplayValue("牛乳を買う")).toBeInTheDocument();
  });

  it("編集中にEnterキーで変更が確定しonEditが呼ばれる", async () => {
    const onEdit = vi.fn();
    const user = userEvent.setup();
    render(<TodoItem todo={createTodo()} {...defaultProps} onEdit={onEdit} />);

    await user.dblClick(screen.getByText("牛乳を買う"));
    const input = screen.getByDisplayValue("牛乳を買う");
    await user.clear(input);
    await user.type(input, "パンを買う{Enter}");

    expect(onEdit).toHaveBeenCalledWith("1", "パンを買う");
  });

  it("編集中にblurで変更が確定しonEditが呼ばれる", async () => {
    const onEdit = vi.fn();
    const user = userEvent.setup();
    render(<TodoItem todo={createTodo()} {...defaultProps} onEdit={onEdit} />);

    await user.dblClick(screen.getByText("牛乳を買う"));
    const input = screen.getByDisplayValue("牛乳を買う");
    await user.clear(input);
    await user.type(input, "パンを買う");
    await user.tab();

    expect(onEdit).toHaveBeenCalledWith("1", "パンを買う");
  });

  it("編集中にEscapeキーで変更が破棄され元のテキストに戻る", async () => {
    const onEdit = vi.fn();
    const user = userEvent.setup();
    render(<TodoItem todo={createTodo()} {...defaultProps} onEdit={onEdit} />);

    await user.dblClick(screen.getByText("牛乳を買う"));
    const input = screen.getByDisplayValue("牛乳を買う");
    await user.clear(input);
    await user.type(input, "パンを買う");
    await user.keyboard("{Escape}");

    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
  });

  it("空文字に編集して確定すると変更が破棄される", async () => {
    const onEdit = vi.fn();
    const user = userEvent.setup();
    render(<TodoItem todo={createTodo()} {...defaultProps} onEdit={onEdit} />);

    await user.dblClick(screen.getByText("牛乳を買う"));
    const input = screen.getByDisplayValue("牛乳を買う");
    await user.clear(input);
    await user.keyboard("{Enter}");

    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
  });
});
