import { Todo } from "@/types/todo";
import { TodoItem } from "@/components/TodoItem";

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
}

export const TodoList = ({ todos, onToggle, onDelete, onEdit }: TodoListProps) => {
  const incompleteTodos = todos.filter((todo) => !todo.completed);

  if (incompleteTodos.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-gray-400">
        TODOはありません
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {incompleteTodos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </ul>
  );
};
