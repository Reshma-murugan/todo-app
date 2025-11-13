import React, { useState, useRef, forwardRef, useImperativeHandle } from 'react';
import './TodoInput.css';
import { AddIcon, CloseIcon } from './icons';

const TodoInput = forwardRef(function TodoInput({ onAddTodo }, ref) {
  const [text, setText] = useState('');
  const [dueDateDate, setDueDateDate] = useState(''); // YYYY-MM-DD
  const [dueDateTime, setDueDateTime] = useState(''); // HH:mm (24h, optional)
  const [dueHour12, setDueHour12] = useState(''); // 1-12
  const [dueMinute, setDueMinute] = useState(''); // 00-59
  const [dueAmPm, setDueAmPm] = useState('AM');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputEl = useRef(null);
  const hourRef = useRef(null);
  const minuteRef = useRef(null);

  useImperativeHandle(ref, () => ({
    focus: () => {
      if (inputEl.current) inputEl.current.focus();
    }
  }), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (text.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        // Compose due date ISO using IST (Asia/Kolkata)
        let dueISO = null;
        if (dueDateDate) {
          const [y, m, d] = dueDateDate.split('-').map(Number);
          const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000; // +05:30
          if (dueDateTime) {
            const [hh, mm] = dueDateTime.split(':').map(Number);
            // Treat HH:mm as IST wall time, convert to UTC epoch
            const utcMs = Date.UTC(y, m - 1, d, hh, mm, 0, 0) - IST_OFFSET_MS;
            dueISO = new Date(utcMs).toISOString();
          } else {
            // End of day 23:59:59.999 IST -> convert to UTC epoch
            const utcMs = Date.UTC(y, m - 1, d, 23, 59, 59, 999) - IST_OFFSET_MS;
            dueISO = new Date(utcMs).toISOString();
          }
        }

        await onAddTodo(text.trim(), dueISO);
        setText('');
        setDueDateDate('');
        setDueDateTime('');
        setShowDatePicker(false);
      } catch (error) {
        console.error('Error submitting todo:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const clamp = (num, min, max) => Math.max(min, Math.min(max, num));
  const handleHourBlur = () => {
    if (dueHour12 === '') return;
    const n = clamp(parseInt(dueHour12, 10) || 0, 1, 12);
    const v = String(n);
    if (v !== dueHour12) {
      setDueHour12(v);
      syncTimeFrom12h(v, dueMinute, dueAmPm);
    }
  };
  const handleMinuteBlur = () => {
    if (dueMinute === '') return;
    const n = clamp(parseInt(dueMinute, 10) || 0, 0, 59);
    const v = String(n).padStart(2, '0');
    if (v !== dueMinute) {
      setDueMinute(v);
      syncTimeFrom12h(dueHour12, v, dueAmPm);
    }
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
  };

  const handleDateChange = (e) => {
    setDueDateDate(e.target.value);
  };

  const to24h = (h12, ampm) => {
    if (!h12) return '';
    let h = parseInt(h12, 10);
    if (Number.isNaN(h)) return '';
    h = h % 12;
    if (ampm === 'PM') h += 12;
    return String(h).padStart(2, '0');
  };

  const syncTimeFrom12h = (nextHour12 = dueHour12, nextMinute = dueMinute, nextAmPm = dueAmPm) => {
    if (!nextHour12 || nextMinute === '') {
      setDueDateTime('');
      return;
    }
    const hh = to24h(nextHour12, nextAmPm);
    const mm = String(parseInt(nextMinute, 10)).padStart(2, '0');
    setDueDateTime(`${hh}:${mm}`);
  };

  const handleHour12Change = (e) => {
    let v = e.target.value;
    // allow empty; clamp on blur
    setDueHour12(v);
    syncTimeFrom12h(v, dueMinute, dueAmPm);
    if (v && String(v).length >= 2) {
      minuteRef.current?.focus();
    }
  };
  const handleMinuteChange = (e) => {
    const v = e.target.value;
    setDueMinute(v);
    syncTimeFrom12h(dueHour12, v, dueAmPm);
  };
  const handleAmPmChange = (e) => {
    const v = e.target.value;
    setDueAmPm(v);
    syncTimeFrom12h(dueHour12, dueMinute, v);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const toggleDatePicker = () => {
    setShowDatePicker(!showDatePicker);
  };

  const clearDate = () => {
    setDueDateDate('');
    setDueDateTime('');
    setDueHour12('');
    setDueMinute('');
    setDueAmPm('AM');
    setShowDatePicker(false);
  };

  const resetForm = () => {
      setText('');
      setDueDate('');
      setShowDatePicker(false);
      setText('');
      // clear date/time state using existing helper
      clearDate();
  };

  const isFormValid = text.trim().length > 0;

  return (
    <div className="todo-input-container">
      <form onSubmit={handleSubmit} className="todo-form">
        <div className="input-wrapper">
          <input
            type="text"
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            placeholder="What needs to be done?"
            className="todo-input"
            disabled={isSubmitting}
            maxLength={255}
            ref={inputEl}
          />
          
          <div className="input-actions">
            <button
              type="button"
              onClick={toggleDatePicker}
              className={`date-toggle-btn ${dueDateDate ? 'has-date' : ''}`}
              title="Set due date"
              disabled={isSubmitting}
            >
              📅
            </button>
            
            <button
              type="submit"
              className="add-btn"
              disabled={!isFormValid || isSubmitting}
            >
              {isSubmitting ? 'Adding...' : (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <AddIcon />
                  <span>Add</span>
                </span>
              )}
            </button>
          </div>
        </div>
        
        {showDatePicker && (
          <div className="date-picker-container">
            <input
              type="date"
              value={dueDateDate}
              onChange={handleDateChange}
              className="date-input"
              disabled={isSubmitting}
            />
            <div className="time-input-group" aria-label="Pick time (12-hour)">
              <input
                ref={hourRef}
                type="number"
                inputMode="numeric"
                className="time-hour"
                placeholder="HH"
                min={1}
                max={12}
                value={dueHour12}
                onChange={handleHour12Change}
                onBlur={handleHourBlur}
                disabled={isSubmitting || !dueDateDate}
              />
              <span className="time-sep">:</span>
              <input
                ref={minuteRef}
                type="number"
                inputMode="numeric"
                className="time-minute"
                placeholder="MM"
                min={0}
                max={59}
                value={dueMinute}
                onChange={handleMinuteChange}
                onBlur={handleMinuteBlur}
                disabled={isSubmitting || !dueDateDate}
              />
              <select
                className="time-ampm"
                value={dueAmPm}
                onChange={handleAmPmChange}
                disabled={isSubmitting || !dueDateDate}
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
            {(dueDateDate || dueDateTime) && (
              <button
                type="button"
                onClick={clearDate}
                className="clear-date-btn"
                title="Clear date"
                disabled={isSubmitting}
              >
                <CloseIcon />
              </button>
            )}
          </div>
        )}
        
        {dueDateDate && (
  <div className="due-date-preview">
    {(() => {
      // Build preview using IST directly
      const dateObj = new Date(`${dueDateDate}T${dueDateTime || '23:59'}:00+05:30`);
      const datePart = dateObj.toLocaleDateString('en-IN', {
        timeZone: 'Asia/Kolkata',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const timePart = dueDateTime
        ? `, ${dateObj.toLocaleTimeString('en-IN', {
            timeZone: 'Asia/Kolkata',
            hour: 'numeric',
            minute: '2-digit',
          })}`
        : ' (end of day)';
      return `Due ${datePart}${timePart}`;
    })()}
  </div>
)}

      </form>
    </div>
  );
});

export default TodoInput;