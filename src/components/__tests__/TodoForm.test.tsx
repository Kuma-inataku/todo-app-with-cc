import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { TodoForm } from "@/components/TodoForm";

describe("TodoForm", () => {
  it("テキスト入力後に追加ボタンをクリックするとonAddが呼ばれる", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole("textbox"), "牛乳を買う");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(onAdd).toHaveBeenCalledWith("牛乳を買う");
  });

  it("テキスト入力後にEnterキーを押すとonAddが呼ばれる", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole("textbox"), "牛乳を買う{Enter}");

    expect(onAdd).toHaveBeenCalledWith("牛乳を買う");
  });

  it("送信後に入力欄がクリアされる", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<TodoForm onAdd={onAdd} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "牛乳を買う");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(input).toHaveValue("");
  });

  it("前後の空白がトリムされた値でonAddが呼ばれる", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole("textbox"), "  牛乳を買う  ");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(onAdd).toHaveBeenCalledWith("牛乳を買う");
  });

  it("空文字の場合、onAddが呼ばれない", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<TodoForm onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("空白のみの場合、onAddが呼ばれない", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<TodoForm onAdd={onAdd} />);

    await user.type(screen.getByRole("textbox"), "   ");
    await user.click(screen.getByRole("button", { name: "追加" }));

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("入力が空の場合、追加ボタンが非活性になる", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(<TodoForm onAdd={onAdd} />);

    expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();

    await user.type(screen.getByRole("textbox"), "牛乳を買う");
    expect(screen.getByRole("button", { name: "追加" })).toBeEnabled();
  });
});
