import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { TodoApp } from "@/components/TodoApp";

const createLocalStorageMock = () => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    key: vi.fn((index: number) => Object.keys(store)[index] ?? null),
    get length() {
      return Object.keys(store).length;
    },
  };
};

describe("TodoApp", () => {
  let mockStorage: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    mockStorage = createLocalStorageMock();
    Object.defineProperty(window, "localStorage", {
      value: mockStorage,
      writable: true,
      configurable: true,
    });
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn().mockReturnValue("test-uuid-1"),
    });
  });

  const addTodo = async (user: ReturnType<typeof userEvent.setup>, text: string) => {
    await user.type(screen.getByRole("textbox"), text);
    await user.click(screen.getByRole("button", { name: "追加" }));
  };

  it("TODOを追加すると一覧に表示される", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");
    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
  });

  it("複数のTODOを追加すると全て表示される", async () => {
    let callCount = 0;
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn(() => `uuid-${++callCount}`),
    });
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");
    await addTodo(user, "レポートを書く");

    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
    expect(screen.getByText("レポートを書く")).toBeInTheDocument();
  });

  it("TODOを完了にすると未完了一覧から消え、完了済みセクションに表示される", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");
    await user.click(screen.getByRole("checkbox"));

    expect(screen.queryByText("TODOはありません")).toBeInTheDocument();
    await user.click(screen.getByText(/完了済み \(/));
    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
  });

  it("完了TODOを未完了に戻すと未完了一覧に戻る", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByText(/完了済み \(/));
    await user.click(screen.getByRole("checkbox"));

    expect(screen.queryByText(/完了済み/)).not.toBeInTheDocument();
    expect(screen.getByText("牛乳を買う")).toBeInTheDocument();
  });

  it("TODOを削除すると一覧から消える", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");
    await user.click(screen.getByRole("button", { name: "削除" }));

    expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
  });

  it("完了済みTODOを一括削除できる", async () => {
    let callCount = 0;
    vi.stubGlobal("crypto", {
      randomUUID: vi.fn(() => `uuid-${++callCount}`),
    });
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");
    await addTodo(user, "レポートを書く");

    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);

    await user.click(screen.getByText(/完了済み \(/));
    await user.click(screen.getByRole("button", { name: "完了済みを削除" }));

    expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
    expect(screen.getByText("レポートを書く")).toBeInTheDocument();
  });

  it("TODOのテキストを編集すると変更が反映される", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");
    await user.dblClick(screen.getByText("牛乳を買う"));

    const input = screen.getByDisplayValue("牛乳を買う");
    await user.clear(input);
    await user.type(input, "パンを買う{Enter}");

    expect(screen.getByText("パンを買う")).toBeInTheDocument();
    expect(screen.queryByText("牛乳を買う")).not.toBeInTheDocument();
  });

  it("追加したTODOがLocalStorageに保存される", async () => {
    const user = userEvent.setup();
    render(<TodoApp />);

    await addTodo(user, "牛乳を買う");

    expect(mockStorage.setItem).toHaveBeenCalledWith(
      "todos",
      expect.stringContaining("牛乳を買う")
    );
  });

  it("LocalStorageのデータが初期表示時に復元される", () => {
    const savedTodos = [
      {
        id: "saved-1",
        text: "保存されたTODO",
        completed: false,
        createdAt: "2026-02-15T10:00:00.000Z",
      },
    ];
    mockStorage.getItem.mockReturnValue(JSON.stringify(savedTodos));

    render(<TodoApp />);

    expect(screen.getByText("保存されたTODO")).toBeInTheDocument();
  });
});
