import React, { useState } from 'react';
import './TodoItem.css';
import { EditIcon, DeleteIcon, CheckIcon } from './icons';

function TodoItem({ todo, onToggle, onUpdate, onDelete }) {
  // Helper placed before usage to avoid TDZ errors
  function toLocalDateTimeLocal(d) {
    const pad = (n) => String(n).padStart(2, '0');
    const yyyy = d.getFullYear();
    const mm = pad(d.getMonth() + 1);
    const dd = pad(d.getDate());
    const hh = pad(d.getHours());
    const mi = pad(d.getMinutes());
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}`;
  }

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [editDueDate, setEditDueDate] = useState(
    todo.dueDate ? toLocalDateTimeLocal(new Date(todo.dueDate)) : ''
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  

  // IST utilities
  const IST_OFFSET_MIN = 330; // +05:30
  const toISTDate = (d) => new Date(d.getTime() + IST_OFFSET_MIN * 60 * 1000);
  const startOfISTDay = (d) => {
    const ist = toISTDate(d);
    // Use UTC getters on shifted date to avoid local TZ
    return new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  };

  const handleSave = async () => {
    if (editText.trim() && !isUpdating) {
      setIsUpdating(true);
      try {
        await onUpdate(todo.id, editText.trim(), editDueDate || null);
        setIsEditing(false);
      } catch (error) {
        console.error('Error updating todo:', error);
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handleToggle = async () => {
    if (!isUpdating) {
      setIsUpdating(true);
      try {
        await onToggle();
      } catch (error) {
        console.error('Error toggling todo:', error);
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handleDelete = async () => {
    if (!isDeleting) {
      setIsDeleting(true);
      try {
        await onDelete();
      } catch (error) {
        console.error('Error deleting todo:', error);
        setIsDeleting(false);
      }
    }
  };

  const startEditing = () => {
    if (!isUpdating && !isDeleting) {
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setEditText(todo.text);
    setEditDueDate(todo.dueDate ? toLocalDateTimeLocal(new Date(todo.dueDate)) : '');
    setIsEditing(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const handleTextChange = (e) => {
    setEditText(e.target.value);
  };

  const handleDateChange = (e) => {
    setEditDueDate(e.target.value);
  };

  const isOverdue = () => {
    if (!todo.dueDate || todo.completed) return false;
    return new Date(todo.dueDate).getTime() < Date.now();
  };

  const isDueToday = () => {
    if (!todo.dueDate || todo.completed) return false;
    const now = new Date();
    const due = new Date(todo.dueDate);
    const todayIST = startOfISTDay(now).getTime();
    const dueIST = startOfISTDay(due).getTime();
    return dueIST === todayIST && due.getTime() > now.getTime();
  };

  const formatDueDate = (dateString) => {
    if (!dateString) return null;
    const due = new Date(dateString);
    // Always render in IST
    const ist = toISTDate(due);
    const isEndOfDayIST = ist.getUTCHours() === 23 && ist.getUTCMinutes() === 59;
    const datePart = ist.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', month: 'short', day: 'numeric', year: 'numeric' });
    const timePart = isEndOfDayIST
      ? ' (end of day)'
      : `, ${ist.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' })}`;

    return `Due ${datePart}${timePart}`;
  };

  const isFormDisabled = isUpdating || isDeleting;

  return (
    <div id={`todo-${todo.id}`} className={`todo-item ${todo.completed ? 'completed' : ''} ${isOverdue() ? 'overdue' : ''} ${isDueToday() ? 'due-today' : ''} ${isFormDisabled ? 'updating' : ''}`}>
      <div className="todo-content">
        <button
          className="toggle-btn"
          onClick={handleToggle}
          aria-label={todo.completed ? 'Mark as incomplete' : 'Mark as complete'}
          disabled={isFormDisabled}
        >
          {isUpdating ? '⟳' : (todo.completed ? <CheckIcon /> : <i className="bi bi-circle"></i>)}
        </button>

        {isEditing ? (
          <div className="edit-form">
            <input
              type="text"
              value={editText}
              onChange={handleTextChange}
              onKeyDown={handleKeyPress}
              className="edit-input"
              autoFocus
              disabled={isFormDisabled}
              maxLength={255}
            />
            <input
              type="datetime-local"
              value={editDueDate}
              onChange={handleDateChange}
              className="edit-date-input"
              disabled={isFormDisabled}
            />
            <div className="edit-actions">
              <button 
                onClick={handleSave} 
                className="save-btn"
                disabled={isFormDisabled || !editText.trim()}
              >
                {isUpdating ? 'Saving...' : 'Save'}
              </button>
              <button 
                onClick={handleCancel} 
                className="cancel-btn"
                disabled={isFormDisabled}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="todo-info">
            <span className="todo-text">{todo.text}</span>
            {todo.dueDate && (
              <div className={`due-date ${isOverdue() ? 'overdue' : ''} ${isDueToday() ? 'due-today' : ''}`}>
                {formatDueDate(todo.dueDate)}
              </div>
            )}
          </div>
        )}
      </div>

      {!isEditing && (
        <div className="todo-actions">
          <button
            onClick={startEditing}
            className="edit-btn"
            aria-label="Edit todo"
            disabled={isFormDisabled}
          >
            <EditIcon />
          </button>
          <button
            onClick={handleDelete}
            className="delete-btn"
            aria-label="Delete todo"
            disabled={isFormDisabled}
          >
            {isDeleting ? '⟳' : <DeleteIcon />}
          </button>
        </div>
      )}
    </div>
  );
}

export default TodoItem;