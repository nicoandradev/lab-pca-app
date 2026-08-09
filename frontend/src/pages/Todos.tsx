import { useEffect, useState, type FormEvent } from 'react';
import { api, type Todo } from '../lib/api';

interface Props {
  email: string;
  onLogout: () => void;
}

export function Todos({ email, onLogout }: Props) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .listTodos()
      .then(setTodos)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    const value = title.trim();
    if (!value) return;

    setError(null);
    try {
      const todo = await api.createTodo(value);
      setTodos((prev) => [todo, ...prev]);
      setTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear.');
    }
  }

  async function handleToggle(todo: Todo) {
    setError(null);
    try {
      const updated = await api.updateTodo(todo.id, { done: !todo.done });
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar.');
    }
  }

  async function handleDelete(id: string) {
    setError(null);
    try {
      await api.deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo borrar.');
    }
  }

  return (
    <div className="shell">
      <div className="topbar">
        <span className="sub" style={{ margin: 0 }}>{email}</span>
        <button className="ghost" onClick={onLogout}>Salir</button>
      </div>

      <div className="card">
        <h1>Tareas</h1>
        <p className="sub">{todos.filter((t) => !t.done).length} pendientes</p>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleCreate} className="row" style={{ marginBottom: 20 }}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="¿Qué hay que hacer?"
            maxLength={500}
          />
          <button type="submit" disabled={!title.trim()}>Agregar</button>
        </form>

        {loading ? (
          <p className="empty">Cargando…</p>
        ) : todos.length === 0 ? (
          <p className="empty">Nada pendiente. Buen momento para destruir el lab.</p>
        ) : (
          todos.map((todo) => (
            <div key={todo.id} className={`todo${todo.done ? ' done' : ''}`}>
              <input
                type="checkbox"
                checked={todo.done}
                onChange={() => handleToggle(todo)}
                aria-label={`Marcar "${todo.title}"`}
              />
              <span>{todo.title}</span>
              <button
                className="del"
                onClick={() => handleDelete(todo.id)}
                aria-label={`Borrar "${todo.title}"`}
              >
                ×
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
