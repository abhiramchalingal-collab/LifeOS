import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BarChart3, CalendarDays, Check, CheckCheck,
  ChevronDown, CircleHelp, Clock3, Command, Coffee, Flame, LayoutDashboard,
  ListTodo, Menu, MoreHorizontal, Plus, Search, Settings2, Sparkles, Target,
  TrendingUp, Wallet, X, Zap, Sun, Moon
} from "lucide-react";

const initialTasks = [
  { id: 1, title: "Review project proposal", category: "Work", time: "09:30", done: true, priority: "High" },
  { id: 2, title: "Prepare weekly presentation", category: "Work", time: "11:00", done: false, priority: "High" },
  { id: 3, title: "Go for a 30-minute walk", category: "Personal", time: "16:30", done: false, priority: "Medium" },
  { id: 4, title: "Read 20 pages", category: "Growth", time: "20:00", done: false, priority: "Low" }
];
const initialHabits = [
  { id: 1, name: "Morning workout", icon: "🏃", streak: 8, done: true },
  { id: 2, name: "Read for 20 minutes", icon: "📚", streak: 12, done: false },
  { id: 3, name: "Drink 2L water", icon: "💧", streak: 5, done: true },
  { id: 4, name: "No screen before bed", icon: "🌙", streak: 3, done: false }
];
const initialExpenses = [
  { id: 1, title: "Coffee & breakfast", category: "Food", amount: 180 },
  { id: 2, title: "Metro card recharge", category: "Transport", amount: 500 },
  { id: 3, title: "Notebook", category: "Shopping", amount: 240 }
];
const readStore = (key, fallback) => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
};
const todayLabel = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date());

