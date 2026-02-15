"use client";

import { useState, useRef, useEffect } from "react";
import { Todo } from "@/types/todo";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}

export const TodoItem = ({ todo, onToggle, onDelete, onEdit }: TodoItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditText(todo.text);
  };

  const handleConfirm = () => {
    const trimmed = editText.trim();
    if (trimmed === "") {
      setIsEditing(false);
      setEditText(todo.text);
      return;
    }
    onEdit(todo.id, trimmed);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditText(todo.text);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleConfirm();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  return (
    <li className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => onToggle(todo.id)}
        className="h-4 w-4 shrink-0 rounded border-gray-300 text-blue-500 focus:ring-blue-500"
      />
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onBlur={handleConfirm}
          onKeyDown={handleKeyDown}
          className="min-w-0 flex-1 rounded border border-blue-300 px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      ) : (
        <span
          className={`min-w-0 flex-1 cursor-pointer truncate text-sm ${
            todo.completed ? "line-through text-gray-400" : "text-gray-800"
          }`}
          onDoubleClick={handleDoubleClick}
        >
          {todo.text}
        </span>
      )}
      <button
        type="button"
        onClick={() => onDelete(todo.id)}
        className="shrink-0 rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-500"
      >
        削除
      </button>
    </li>
  );
};
