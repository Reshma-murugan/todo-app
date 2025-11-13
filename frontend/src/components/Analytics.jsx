import React from 'react';
import { format, differenceInCalendarDays } from 'date-fns';
import { Doughnut } from 'react-chartjs-2';
import { isPast, isToday } from 'date-fns';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

function Analytics({ todos = [] }) {

  const getCompletionData = () => {
    const completedTasks = todos.filter(todo => todo.completed);
    const overdueTasks = todos.filter(todo => 
      !todo.completed && 
      todo.dueDate && 
      isPast(new Date(todo.dueDate)) && 
      !isToday(new Date(todo.dueDate))
    );
    const dueTodayTasks = todos.filter(todo => 
      !todo.completed && 
      todo.dueDate && 
      isToday(new Date(todo.dueDate))
    );
    const upcomingTasks = todos.filter(todo => 
      !todo.completed && 
      todo.dueDate && 
      !isPast(new Date(todo.dueDate)) && 
      !isToday(new Date(todo.dueDate))
    );
    const noDueDateTasks = todos.filter(todo => 
      !todo.completed && 
      !todo.dueDate
    );

    // Store task lists for tooltips
    const taskLists = {
      'Completed': completedTasks,
      'Overdue': overdueTasks,
      'Due Today': dueTodayTasks,
      // 'Upcoming' intentionally omitted from chart counts
      'No Due Date': noDueDateTasks
    };
    // Compute the single next upcoming task (earliest by due date)
    const nextUpcoming = (upcomingTasks && upcomingTasks.length > 0)
      ? [...upcomingTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0]
      : null;

    return {
      labels: ['Completed', 'Overdue', 'Due Today', 'No Due Date'],
      datasets: [{
        data: [completedTasks.length, overdueTasks.length, dueTodayTasks.length, noDueDateTasks.length],
        backgroundColor: ['#4caf50', '#f44336', '#ff9800', '#9e9e9e'],
        borderWidth: 1
      }],
      taskLists,
      nextUpcoming
    };
  };


  return (
    <div className="paper" style={{ padding: '1.5rem', marginTop: '1.5rem' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <div className="typography typography-h6" style={{ marginBottom: '1rem' }}>
          Task Status
        </div>
      </div>
      
      <div className="chart-container" style={{ position: 'relative', height: 260 }}>
        <Doughnut 
          data={getCompletionData()} 
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: 'bottom'
              },
              tooltip: {
                callbacks: {
                  afterLabel: function(context) {
                    const chartData = getCompletionData();
                    const categoryName = context.label;
                    
                    // Only show task details for "Upcoming" category
                    if (categoryName === 'Upcoming') {
                      const tasks = chartData.taskLists[categoryName];
                      
                      if (tasks && tasks.length > 0) {
                        // Show only the earliest upcoming task
                        const next = [...tasks]
                          .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))[0];
                        return next ? [`• ${next.text}`] : [];
                      }
                    }
                    return [];
                  }
                }
              }
            }
          }}
        />
      </div>

      {/* Upcoming (single next task) */}
      {(() => {
        const { nextUpcoming } = getCompletionData();
        return (
          <div style={{ marginTop: '1rem' }}>
            <div className="typography typography-subtitle1" style={{ marginBottom: '0.25rem' }}>
              Upcoming
            </div>
            <div className="typography typography-body2" style={{ color: '#555' }}>
              {nextUpcoming ? (
                (() => {
                  const due = new Date(nextUpcoming.dueDate);
                  const dateStr = format(due, 'MMM d');
                  const days = differenceInCalendarDays(due, new Date());
                  const inText = days <= 0 ? '' : days === 1 ? 'in 1 day' : `in ${days} days`;
                  return (
                    <span className="upcoming-line">
                      <span className="upcoming-task">{nextUpcoming.text}</span>
                      <span className="upcoming-sep">—</span>
                      <span className="upcoming-date">{dateStr}</span>
                      {inText && <span className="upcoming-in">({inText})</span>}
                    </span>
                  );
                })()
              ) : 'No upcoming tasks'}
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default Analytics;