function App() {
  const [activeNav, setActiveNav] = useState("Overview");
  const [theme, setTheme] = useState(() => readStore("lifeos-theme", "light"));
  const [tasks, setTasks] = useState(() => readStore("lifeos-tasks", initialTasks));
  const [habits, setHabits] = useState(() => readStore("lifeos-habits", initialHabits));
  const [expenses, setExpenses] = useState(() => readStore("lifeos-expenses", initialExpenses));
  const [query, setQuery] = useState("");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [newTask, setNewTask] = useState("");
  const [newExpense, setNewExpense] = useState({ title: "", amount: "" });
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [toast, setToast] = useState("");
  const importInput = useRef(null);

  useEffect(() => { try { localStorage.setItem("lifeos-theme", JSON.stringify(theme)); } catch {} }, [theme]);
  useEffect(() => { try { localStorage.setItem("lifeos-tasks", JSON.stringify(tasks)); } catch { setToast("Could not save tasks in this browser"); } }, [tasks]);
  useEffect(() => { try { localStorage.setItem("lifeos-habits", JSON.stringify(habits)); } catch { setToast("Could not save habits in this browser"); } }, [habits]);
  useEffect(() => { try { localStorage.setItem("lifeos-expenses", JSON.stringify(expenses)); } catch { setToast("Could not save expenses in this browser"); } }, [expenses]);
  useEffect(() => {
    if (!focusRunning) return;
    const timer = setInterval(() => setFocusSeconds(s => {
      if (s <= 1) { setFocusRunning(false); setToast("Focus session complete. Nice work!"); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(timer);
  }, [focusRunning]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const completed = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const spend = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const filteredTasks = useMemo(() => tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase())), [tasks, query]);
  const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const toggleTask = id => setTasks(items => items.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const toggleHabit = id => setHabits(items => items.map(h => h.id === id ? { ...h, done: !h.done } : h));
  const editTask = task => { const title = window.prompt("Edit task", task.title); if (title === null) return; if (!title.trim()) { setToast("Task title cannot be empty"); return; } setTasks(items => items.map(t => t.id === task.id ? { ...t, title: title.trim() } : t)); setToast("Task updated"); };
  const deleteTask = id => { if (!window.confirm("Delete this task?")) return; setTasks(items => items.filter(t => t.id !== id)); setToast("Task deleted"); };
  const addHabit = () => { const name = window.prompt("Name your new daily habit"); if (!name || !name.trim()) return; setHabits(items => [...items, { id: Date.now(), name: name.trim(), icon: "✨", streak: 0, done: false }]); setToast("Habit added"); };
  const deleteHabit = id => { if (!window.confirm("Delete this habit?")) return; setHabits(items => items.filter(h => h.id !== id)); setToast("Habit deleted"); };
  const deleteExpense = id => { if (!window.confirm("Delete this expense?")) return; setExpenses(items => items.filter(x => x.id !== id)); setToast("Expense deleted"); };
  const exportData = () => { const payload = { app: "LifeOS", version: 2, exportedAt: new Date().toISOString(), tasks, habits, expenses, theme }; const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `lifeos-backup-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url); setToast("Backup exported"); };
  const importData = async event => { const file = event.target.files?.[0]; if (!file) return; try { const data = JSON.parse(await file.text()); if (!Array.isArray(data.tasks) || !Array.isArray(data.habits) || !Array.isArray(data.expenses)) throw new Error("Invalid backup"); if (!window.confirm("Import this backup? It will replace your current tasks, habits and expenses.")) return; setTasks(data.tasks); setHabits(data.habits); setExpenses(data.expenses); if (data.theme === "dark" || data.theme === "light") setTheme(data.theme); setToast("Backup imported successfully"); } catch { setToast("Import failed: choose a valid LifeOS backup"); } finally { event.target.value = ""; } };
  const addTask = e => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks(items => [...items, { id: Date.now(), title: newTask.trim(), category: "Personal", time: "Anytime", done: false, priority: "Medium" }]);
    setNewTask(""); setShowTaskForm(false); setToast("Task added");
  };
  const addExpense = e => {
    e.preventDefault();
    if (!newExpense.title.trim() || Number(newExpense.amount) <= 0) return;
    const category = window.prompt("Expense category (Food, Transport, Shopping, Bills, Other)", "Other") || "Other";
    setExpenses(items => [...items, { id: Date.now(), title: newExpense.title.trim(), category: category.trim() || "Other", amount: Number(newExpense.amount), date: new Date().toISOString() }]);
    setNewExpense({ title: "", amount: "" }); setShowExpenseForm(false); setToast("Expense added");
  };
  const navItems = [
    { label: "Overview", icon: LayoutDashboard }, { label: "My Tasks", icon: ListTodo },
    { label: "Habits", icon: Activity }, { label: "Focus", icon: Clock3 }, { label: "Expenses", icon: Wallet }, { label: "Analytics", icon: BarChart3 }
  ];

  return <div className={`app-shell ${theme === "dark" ? "dark-theme" : ""}`} data-theme={theme}>
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>life<span className="brand-accent">os</span></span></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{navItems.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${activeNav === label ? "active" : ""}`} onClick={() => setActiveNav(label)}><Icon size={18}/><span>{label}</span>{label === "My Tasks" && <span className="nav-count">{tasks.filter(t => !t.done).length}</span>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="upgrade-card"><div className="upgrade-icon"><Zap size={17}/></div><strong>Make space for what matters.</strong><p>Your day, with a little more intention.</p><button onClick={() => setToast("You're already on your LifeOS journey!")}>Explore tips <ArrowUpRight size={14}/></button></div>
        <button className={`nav-item ${activeNav === "Settings" ? "active" : "muted"}`} onClick={() => setActiveNav("Settings")}><Settings2 size={18}/>Settings</button>
        <div className="profile"><div className="avatar">A</div><div><strong>Abhiram</strong><small>Personal workspace</small></div><MoreHorizontal size={18} className="profile-more"/></div>
      </div>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="breadcrumb"><span>Workspace</span><span className="slash">/</span><strong>{activeNav}</strong></div>
        <div className="top-actions"><div className="search-box"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tasks..."/><kbd>⌘ K</kbd></div><button className="icon-button" aria-label="Toggle colour theme" title="Toggle colour theme" onClick={() => setTheme(t => t === "light" ? "dark" : "light")}>{theme === "light" ? <Moon size={18}/> : <Sun size={18}/>}</button><button className="icon-button" aria-label="Help" onClick={() => setToast("Tip: check off tasks and habits as you go.")}><CircleHelp size={19}/></button><div className="top-avatar">A</div></div>
      </header>

      <div className="page">
        <section className="welcome-row">
          <div><div className="eyebrow"><span className="live-dot"/> YOUR PERSONAL COMMAND CENTRE</div><h1>{activeNav === "Overview" ? "Good morning, Abhiram" : activeNav}<span className="wave">✦</span></h1><p className="subheading">{activeNav === "Overview" ? "A fresh day is a fresh opportunity. Make it count." : "A little progress each day adds up to remarkable results."}</p></div>
          <div className="date-pill"><CalendarDays size={16}/>{todayLabel}</div>
        </section>

        {activeNav === "Overview" && <>
          <section className="stats-grid">
            <StatCard icon={CheckCheck} tint="lavender" label="Tasks completed" value={`${completed}/${tasks.length}`} detail={`${progress}% of today's tasks`} trend="+12%" />
            <StatCard icon={Flame} tint="peach" label="Habit streak" value={`${Math.max(0, ...habits.map(h => h.streak))} days`} detail="Your longest active streak" trend="On track" />
            <StatCard icon={Wallet} tint="mint" label="Today's spending" value={`₹${spend.toLocaleString("en-IN")}`} detail="Across tracked expenses" trend={<span className="neutral-trend">This month</span>} />
            <StatCard icon={Target} tint="blue" label="Daily focus" value="3.5 hrs" detail="Your target is 4 hours" trend="87%" />
          </section>
          <section className="content-grid">
            <div className="panel tasks-panel">
              <div className="panel-heading"><div><div className="section-kicker">STAY ON TRACK</div><h2>Today's tasks <span className="count-bubble">{tasks.filter(t => !t.done).length}</span></h2></div><button className="text-button" onClick={() => setActiveNav("My Tasks")}>View all <ArrowUpRight size={15}/></button></div>
              <div className="progress-line"><div className="progress-track"><span style={{width: `${progress}%`}}/></div><small>{progress}% complete</small></div>
              <div className="task-list">{filteredTasks.slice(0, 5).map(task => <TaskRow key={task.id} task={task} onToggle={toggleTask} onEdit={editTask} onDelete={deleteTask}/>)}</div>
              {showTaskForm ? <form className="inline-form" onSubmit={addTask}><input autoFocus value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="What needs to get done?"/><button className="primary-button" type="submit">Add</button><button type="button" className="cancel-button" onClick={() => setShowTaskForm(false)}><X size={17}/></button></form> : <button className="add-row" onClick={() => setShowTaskForm(true)}><Plus size={17}/> Add a task</button>}
            </div>

            <div className="panel habits-panel">
              <div className="panel-heading"><div><div className="section-kicker">SMALL STEPS, BIG CHANGE</div><h2>Daily habits</h2></div><button className="round-more" onClick={() => setActiveNav("Habits")}><MoreHorizontal size={19}/></button></div>
              <p className="panel-caption">Show up for the things that matter.</p>
              <div className="habit-list">{habits.slice(0, 4).map(h => <div className="habit-row" key={h.id}><div className="habit-emoji">{h.icon}</div><div className="habit-info"><strong>{h.name}</strong><small><Flame size={12}/> {h.streak} day streak</small></div><button className={`habit-check ${h.done ? "checked" : ""}`} onClick={() => toggleHabit(h.id)} aria-label={`Toggle ${h.name}`}>{h.done && <Check size={15}/>}</button></div>)}</div>
              <div className="habit-footer"><span>{habits.filter(h => h.done).length} of {habits.length} completed today</span><div className="mini-dots">{habits.map(h => <i key={h.id} className={h.done ? "filled" : ""}/>)}</div></div>
            </div>
          </section>
          <section className="bottom-grid">
            <div className="panel focus-card"><div className="focus-copy"><div className="section-kicker">PROTECT YOUR ATTENTION</div><h2>Time to focus.</h2><p>One thing at a time. You've got this.</p><button className="primary-button" onClick={() => {setActiveNav("Focus"); setFocusMode(true);}}>Start focus session <ArrowUpRight size={15}/></button></div><div className="timer-preview"><div className="timer-ring"><div><strong>25:00</strong><small>MINUTES</small></div></div><span><span className="timer-dot"/> READY WHEN YOU ARE</span></div></div>
            <div className="panel spending-panel"><div className="panel-heading"><div><div className="section-kicker">MONEY SNAPSHOT</div><h2>Recent spending</h2></div><button className="round-more" onClick={() => setActiveNav("Expenses")}><ArrowUpRight size={17}/></button></div><div className="spend-total"><strong>₹{spend.toLocaleString("en-IN")}</strong><span><ArrowDownRight size={14}/> Tracked today</span></div><div className="expense-bars">{["Food", "Transport", "Shopping"].map((cat, i) => { const val = expenses.filter(x => x.category === cat).reduce((s,x)=>s+x.amount,0); return <div className="expense-bar-row" key={cat}><span>{cat}</span><div className="bar-bg"><i style={{width: `${spend ? Math.max(5,val/spend*100) : 0}%`}}/></div><b>₹{val.toLocaleString("en-IN")}</b></div>; })}</div></div>
          </section>
        </>}

        {activeNav === "My Tasks" && <section className="panel full-panel"><div className="panel-heading"><div><div className="section-kicker">MAKE IT HAPPEN</div><h2>All tasks</h2></div><button className="primary-button" onClick={() => setShowTaskForm(true)}><Plus size={16}/> New task</button></div>{showTaskForm && <form className="inline-form" onSubmit={addTask}><input autoFocus value={newTask} onChange={e=>setNewTask(e.target.value)} placeholder="Add a task..."/><button className="primary-button">Add task</button><button type="button" className="cancel-button" onClick={()=>setShowTaskForm(false)}><X size={17}/></button></form>}<div className="task-list large-list">{filteredTasks.map(t=><TaskRow key={t.id} task={t} onToggle={toggleTask} onEdit={editTask} onDelete={deleteTask}/>)}</div>{!filteredTasks.length && <p className="empty-state">No tasks found. Try another search or add a task.</p>}</section>}
        {activeNav === "Habits" && <section className="panel full-panel"><div className="panel-heading"><div><div className="section-kicker">CONSISTENCY OVER INTENSITY</div><h2>Your daily habits</h2></div><button className="primary-button" onClick={addHabit}><Plus size={16}/> Add habit</button></div><div className="panel-caption">{habits.filter(h=>h.done).length}/{habits.length} completed today</div><div className="habit-list large-list">{habits.map(h=><div className="habit-row" key={h.id}><div className="habit-emoji">{h.icon}</div><div className="habit-info"><strong>{h.name}</strong><small><Flame size={12}/> {h.streak} day streak</small></div><button className={`habit-check ${h.done?"checked":""}`} onClick={()=>toggleHabit(h.id)}>{h.done?<Check size={15}/>:"Mark done"}</button><button className="row-more" aria-label={`Delete ${h.name}`} title="Delete habit" onClick={()=>deleteHabit(h.id)}><X size={15}/></button></div>)}</div></section>}
        {activeNav === "Focus" && <section className="panel focus-page"><div className="section-kicker">DEEP WORK MODE</div><h2>Give one thing your full attention.</h2><p className="panel-caption">Silence the noise. Make meaningful progress.</p><div className="big-timer"><div className="timer-ring large-ring"><div><strong>{formatTime(focusSeconds)}</strong><small>{focusRunning?"FOCUSING":"FOCUS SESSION"}</small></div></div></div><div className="timer-controls"><button className="primary-button" onClick={()=>{if(focusSeconds===0)setFocusSeconds(1500);setFocusRunning(!focusRunning);}}>{focusRunning?"Pause session":"Start focusing"}</button><button className="secondary-button" onClick={()=>{setFocusRunning(false);setFocusSeconds(1500);}}>Reset 25 min</button></div><div className="focus-note"><Coffee size={17}/> Take a short break when your session is complete.</div></section>}
        {activeNav === "Expenses" && <section className="panel full-panel"><div className="panel-heading"><div><div className="section-kicker">BE MINDFUL WITH MONEY</div><h2>Expense tracker</h2></div><button className="primary-button" onClick={()=>setShowExpenseForm(true)}><Plus size={16}/> Add expense</button></div><div className="expense-summary"><span>Total tracked</span><strong>₹{spend.toLocaleString("en-IN")}</strong></div>{showExpenseForm && <form className="inline-form" onSubmit={addExpense}><input autoFocus value={newExpense.title} onChange={e=>setNewExpense({...newExpense,title:e.target.value})} placeholder="Expense name"/><input type="number" min="1" value={newExpense.amount} onChange={e=>setNewExpense({...newExpense,amount:e.target.value})} placeholder="Amount (₹)"/><button className="primary-button">Save</button><button type="button" className="cancel-button" onClick={()=>setShowExpenseForm(false)}><X size={17}/></button></form>}<div className="expense-table">{expenses.map(x=><div className="expense-entry" key={x.id}><div className="expense-symbol"><Wallet size={17}/></div><div><strong>{x.title}</strong><small>{x.category}</small></div><b>₹{Number(x.amount).toLocaleString("en-IN")}</b><button className="row-more" aria-label={`Delete ${x.title}`} title="Delete expense" onClick={()=>deleteExpense(x.id)}><X size={15}/></button></div>)}</div>{!expenses.length&&<p className="empty-state">No expenses yet. Add your first expense.</p>}</section>}
        {activeNav === "Settings" && <section className="panel full-panel"><div className="section-kicker">YOUR DATA, YOUR CONTROL</div><h2>Backup & restore</h2><p className="panel-caption">Your information is stored in this browser. Export a backup regularly so you can move it to another device or restore it later.</p><div className="timer-controls"><button className="primary-button" onClick={exportData}><ArrowUpRight size={16}/> Export backup</button><button className="secondary-button" onClick={() => importInput.current?.click()}>Import backup</button><input ref={importInput} type="file" accept="application/json,.json" style={{display:"none"}} onChange={importData}/></div><div className="focus-note"><Check size={16}/> Tasks, habits, expenses and theme are included in the backup.</div><div className="panel-caption">Privacy note: backups are downloaded to your device. LifeOS does not upload them to a server.</div></section>}
        {activeNav === "Analytics" && <section className="analytics-layout">
          <div className="stats-grid analytics-stats">
            <StatCard icon={CheckCheck} tint="lavender" label="Task completion" value={`${progress}%`} detail={`${completed} of ${tasks.length} tasks complete`} trend="All tasks" />
            <StatCard icon={Activity} tint="mint" label="Habits completed" value={`${habits.filter(h => h.done).length}/${habits.length}`} detail="Today's habit check-in" trend="Today" />
            <StatCard icon={Wallet} tint="peach" label="Total spending" value={`₹${spend.toLocaleString("en-IN")}`} detail={`${expenses.length} recorded expenses`} trend="Tracked" />
            <StatCard icon={Target} tint="blue" label="Open tasks" value={tasks.filter(t => !t.done).length} detail="Still on your list" trend="To do" />
          </div>
          <div className="panel analytics-panel"><div className="panel-heading"><div><div className="section-kicker">YOUR WORKLOAD</div><h2>Task progress</h2></div><span className="date-pill">Current tasks</span></div><div className="analytics-progress"><div className="analytics-progress-fill" style={{width:`${progress}%`}}/></div><div className="analytics-legend"><span><i className="legend-done"/>Completed ({completed})</span><span><i className="legend-open"/>Remaining ({tasks.length-completed})</span><strong>{progress}%</strong></div></div>
          <div className="panel analytics-panel"><div className="section-kicker">SPENDING BREAKDOWN</div><h2>Expenses by category</h2><div className="category-chart">{[...new Set(expenses.map(e=>e.category))].map(cat=>{const total=expenses.filter(e=>e.category===cat).reduce((sum,e)=>sum+Number(e.amount||0),0);return <div className="category-chart-row" key={cat}><span>{cat}</span><div className="bar-bg"><i style={{width:`${spend ? total/spend*100 : 0}%`}}/></div><b>₹{total.toLocaleString("en-IN")}</b></div>})}{!expenses.length&&<p className="empty-state">Add expenses to see your category breakdown.</p>}</div></div>
          <div className="panel analytics-panel"><div className="section-kicker">DAILY CONSISTENCY</div><h2>Habit check-in</h2><div className="habit-analytics">{habits.map(h=><div key={h.id}><span>{h.icon} {h.name}</span><b className={h.done?"analytics-complete":"analytics-pending"}>{h.done?"Completed":"Not yet"}</b></div>)}</div></div>
        </section>}
      </div>
      <footer className="footer"><span>Made for a more intentional day.</span><span>LifeOS <i>•</i> Your space to thrive</span></footer>
    </main>
    {toast && <div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}

function StatCard({icon: Icon,tint,label,value,detail,trend}) {
  return <div className="stat-card"><div className="stat-top"><div className={`stat-icon ${tint}`}><Icon size={18}/></div><span className="stat-trend">{trend}</span></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-detail">{detail}</div></div>;
}
function TaskRow({task,onToggle,onEdit,onDelete}) {
  return <div className={`task-row ${task.done?"task-done":""}`}><button className={`task-check ${task.done?"checked":""}`} onClick={()=>onToggle(task.id)} aria-label={`Toggle ${task.title}`}>{task.done&&<Check size={14}/>}</button><div className="task-main"><strong>{task.title}</strong><small><span className={`category-dot ${(task.category || "Personal").toLowerCase()}`}/>{task.category || "Personal"}<span className="task-separator">·</span><Clock3 size={12}/>{task.time || "Anytime"}</small></div><span className={`priority ${(task.priority || "Medium").toLowerCase()}`}>{task.priority || "Medium"}</span><button className="row-more" aria-label={`Edit ${task.title}`} title="Edit task" onClick={()=>onEdit(task)}><Settings2 size={15}/></button><button className="row-more" aria-label={`Delete ${task.title}`} title="Delete task" onClick={()=>onDelete(task.id)}><X size={15}/></button></div>;
}
export default App;
