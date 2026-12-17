import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadTasks = async () => {
      try {
        setError("");
        const res = await axios.get(API_URL);
        setTasks(res.data);
      } catch {
        setError("Server is offline. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setMessage("Task title cannot be empty!");
      return;
    }
    try {
      const res = await axios.post(API_URL, { title: title.trim() });
      setTasks([res.data, ...tasks]);
      setTitle("");
      setMessage("Task added successfully!");
    } catch {
      setMessage("Failed to add task. Server may be offline.");
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await axios.patch(`${API_URL}/${id}`);
      setTasks(tasks.map((t) => (t.id === id ? res.data : t)));
      setMessage("Task status updated successfully!");
    } catch {
      setMessage("Failed to update task.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(tasks.filter((t) => t.id !== id));
      setMessage("Task deleted successfully!");
    } catch {
      setMessage("Failed to delete task.");
    }
  };

  return (
    <div className="container">
      <h1>Task Manager</h1>

      <form onSubmit={handleAddTask} className="form">
        <input
          type="text"
          placeholder="Enter task title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit">Add Task</button>
      </form>

      {message && <p className="message">{message}</p>}
      {error && <p className="error">{error}</p>}

      <h2>Total Tasks: {tasks.length}</h2>

      {loading ? (
        <p>Loading tasks...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet. Add one above!</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className={task.status === "Completed" ? "completed" : ""}>
              <span>{task.title}</span>
              <span className="status">{task.status}</span>
              <button onClick={() => handleToggle(task.id)}>
                {task.status === "Pending" ? "Mark Completed" : "Mark Pending"}
              </button>
              <button onClick={() => handleDelete(task.id)} className="delete">
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;