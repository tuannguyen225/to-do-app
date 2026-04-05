import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useEffect, useState } from "react";
import "./App.css";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function App() {
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [taskInput, setTaskInput] = useState("");
  const [tasks, setTasks] = useState([]);
  const [editTaskIndex, setEditTaskIndex] = useState(null);
  const [editTaskInput, setEditTaskInput] = useState("");
  const [openMenuIndex, setOpenMenuIndex] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const calendarDays = [];

  const [searchText, setSearchText] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateEditTaskId, setDateEditTaskId] = useState(null);
  const [tempTaskDate, setTempTaskDate] = useState(new Date());
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverDay, setDragOverDay] = useState(null);
  const [showStats, setShowStats] = useState(false);
  const [statsFilter, setStatsFilter] = useState("active");
  const [priority, setPriority] = useState("medium");
  const [darkMode, setDarkMode] = useState(false);
  const updateTaskPriority = (taskId, newPriority) => {
    const updatedTasks = tasks.map((task) =>
      task.id === taskId
        ? { ...task, priority: newPriority }
        : task
    );

    setTasks(updatedTasks);
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem("darkMode");
    if (savedTheme) {
      setDarkMode(JSON.parse(savedTheme));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks");

    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  useEffect(() => {
    const savedTasks = localStorage.getItem("calendarTasks");
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("calendarTasks", JSON.stringify(tasks));
  }, [tasks]);

  for (let i = 0; i < firstDayOfMonth; i++) {
    calendarDays.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  while (calendarDays.length < 42) {
    calendarDays.push(null);
  }

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(null);
    setEditTaskIndex(null);
    setEditTaskInput("");
    setOpenMenuIndex(null);
    setDateEditTaskId(null);
    setTempTaskDate(new Date());
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(null);
    setEditTaskIndex(null);
    setEditTaskInput("");
    setOpenMenuIndex(null);
    setDateEditTaskId(null);
    setTempTaskDate(new Date());
  };

  const addTask = () => {
    if (!taskInput.trim() || !selectedDay) return;

    const newTask = {
      id: Date.now(),
      year,
      month,
      day: selectedDay,
      text: taskInput,
      completed: false,
      priority: priority,
    };

    setTasks([...tasks, newTask]);
    setTaskInput("");
    setPriority("medium");
  };

  const deleteTask = (taskId) => {
    const updatedTasks = tasks.filter((task) => task.id !== taskId);
    setTasks(updatedTasks);
    setOpenMenuIndex(null);
    setEditTaskIndex(null);
    setEditTaskInput("");
  };

  const toggleTaskComplete = (taskId) => {
    const updatedTasks = tasks.map((task) =>
      task.id === taskId
        ? { ...task, completed: !task.completed }
        : task
    );
    setTasks(updatedTasks);
  };

  const startEditTask = (index, taskText) => {
    setEditTaskIndex(index);
    setEditTaskInput(taskText);
  };

  const saveEditTask = (taskId) => {
    if (editTaskInput.trim() === "") return;

    const updatedTasks = tasks.map((task) =>
      task.id === taskId ? { ...task, text: editTaskInput } : task
    );

    setTasks(updatedTasks);
    setEditTaskIndex(null);
    setEditTaskInput("");
  };

  const startChangeTaskDate = (task) => {
    setDateEditTaskId(task.id);
    setTempTaskDate(new Date(task.year, task.month, task.day));
  };

  const saveTaskDate = (taskId) => {
    const newYear = tempTaskDate.getFullYear();
    const newMonth = tempTaskDate.getMonth();
    const newDay = tempTaskDate.getDate();

    const updatedTasks = tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            year: newYear,
            month: newMonth,
            day: newDay,
          }
        : task
    );

    setTasks(updatedTasks);

    setCurrentDate(new Date(newYear, newMonth, 1));
    setSelectedDay(newDay);

    setDateEditTaskId(null);
    setTempTaskDate(new Date());
    setOpenMenuIndex(null);
  };

  const cancelChangeTaskDate = () => {
    setDateEditTaskId(null);
    setTempTaskDate(new Date());
  };



  const closePanel = () => {
    setSelectedDay(null);
    setEditTaskIndex(null);
    setEditTaskInput("");
    setOpenMenuIndex(null);
    setDateEditTaskId(null);
    setTempTaskDate(new Date());
  };

  const selectedDateTasks = tasks.filter(
    (task) =>
      task.year === year &&
      task.month === month &&
      task.day === selectedDay
  );

  const filteredTasks = selectedDateTasks
    .filter((task) =>
      task.text.toLowerCase().includes(searchText.toLowerCase())
    )
    .filter((task) => {
      if (filterStatus === "active") return !task.completed;
      if (filterStatus === "completed") return task.completed;
      return true;
    })
    .sort((a, b) => {
      const priorityOrder = {
        high: 0,
        medium: 1,
        low: 2,
      };

      // 1. Ưu tiên task chưa complete
      if (a.completed !== b.completed) {
        return Number(a.completed) - Number(b.completed);
      }

      // 2. Nếu cùng trạng thái → sort theo priority
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

  const chartData = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNumber = i + 1;

    const taskCount = tasks.filter((task) => {
      const isSameDate =
        task.year === year &&
        task.month === month &&
        task.day === dayNumber;

      if (!isSameDate) return false;

      if (statsFilter === "active") return !task.completed;
      if (statsFilter === "completed") return task.completed;

      return true;
    }).length;

    return {
      day: dayNumber,
      tasks: taskCount,
    };
  });

  const handleDragStart = (taskId) => {
    setDraggedTaskId(taskId);
  };
  
  const handleDropTask = (targetDay) => {
    if (!draggedTaskId || !targetDay) return;

    const updatedTasks = tasks.map((task) =>
      task.id === draggedTaskId
        ? { ...task, year, month, day: targetDay }
        : task
    );

    setTasks(updatedTasks);
    setDraggedTaskId(null);
    setSelectedDay(targetDay);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
  };

  return (
    <div className={`calendar-app ${darkMode ? "dark" : ""}`}>
      <div className="calendar-title">
        <button onClick={goToPreviousMonth}>◀</button>

        <div className="month-box">
          <h1>
            {currentDate.toLocaleString("en-US", { month: "long" })} {year}
          </h1>
        </div>

        <button onClick={goToNextMonth}>▶</button>

        <DatePicker
          selected={currentDate}
          onChange={(date) => {
            setCurrentDate(date);
            setSelectedDay(null);
            setEditTaskIndex(null);
            setEditTaskInput("");
            setOpenMenuIndex(null);
            setDateEditTaskId(null);
            setTempTaskDate(new Date());
          }}
          customInput={<button className="calendar-picker-btn">📅</button>}
          dateFormat="yyyy"
          showMonthYearPicker
          popperPlacement="bottom-end"
        />

        <button
          className="stats-btn"
          onClick={() => setShowStats(!showStats)}
          title="Show statistics"
        >
          📊
        </button>

        <button
          className="theme-btn"
          onClick={() => setDarkMode(!darkMode)}
          title="Toggle theme"
        >
          {darkMode ? "☀️" : "🌙"}
        </button>
      </div>

      {showStats && (
        <div className="stats-panel">
          <div className="stats-header">
            <h2>
              Task Statistics -{" "}
              {currentDate.toLocaleString("en-US", { month: "long" })} {year}
            </h2>

            <div className="stats-toggle">
              <button
                className={statsFilter === "active" ? "active-stats-filter" : ""}
                onClick={() => setStatsFilter("active")}
              >
                Active only
              </button>

              <button
                className={statsFilter === "completed" ? "active-stats-filter" : ""}
                onClick={() => setStatsFilter("completed")}
              >
                Completed only
              </button>

              <button
                className={statsFilter === "all" ? "active-stats-filter" : ""}
                onClick={() => setStatsFilter("all")}
              >
                All tasks
              </button>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="tasks" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className={`main-layout ${selectedDay ? "panel-open" : ""}`}>
        <div className="calendar-section">
          <div className="task-input-bar">
            <div className="selected-date-text">
              {selectedDay
                ? `Selected: ${selectedDay} / ${month + 1} / ${year}`
                : "Select a day to add a task"}
            </div>

            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  addTask();
                }
              }}
              placeholder="Enter a task..."
            />

            <button onClick={addTask}>Add Task</button>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="priority-select"
            >
              <option value="high">High 🔴</option>
              <option value="medium">Medium 🟡</option>
              <option value="low">Low 🟢</option>
            </select>
          </div>

          <div className="calendar-grid">
            {daysOfWeek.map((day) => (
              <div key={day} className="calendar-header">
                {day}
              </div>
            ))}

            {calendarDays.map((day, index) => {
              const dayTasks = tasks.filter(
                (task) =>
                  task.year === year &&
                  task.month === month &&
                  task.day === day
              )
              .sort((a, b) => {
                const priorityOrder = {
                  high: 0,
                  medium: 1,
                  low: 2,
                };

                // 1. Ưu tiên task chưa complete
                if (a.completed !== b.completed) {
                  return Number(a.completed) - Number(b.completed);
                }

                // 2. Nếu cùng trạng thái → sort theo priority
                return priorityOrder[a.priority] - priorityOrder[b.priority];
              });

              return (
                <div
                  key={index}
                  className={`calendar-cell ${
                    selectedDay === day ? "selected-day" : ""
                  }${dragOverDay === day ? "drag-over-day" : ""}`}
                  onClick={() => {
                    if (day) {
                      setSelectedDay(day);
                      setEditTaskIndex(null);
                      setEditTaskInput("");
                      setOpenMenuIndex(null);
                    }
                  }}
                  onDragOver={(e) =>{
                    e.preventDefault();
                    if (day) setDragOverDay(day);
                  }}
                  onDragLeave={() => setDragOverDay(null)}
                  onDrop={() => {
                    if (day) handleDropTask(day);
                    setDragOverDay(null);
                  }}
                >
                  {day && <div className="day-number">{day}</div>}

                  {dayTasks.slice(0, 2).map((task) => (
                    <div
                      key={task.id}
                      className={`task-item priority-${task.priority} ${
                        task.completed ? "completed-task" : ""
                      }`}
                      draggable
                      onDragStart={() => handleDragStart(task.id)}
                      onDragEnd={handleDragEnd}
                    >
                      {task.text}
                    </div>
                  ))}

                  {dayTasks.length > 2 && (
                    <div className="more-tasks">+{dayTasks.length - 2} more</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {selectedDay && (
          <div className="task-detail-panel">
            <div className="panel-header">
              <h2>
                Tasks for {selectedDay} / {month + 1} / {year}
              </h2>

              <div className="task-controls">
                <input
                  type="text"
                  placeholder="Search task..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />

                <div className="filter-buttons">
                  <button
                    className={filterStatus === "all" ? "active-filter" : ""}
                    onClick={() => setFilterStatus("all")}
                  >
                    All
                  </button>

                  <button
                    className={filterStatus === "active" ? "active-filter" : ""}
                    onClick={() => setFilterStatus("active")}
                  >
                    Active
                  </button>

                  <button
                    className={filterStatus === "completed" ? "active-filter" : ""}
                    onClick={() => setFilterStatus("completed")}
                  >
                    Completed
                  </button>
                </div>
              </div>

              <button className="close-panel-btn" onClick={closePanel}>
                ×
              </button>
            </div>

            {selectedDateTasks.length === 0 ? (
              <p className="empty-text">No tasks for this day.</p>
            ) : (
              filteredTasks.map((task, index) => (
                <div 
                  key={task.id} 
                  className="detail-task-card"
                  draggable
                  onDragStart={() => handleDragStart(task.id)}
                  onDragEnd={handleDragEnd} >
                  {editTaskIndex === index ? (
                    <>
                      <input
                        type="text"
                        value={editTaskInput}
                        onChange={(e) => setEditTaskInput(e.target.value)}
                        className="edit-task-input"
                      />

                      <div className="detail-buttons">
                        <button
                          onClick={() => {
                            saveEditTask(task.id);
                            setOpenMenuIndex(null);
                          }}
                        >
                          Save
                        </button>

                        <button
                          className="cancel-btn"
                          onClick={() => {
                            setEditTaskIndex(null);
                            setEditTaskInput("");
                            setOpenMenuIndex(null);
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="task-row">
                      <div
                        className={`detail-task-text ${
                          task.completed ? "completed-task" : ""
                        }`}
                      >
                        <span className={`priority-dot priority-${task.priority}`}></span>
                        {task.text}
                      </div>

                      <div className="task-menu-wrapper">
                        <button
                          className="menu-btn"
                          onClick={() =>
                            setOpenMenuIndex(
                              openMenuIndex === index ? null : index
                            )
                          }
                        >
                          ⋯
                        </button>

                        {openMenuIndex === index && (
                          <div className="task-dropdown">
                            <select
                              value={task.priority}
                              onChange={(e) =>
                                updateTaskPriority(task.id, e.target.value)
                              }
                            >
                              <option value="high">High 🔴</option>
                              <option value="medium">Medium 🟡</option>
                              <option value="low">Low 🟢</option>
                            </select>
                            <button
                              onClick={() => {
                                toggleTaskComplete(task.id);
                                setOpenMenuIndex(null);
                              }}
                            >
                              {task.completed ? "Undo" : "Complete"}
                            </button>

                            <button
                              onClick={() => {
                                startEditTask(index, task.text);
                                setOpenMenuIndex(null);
                              }}
                            >
                              Edit
                            </button>

                            <button
                              onClick={() => {
                                startChangeTaskDate(task);
                                setOpenMenuIndex(null);
                              }}
                            >
                              Change Date
                            </button>

                            <button
                              className="dropdown-delete"
                              onClick={() => {
                                deleteTask(task.id);
                                setOpenMenuIndex(null);
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {dateEditTaskId === task.id && (
                    <div className="change-date-box">
                      <DatePicker
                        selected={tempTaskDate}
                        onChange={(date) => setTempTaskDate(date)}
                        inline
                      />

                      <div className="change-date-actions">
                        <button onClick={() => saveTaskDate(task.id)}>Save Date</button>
                        <button className="cancel-btn" onClick={cancelChangeTaskDate}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}


                </div>

              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;