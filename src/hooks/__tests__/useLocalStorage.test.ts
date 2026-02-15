import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { useLocalStorage } from "@/hooks/useLocalStorage";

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

describe("useLocalStorage", () => {
  let mockStorage: ReturnType<typeof createLocalStorageMock>;

  beforeEach(() => {
    mockStorage = createLocalStorageMock();
    Object.defineProperty(window, "localStorage", {
      value: mockStorage,
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("LocalStorageが空の場合、initialValueを返す", () => {
    const { result } = renderHook(() => useLocalStorage("key", "initial"));
    expect(result.current[0]).toBe("initial");
  });

  it("LocalStorageに値がある場合、その値を返す", () => {
    mockStorage.getItem.mockReturnValue(JSON.stringify("stored"));
    const { result } = renderHook(() => useLocalStorage("key", "initial"));
    expect(result.current[0]).toBe("stored");
  });

  it("LocalStorageに不正なJSONがある場合、initialValueにフォールバックする", () => {
    mockStorage.getItem.mockReturnValue("invalid-json{{{");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderHook(() => useLocalStorage("key", "initial"));
    expect(result.current[0]).toBe("initial");
    expect(consoleError).toHaveBeenCalled();
  });

  it("setValueで値を更新すると、stateとLocalStorageが両方更新される", () => {
    const { result } = renderHook(() => useLocalStorage("key", "initial"));

    act(() => {
      result.current[1]("updated");
    });

    expect(result.current[0]).toBe("updated");
    expect(mockStorage.setItem).toHaveBeenCalledWith("key", JSON.stringify("updated"));
  });

  it("関数型アップデータ(prev => newValue)で更新できる", () => {
    const { result } = renderHook(() => useLocalStorage("count", 0));

    act(() => {
      result.current[1]((prev) => prev + 1);
    });

    expect(result.current[0]).toBe(1);
    expect(mockStorage.setItem).toHaveBeenCalledWith("count", JSON.stringify(1));
  });

  it("LocalStorageが無効な環境でもエラーにならない", () => {
    mockStorage.getItem.mockImplementation(() => {
      throw new Error("localStorage is disabled");
    });
    vi.spyOn(console, "error").mockImplementation(() => {});

    const { result } = renderHook(() => useLocalStorage("key", "initial"));
    expect(result.current[0]).toBe("initial");
  });

  it("QuotaExceededError発生時、既存のstateを維持する", () => {
    const { result } = renderHook(() => useLocalStorage("key", "initial"));

    mockStorage.setItem.mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    vi.spyOn(console, "error").mockImplementation(() => {});

    act(() => {
      result.current[1]("new-value");
    });

    expect(result.current[0]).toBe("new-value");
  });
});
