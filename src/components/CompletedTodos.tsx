"use client";

import { useState } from "react";
import { Todo } from "@/types/todo";
import { TodoItem } from "@/components/TodoItem";

interface CompletedTodosProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onClearAll: () => void;
}

export const CompletedTodos = ({
  todos,
  onToggle,
  onDelete,
  onEdit,
  onClearAll,
}: CompletedTodosProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const completedTodos = todos.filter((todo) => todo.completed);

  if (completedTodos.length === 0) {
    return null;
  }

  return (
    <section className="mt-6">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full rounded-lg px-4 py-2 text-left text-sm font-medium text-gray-600 hover:bg-gray-100"
      >
        {isOpen ? "▼" : "▶"} 完了済み ({completedTodos.length}件)
      </button>
      {isOpen && (
        <>
          <ul className="mt-2 flex flex-col gap-2">
            {completedTodos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                onEdit={onEdit}
              />
            ))}
          </ul>
          <div className="mt-3 text-right">
            <button
              type="button"
              onClick={onClearAll}
              className="rounded-lg px-3 py-1.5 text-xs text-red-500 hover:bg-red-50"
            >
              完了済みを削除
            </button>
          </div>
        </>
      )}
    </section>
  );
};
