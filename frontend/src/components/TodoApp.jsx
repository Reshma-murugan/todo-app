import React, { useState, useEffect, useMemo, useRef } from 'react';
import Navigation from './Navigation';
import Analytics from './Analytics';
import TodoInput from './TodoInput';
import TodoList from './TodoList';
import { useFetch } from '../hooks/useFetch';
import { useSnackbar } from './Snackbar';
import './TodoApp.css';
import { BarChartIcon, DeleteSweepIcon, AddIcon, CloseIcon, SpeedDialIcon } from './icons';

function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState('all'); // existing filter (kept)
  const [currentTab, setCurrentTab] = useState(0); // 0 All, 1 Active, 2 Completed, 3 Due Today, 4 Overdue
  const [sortBy, setSortBy] = useState('createdAt'); // 'createdAt' | 'dueDate'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { get, post, put, delete: deleteTodo } = useFetch();
  const { enqueueSnackbar } = useSnackbar();
  const [fabOpen, setFabOpen] = useState(false);
  const todoInputRef = useRef(null);
  const [analyticsOpen, setAnalyticsOpen] = useState(false);
  const analyticsRef = useRef(null); // retained but not required now
  const inputRef = useRef(null);

  // Load todos on component mount
  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await get('/todos');
      setTodos(data || []);
    } catch (error) {
      console.error('Error loading todos:', error);
      setError('Failed to load todos. Please try again.');
      enqueueSnackbar('Failed to load todos', 'error');
      setTodos([]);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (text, dueDate = null) => {
    try {
      setError(null);
      const newTodo = {
        text,
        completed: false,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      };
      
      const savedTodo = await post('/todos', newTodo);
      setTodos(prevTodos => [...prevTodos, savedTodo]);
      enqueueSnackbar('Task added successfully!', 'success');
    } catch (error) {
      console.error('Error adding todo:', error);
      setError('Failed to add todo. Please try again.');
      enqueueSnackbar('Failed to add task', 'error');
    }
  };

  const toggleTodo = async (id) => {
    try {
      setError(null);
      const todo = todos.find(t => t.id === id);
      if (!todo) return;

      const updatedTodo = {
        ...todo,
        completed: !todo.completed,
      };

      const savedTodo = await put(`/todos/${id}`, updatedTodo);
      setTodos(prevTodos =>
        prevTodos.map(t => t.id === id ? savedTodo : t)
      );
      enqueueSnackbar('Task updated', 'success');
    } catch (error) {
      console.error('Error toggling todo:', error);
      setError('Failed to update todo. Please try again.');
      enqueueSnackbar('Failed to update task', 'error');
    }
  };

  const updateTodo = async (id, text, dueDate = null) => {
    try {
      setError(null);
      const todo = todos.find(t => t.id === id);
      if (!todo) return;

      const updatedTodo = {
        ...todo,
        text,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      };

      const savedTodo = await put(`/todos/${id}`, updatedTodo);
      setTodos(prevTodos =>
        prevTodos.map(t => t.id === id ? savedTodo : t)
      );
      enqueueSnackbar('Task updated', 'success');
    } catch (error) {
      console.error('Error updating todo:', error);
      setError('Failed to update todo. Please try again.');
      enqueueSnackbar('Failed to update task', 'error');
    }
  };

  const deleteTodoItem = async (id) => {
    try {
      setError(null);
      await deleteTodo(`/todos/${id}`);
      setTodos(prevTodos => prevTodos.filter(t => t.id !== id));
      enqueueSnackbar('Task deleted', 'info');
    } catch (error) {
      console.error('Error deleting todo:', error);
      setError('Failed to delete todo. Please try again.');
      enqueueSnackbar('Failed to delete task', 'error');
    }
  };

  const clearCompleted = async () => {
    try {
      setError(null);
      await deleteTodo('/todos/clear-completed');
      setTodos(prevTodos => prevTodos.filter(todo => !todo.completed));
      enqueueSnackbar('Cleared completed tasks', 'success');
    } catch (error) {
      console.error('Error clearing completed todos:', error);
      setError('Failed to clear completed todos. Please try again.');
      enqueueSnackbar('Failed to clear completed', 'error');
    }
  };

  // IST helpers for day-based logic and labeling
  const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000; // +05:30
  const toIST = (date) => new Date(date.getTime() + IST_OFFSET_MS);
  const startOfISTDay = (date) => {
    const ist = toIST(date);
    return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  };

  const isDueToday = (d) => {
    if (!d) return false;
    const due = new Date(d);
    const now = new Date();
    return startOfISTDay(due).getTime() === startOfISTDay(now).getTime();
  };

  const isOverdue = (d) => {
    if (!d) return false;
    const due = new Date(d);
    const now = new Date();
    const startTodayIST = startOfISTDay(now).getTime();
    if (due.getTime() < startTodayIST) return true;
    if (startOfISTDay(due).getTime() === startTodayIST && due.getTime() < now.getTime()) return true;
    return false;
  };

  const sortTodos = (list) => {
    const copy = [...list];
    if (sortBy === 'dueDate') {
      return copy.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      });
    }
    // createdAt fallback: newest first; if no createdAt, keep order
    return copy.sort((a, b) => {
      const ad = a.createdAt ? new Date(a.createdAt) : 0;
      const bd = b.createdAt ? new Date(b.createdAt) : 0;
      return bd - ad;
    });
  };

  const filteredAndSorted = useMemo(() => {
    let list = todos;
    switch (currentTab) {
      case 1:
        list = todos.filter(t => !t.completed);
        break;
      case 2:
        list = todos.filter(t => t.completed);
        break;
      case 3:
        list = todos.filter(t => !t.completed && isDueToday(t.dueDate));
        break;
      case 4:
        list = todos.filter(t => !t.completed && isOverdue(t.dueDate));
        break;
      default:
        list = todos;
    }
    return sortTodos(list);
  }, [todos, currentTab, sortBy]);

  // Smooth scroll helpers with fixed-header offset
  const scrollToEl = (ref, offset = 80) => {
    if (ref?.current) {
      const el = ref.current;
      const y = el.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setFabOpen(false);
      // Focus shortly after scroll begins so caret lands in field
      setTimeout(() => {
        if (todoInputRef.current?.focus) todoInputRef.current.focus();
      }, 350);
    }
  };

  const handleFabAnalytics = () => {
    setAnalyticsOpen(true);
    setFabOpen(false);
  };

  const handleFabAdd = () => {
    // Smooth scroll to the input container with header offset and focus
    scrollToEl(inputRef, 80);
  };

  const completedCount = todos ? todos.filter(todo => todo.completed).length : 0;
  const totalCount = todos ? todos.length : 0;
  const overdueCount = todos ? todos.filter(t => !t.completed && isOverdue(t.dueDate)).length : 0;

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your todos...</p>
      </div>
    );
  }

  return (
    <div className="todo-app">
      <Navigation
        filter={filter}
        setFilter={setFilter}
        clearCompleted={clearCompleted}
        completedCount={completedCount}
        totalCount={totalCount}
        todoCount={overdueCount}
      />
      {/* Add task field placed after Navigation (header) */}
      <div ref={inputRef} className="add-task-anchor" style={{ padding: '16px 20px' }}>
        <TodoInput ref={todoInputRef} onAddTodo={addTodo} />
      </div>
      
      <main className="main-content">
        <div className="todo-container">
          {/* Tabs & sorting */}
          <div className="tabs">
            <button className={`tab ${currentTab === 0 ? 'active' : ''}`} onClick={() => setCurrentTab(0)}>
              <span className="tab-title">All</span>
              <span className="tab-count">{todos.length}</span>
            </button>
            <button className={`tab ${currentTab === 1 ? 'active' : ''}`} onClick={() => setCurrentTab(1)}>
              <span className="tab-title">Active</span>
              <span className="tab-count">{todos.filter(t => !t.completed).length}</span>
            </button>
            <button className={`tab ${currentTab === 2 ? 'active' : ''}`} onClick={() => setCurrentTab(2)}>
              <span className="tab-title">Completed</span>
              <span className="tab-count">{todos.filter(t => t.completed).length}</span>
            </button>
            <button className={`tab ${currentTab === 3 ? 'active' : ''}`} onClick={() => setCurrentTab(3)}>
              <span className="tab-title">Due Today</span>
              <span className="tab-count">{todos.filter(t => !t.completed && isDueToday(t.dueDate)).length}</span>
            </button>
            <button className={`tab ${currentTab === 4 ? 'active' : ''}`} onClick={() => setCurrentTab(4)}>
              <span className="tab-title">Overdue</span>
              <span className="tab-count">{todos.filter(t => !t.completed && isOverdue(t.dueDate)).length}</span>
            </button>
            <div style={{ marginLeft: 'auto' }}>
              <label style={{ marginRight: 8, color: 'var(--muted-text)' }}>Sort by</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="createdAt">Created Date</option>
                <option value="dueDate">Due Date</option>
              </select>
            </div>
          </div>
          {error && (
            <div className="error-banner">
              <p>{error}</p>
              <button onClick={() => setError(null)} className="error-dismiss">×</button>
            </div>
          )}
          
          <TodoList
            todos={filteredAndSorted}
            onToggleTodo={toggleTodo}
            onUpdateTodo={updateTodo}
            onDeleteTodo={deleteTodoItem}
          />

          {/* Analytics modal (small window) */}
          {analyticsOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Task Analytics"
              style={{
                position: 'fixed', inset: 0, background: 'var(--overlay-scrim)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001
              }}
              onClick={() => setAnalyticsOpen(false)}
            >
              <div
                style={{
                  background: 'var(--bg, #fff)', color: 'var(--fg, #111827)',
                  width: 'min(92vw, 520px)', maxHeight: '80vh', overflow: 'auto',
                  borderRadius: 12, boxShadow: '0 20px 50px rgba(0,0,0,0.25)', padding: 16,
                  position: 'relative'
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setAnalyticsOpen(false)}
                  aria-label="Close analytics"
                  style={{
                    position: 'absolute', top: 8, right: 8, width: 32, height: 32,
                    border: 'none', borderRadius: 6, background: 'transparent', cursor: 'pointer',
                    fontSize: 20
                  }}
                >
                  ×
                </button>
                <h3 style={{ margin: '0 0 8px 0' }}>Task Status</h3>
                <Analytics todos={todos} />
              </div>
            </div>
          )}

          {/* Floating Action Button (Speed Dial) */}
          <div className={`fab-wrap ${fabOpen ? 'open' : ''}`} style={{ position: 'fixed', right: 20, bottom: 20, zIndex: 1000 }}>
            {/* Actions */}
            {fabOpen && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, marginBottom: 10 }}>
                {/* Add Task first for quick access */}
                <button
                  onClick={handleFabAdd}
                  className="action-btn action-add"
                  title="Add Task"
                >
                  <span className="icon"><AddIcon /></span>
                  
                </button>
                <button
                  onClick={handleFabAnalytics}
                  className="action-btn action-analytics"
                  title="Analytics"
                >
                  <span className="icon"><BarChartIcon /></span>
                  
                </button>
                <button
                  onClick={clearCompleted}
                  className="action-btn action-clear"
                  title="Clear Completed"
                >
                  <span className="icon"><DeleteSweepIcon /></span>
                  
                </button>
              </div>
            )}
            {/* FAB */}
            <button
              className={`fab ${fabOpen ? 'open' : ''}`}
              onClick={() => setFabOpen((s) => !s)}
              aria-label="Speed dial"
              title={fabOpen ? 'Close' : 'Actions'}
            >
              <span className="fab-icon">+</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default TodoApp;