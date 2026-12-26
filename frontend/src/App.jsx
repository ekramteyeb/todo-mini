import { useEffect, useState } from 'react';
import './App.css';

const API = '/api/todos';

async function request(url, options) {
  const response = await fetch(url, options);

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || 'Request failed');
  }

  return response.status === 204
    ? null
    : response.json();
}

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    request(API)
      .then(setTodos)
      .catch(error => setError(error.message))
      .finally(() => setLoading(false));
  }, []);

  async function addTodo(event) {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      setError('');

      const todo = await request(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });

      setTodos(previous => [todo, ...previous]);
      setTitle('');
    } catch (error) {
      setError(error.message);
    }
  }

  async function toggleTodo(todo) {
    try {
      setError('');

      const updated = await request(`${API}/${todo._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          completed: !todo.completed
        })
      });

      setTodos(previous =>
        previous.map(item =>
          item._id === updated._id ? updated : item
        )
      );
    } catch (error) {
      setError(error.message);
    }
  }

  async function deleteTodo(id) {
    try {
      setError('');

      await request(`${API}/${id}`, {
        method: 'DELETE'
      });

      setTodos(previous =>
        previous.filter(todo => todo._id !== id)
      );
    } catch (error) {
      setError(error.message);
    }
  }

  const completed = todos.filter(todo => todo.completed).length;

  const visibleTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  return (
    <main className="container">
      <header>
        <span className="eyebrow">YOUR PRODUCTIVITY SPACE</span>
        <h1>todo-mini</h1>
        <p>Organize your day, one task at a time.</p>
      </header>

      <section className="stats">
        <div><strong>{todos.length}</strong><span>Total</span></div>
        <div><strong>{todos.length - completed}</strong><span>Pending</span></div>
        <div><strong>{completed}</strong><span>Completed</span></div>
      </section>

      <form onSubmit={addTodo}>
        <input
          value={title}
          onChange={event => setTitle(event.target.value)}
          placeholder="What needs to be done?"
          aria-label="New task"
          maxLength={200}
          required
        />
        <button type="submit">Add task</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      <nav className="filters">
        {['all', 'active', 'completed'].map(item => (
          <button
            key={item}
            className={filter === item ? 'selected' : ''}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </nav>

      {loading ? (
        <p className="empty">Loading tasks...</p>
      ) : (
        <ul>
          {visibleTodos.map(todo => (
            <li key={todo._id}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo(todo)}
                aria-label={`Complete ${todo.title}`}
              />
              <span className={todo.completed ? 'done' : ''}>
                {todo.title}
              </span>
              <button
                className="delete"
                onClick={() => deleteTodo(todo._id)}
                aria-label={`Delete ${todo.title}`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && visibleTodos.length === 0 && (
        <p className="empty">No tasks here yet.</p>
      )}

      <footer>React · Node.js · MongoDB · Kubernetes</footer>
    </main>
  );
}

export default App;
