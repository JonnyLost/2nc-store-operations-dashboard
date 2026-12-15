/* 2NC Command Center Offline v1.1 — modern presentation layer.
   Uses the original app state, reporting pages and local storage. No network calls. */
(function () {
  "use strict";
  var api = window.StoreOpsApp;
  if (!api) { console.error("Command Center: original application unavailable."); return; }
  document.body.classList.add("modern-offline");
  var view = "myday";
  var selectedDate = "";
  var taskFilter = "me";
  var tools = [
    ["setup", "Store Setup"], ["goals", "Budgets & Goals"], ["schedule", "Full Schedule"],
    ["results", "Daily Results Entry"], ["agenda", "Print Agenda"], ["nightly", "Nightly Report"],
    ["midday", "Midday Report"], ["communications", "Communication Log"],
    ["periods", "End-of-Period Reports"]
  ];
  var root = document.createElement("div");
  root.id = "modern-root";
  root.innerHTML =
    '<header class="m-header"><div class="m-header-inner">' +
      '<div class="m-header-top"><div class="m-brand">' +
        '<img class="m-logo" src="assets/icon/store-ops-icon.svg" alt="Command Center">' +
        '<div><div class="m-brand-name">Command Center</div><div class="m-brand-sub">Store 2102 · <span id="m-subtitle">My Day</span></div></div>' +
      '</div><button type="button" class="m-avatar" data-modern="menu" title="Offline settings" aria-label="Open offline settings">J</button></div>' +
      '<div class="m-meta" id="m-meta"></div>' +
    '</div></header>' +
    '<div class="m-menu" id="m-menu" hidden>' +
      '<button type="button" data-modern="backup">Export data backup</button>' +
      '<button type="button" data-modern="restore">Restore data backup</button>' +
      '<button type="button" data-modern="tools">All management tools</button>' +
      '<button type="button" data-modern="settings">Store settings</button>' +
      '<button type="button" data-modern="fresh">Start a clean Store 2102 workspace</button>' +
      '<span class="m-small" style="padding:9px">Offline — local data only. No login or sync.</span>' +
    '</div>' +
    '<div class="m-tool-banner" id="modern-tool-banner">' +
      '<strong id="m-tool-title">Management tools</strong>' +
      '<button type="button" class="m-button" data-modern="return">Back to dashboard</button>' +
    '</div>' +
    '<div id="modern-view"><div class="m-layout"><div id="m-content"></div>' +
      '<p class="m-offline-hint">OFFLINE EDITION · Data stays in this browser · Export backups regularly</p>' +
    '</div></div>' +
    '<nav class="m-nav" aria-label="Main navigation">' +
      '<button type="button" data-tab="results" aria-label="Results"><svg viewBox="0 0 24 24"><path d="M4 20V12M10 20V4M16 20v-9M22 20v-6M2 21h21"/></svg><span>Results</span></button>' +
      '<button type="button" data-tab="myday" aria-label="My Day"><svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="19" rx="3"/><path d="m8 9 1.5 1.5L12 8m-4 7 1.5 1.5L12 14m2-4h3m-3 6h3"/></svg><span>My Day</span></button>' +
      '<button type="button" data-tab="weekly" aria-label="Weekly"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 10h18m-14 4h3m4 0h3m-10 4h3"/></svg><span>Weekly</span></button>' +
      '<button type="button" data-modern="tools" aria-label="All tools"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg><span>Tools</span></button>' +
    '</nav>' +
    '<dialog class="m-dialog" id="m-task-dialog"><form method="dialog" id="m-task-form">' +
      '<h2>Add task</h2><label>Task description<input id="m-task-title" type="text" maxlength="160" required placeholder="What needs to get done?"></label>' +
      '<label>Due date<input id="m-task-date" type="date" required></label>' +
      '<label>Assigned to<select id="m-task-owner"><option value="Jonathon">Jonathon (me)</option></select></label>' +
      '<div class="m-dialog-actions"><button type="button" class="m-button" data-modern="cancel-task">Cancel</button><button type="submit" class="m-button m-button-primary">Save task</button></div>' +
    '</form></dialog>';
  document.body.insertBefore(root, document.body.firstChild);
  var $ = function (s) { return root.querySelector(s); };
  function escapeText(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function localISO(date) {
    var d = date || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function prettyDate(iso, options) {
    if (!iso) return "No date";
    var d = new Date(iso + "T12:00:00");
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-US", options || { month: "short", day: "numeric", year: "numeric" });
  }
  function money(n) { return Number(n || 0).toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }); }
  function state() { return api.getState(); }
  function ensureDate(s) { return selectedDate || s.operatingDate || localISO(); }
  function theDay(s) {
    var date = ensureDate(s);
    var i = (s.budgets || []).findIndex(function (b) { return b.date === date; });
    return { date: date, index: i, budget: i >= 0 ? s.budgets[i] : null,
      shifts: i >= 0 ? (s.weeklySchedule[i] || []) : [] };
  }
  function save(s, msg) {
    api.replaceState(s, msg || "Saved locally.");
    render();
  }
  function card(eyebrow, title, content, more, className) {
    return '<section class="m-card ' + (className || "") + '">' +
      '<div class="m-card-head"><div><p class="m-eyebrow">' + escapeText(eyebrow) + '</p><h2>' + escapeText(title) + '</h2></div>' + (more || "") + '</div>' +
      content + '</section>';
  }
  function top(heading, dateLabel) {
    var title = heading === "My Day" ? "Jonathon’s<br>day" : heading;
    return '<div class="m-hero"><div><p class="m-eyebrow">Personal workspace</p><h1>' + title + '</h1></div>' +
      '<div><p class="m-eyebrow">Operating date</p><div class="m-date-box"><strong>' + escapeText(dateLabel) + '</strong></div></div></div>';
  }
  function buttons() {
    return '<div class="m-panel-actions">' +
      '<button type="button" class="m-button" data-modern="backup">Export backup</button>' +
      '<button type="button" class="m-button" data-modern="restore">Restore backup</button>' +
      '<button type="button" class="m-button" data-modern="tools">All tools</button></div>';
  }
  function myDay(s) {
    var day = theDay(s), tasks = (s.offlineTasks || []).filter(function (t) {
      return (!t.dueDate || t.dueDate === day.date) && (taskFilter !== "me" || t.assignedTo === "Jonathon");
    });
    var shifts = day.shifts.filter(function (shift) {
      return (shift.associate || "").toLowerCase() === String(s.store.gm || "Jonathon").toLowerCase();
    });
    var myShift = shifts.length ? shifts.map(function (shift) {
      return escapeText(shift.start + " – " + shift.end + " · " + shift.position);
    }).join("<br>") : '<span class="m-muted">Not scheduled</span>';
    var shiftContent = '<div class="m-shift-area"><div>' + (shifts.length ? myShift : "") + '</div>' +
      (shifts.length ? '' : '<p class="m-empty">You aren’t scheduled for this day.</p>') + '</div>' +
      '<button type="button" class="m-link" data-open-tool="schedule">View full schedule</button>';
    var taskRows = tasks.length ?
      '<div class="m-task-list">' + tasks.map(function (t) {
        return '<div class="m-task ' + (t.completed ? "done" : "") + '">' +
          '<input type="checkbox" data-complete-task="' + escapeText(t.id) + '" aria-label="Complete task" ' + (t.completed ? "checked" : "") + '>' +
          '<div class="m-task-text"><strong>' + escapeText(t.title) + '</strong><span class="m-small">' + escapeText(t.assignedTo || "Jonathon") + '</span></div>' +
          '<button type="button" class="m-task-delete" title="Remove task" aria-label="Remove task" data-delete-task="' + escapeText(t.id) + '">✕</button>' +
        '</div>';
      }).join("") + '</div>' : '<p class="m-empty">No tasks are assigned to you for this day.</p>';
    var taskFilterHtml = '<select class="m-filter" id="m-task-filter" aria-label="Filter tasks"><option value="me" ' +
      (taskFilter === "me" ? "selected" : "") + '>Assigned to me</option><option value="all" ' +
      (taskFilter === "all" ? "selected" : "") + '>All tasks</option></select>';
    var taskContent = '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:20px">' +
      '<span class="m-small" style="letter-spacing:.13em;text-transform:uppercase;font-weight:740">Show</span>' + taskFilterHtml + '</div>' +
      taskRows +
      '<button type="button" class="m-button m-button-primary m-button-wide" data-modern="add-task"><span class="m-plus">+</span><span><strong>Add task</strong><small>Create and assign a task</small></span></button>';
    var logs = (s.communications || []).filter(function (r) { return r.status !== "Resolved"; });
    var recentLogs = logs.slice().sort(function (a, b) { return (b.dateTime || "").localeCompare(a.dateTime || ""); }).slice(0, 3);
    var logContent = recentLogs.length ? recentLogs.map(function (l) {
      return '<div class="m-log"><div class="m-log-head"><span class="m-status">' + escapeText(l.status || "Open") +
        '</span><strong>' + escapeText(l.manager || "Manager") + '</strong></div><p>' + escapeText(l.notes || "(No notes)") +
        '</p><span class="m-small">' + escapeText((l.category || "General") + " · " + (l.dateTime || "").replace("T", " ")) + '</span></div>';
    }).join("") : '<div class="m-empty-card">No open communications.</div>';
    var summary = (logs.length === 1 ? "1 open" : logs.length + " open");
    var dateLabel = prettyDate(day.date);
    return top("My Day", dateLabel) + '<div class="m-grid">' +
      card("Schedule", "Your shift", shiftContent, '<span class="m-small">' + (shifts.length ? "Scheduled" : "Not scheduled") + '</span>', "m-half") +
      card("Task manager", "Tasks", taskContent, '<span class="m-small">' + tasks.length + ' of ' + (s.offlineTasks || []).length + '</span>', "m-half") +
      card("Manager log", "Communication", logContent + '<button class="m-link" type="button" data-open-tool="communications">Open communication log</button>', '<strong class="m-small">' + summary + '</strong>', "m-wide") +
    '</div>';
  }
  function results(s) {
    var day = theDay(s), results = s.results || {};
    var budget = day.budget ? Number(day.budget.budget || 0) : 0;
    var sales = Number(results.sales || 0);
    var loyaltyBase = Number(results.blankTransactions || 0);
    var loyalty = loyaltyBase > 0 ? (100 * Number(results.newSignups || 0) / loyaltyBase) : null;
    var buybackUnits = Number(results.receivedUnits || 0) - Number(results.nonRetailUnits || 0);
    var buyback = Number(results.usedUnitsSold || 0) > 0 ? buybackUnits / Number(results.usedUnitsSold || 0) : null;
    var tiles = [
      ["Sales", money(sales), budget ? "Goal " + money(budget) : "No sales goal entered"],
      ["Loyalty opportunity", loyalty == null ? "—" : loyalty.toFixed(1) + "%", "New sign-ups ÷ blank transactions"],
      ["Buyback ratio", buyback == null ? "—" : buyback.toFixed(2), "Shelvable units ÷ used units sold"]
    ];
    var content = '<div class="m-kpis">' + tiles.map(function (r) {
      return '<div class="m-kpi"><span>' + escapeText(r[0]) + '</span><strong>' + escapeText(r[1]) +
        '</strong><div class="m-small">' + escapeText(r[2]) + '</div></div>';
    }).join("") + '</div>' + '<p class="m-small" style="margin-top:18px">These are the locally entered values in the original Results workflow, not live Qlik figures.</p>' +
      '<button type="button" class="m-button m-button-primary" data-open-tool="results">Enter or update results</button>';
    return top("Results", prettyDate(day.date)) + '<div class="m-grid">' +
      card("Store 2102", "Daily results", content, "", "m-wide") +
      card("Reporting", "Management reports", '<p class="m-muted">Generate a midday report, nightly report, or printable agenda using the original reporting tools.</p>' +
      '<div class="m-panel-actions"><button type="button" class="m-button" data-open-tool="midday">Midday report</button>' +
      '<button type="button" class="m-button" data-open-tool="nightly">Nightly report</button>' +
      '<button type="button" class="m-button" data-open-tool="agenda">Print agenda</button></div>', "", "m-wide") +
    '</div>';
  }
  function weekly(s) {
    var dates = s.budgets || [], weeklyGoal = dates.reduce(function (sum, b) { return sum + Number(b.budget || 0); }, 0);
    var totalShifts = (s.weeklySchedule || []).reduce(function (sum, ss) { return sum + (ss || []).length; }, 0);
    var rows = dates.map(function (b, i) {
      var shifts = (s.weeklySchedule[i] || []).length;
      return '<tr><td class="m-week-day">' + escapeText(b.day || prettyDate(b.date)) + '</td><td>' + escapeText(prettyDate(b.date, { month: "short", day: "numeric" })) + '</td><td>' + shifts + '</td><td>' + money(b.budget) + '</td></tr>';
    }).join("");
    var table = '<div style="overflow-x:auto"><table class="m-table"><thead><tr><th>Day</th><th>Date</th><th>Shifts</th><th>Sales goal</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="m-panel-actions"><button class="m-button m-button-primary" type="button" data-open-tool="schedule">Edit full schedule</button>' +
      '<button class="m-button" type="button" data-open-tool="goals">Edit budgets & goals</button></div>';
    return top("Weekly", dates.length ? prettyDate(dates[0].date, { month: "short", day: "numeric" }) + " – " + prettyDate(dates[dates.length - 1].date, { month: "short", day: "numeric" }) : "This week") +
      '<div class="m-grid">' +
      card("Week at a glance", "Weekly plan", '<div class="m-kpis"><div class="m-kpi"><span>Sales goal</span><strong>' + money(weeklyGoal) +
      '</strong></div><div class="m-kpi"><span>Scheduled shifts</span><strong>' + totalShifts +
      '</strong></div><div class="m-kpi"><span>Fiscal week</span><strong>' + escapeText(s.fiscalWeek) + '</strong></div></div>' + table, "", "m-wide") +
      card("Management", "Plan & follow-up", '<p class="m-muted">The original planning, payroll, report snapshots, and schedule screens remain available.</p>' + buttons(), "", "m-wide") +
      '</div>';
  }
  function render() {
    if (document.body.classList.contains("modern-tool-mode")) return;
    var s = state(), day = ensureDate(s);
    $("#m-subtitle").textContent = view === "myday" ? "My Day" : view === "results" ? "Results" : "Weekly";
    var now = new Date();
    $("#m-meta").innerHTML = '<span>' + escapeText(now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })) + '</span>' +
      '<span>' + escapeText(now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })) + '</span><span>Dayton, OH</span><span>Offline</span>';
    $("#m-content").innerHTML = view === "results" ? results(s) : view === "weekly" ? weekly(s) : myDay(s);
    root.querySelectorAll("[data-tab]").forEach(function (tab) {
      if (tab.dataset.tab === view) tab.setAttribute("aria-current", "page"); else tab.removeAttribute("aria-current");
    });
  }
  function goToTool(id) {
    // Some original management pages are suppressed in Quick mode. Re-enable Full first.
    var savedState = state();
    if (savedState.dashboardMode === "quick") {
      var fullMode = document.querySelector('[data-dashboard-mode="full"]');
      if (fullMode) fullMode.click();
    }
    document.body.classList.add("modern-tool-mode");
    $("#m-menu").hidden = true;
    var nav = document.querySelector('.nav-link[data-page="' + id + '"]');
    if (nav) nav.click();
    $("#m-tool-title").textContent = (tools.find(function (t) { return t[0] === id; }) || ["", "Management tool"])[1];
    window.scrollTo(0, 0);
  }
  function backToDashboard() {
    document.body.classList.remove("modern-tool-mode");
    view = "myday";
    render(); window.scrollTo(0, 0);
  }
  function showTools() {
    $("#m-menu").hidden = false;
    $("#m-menu").innerHTML =
      '<button type="button" data-modern="backup">Export data backup</button>' +
      '<button type="button" data-modern="restore">Restore data backup</button>' +
      tools.map(function (t) { return '<button type="button" data-open-tool="' + t[0] + '">' + escapeText(t[1]) + '</button>'; }).join("") +
      '<button type="button" data-modern="close-menu">Close</button>';
  }
  root.addEventListener("click", function (event) {
    var tab = event.target.closest("[data-tab]");
    if (tab) { document.body.classList.remove("modern-tool-mode"); view = tab.dataset.tab; $("#m-menu").hidden = true; render(); window.scrollTo(0, 0); return; }
    var tool = event.target.closest("[data-open-tool]");
    if (tool) { goToTool(tool.dataset.openTool); return; }
    var complete = event.target.closest("[data-delete-task]");
    if (complete) {
      var st = state(); st.offlineTasks = (st.offlineTasks || []).filter(function (t) { return t.id !== complete.dataset.deleteTask; });
      save(st, "Task removed."); return;
    }
    var action = event.target.closest("[data-modern]");
    if (!action) return;
    var name = action.dataset.modern;
    if (name === "menu") { $("#m-menu").hidden = !$("#m-menu").hidden; return; }
    if (name === "close-menu") { $("#m-menu").hidden = true; return; }
    if (name === "tools") { showTools(); return; }
    if (name === "settings") { goToTool("setup"); return; }
    if (name === "fresh") {
      if (window.confirm("Replace all locally saved Command Center data with a new empty Store 2102 workspace? A backup will be downloaded first. This cannot be undone without restoring that file.")) {
        window.StoreOpsProduction.exportBackup(state());
        window.StoreOpsProduction.resetDemo(api);
        backToDashboard();
      }
      return;
    }
    if (name === "return") { backToDashboard(); return; }
    if (name === "backup") { $("#m-menu").hidden = true; window.StoreOpsProduction.exportBackup(state()); return; }
    if (name === "restore") { $("#m-menu").hidden = true; document.querySelector("#restore-backup-file").click(); return; }
    if (name === "add-task") { $("#m-task-date").value = ensureDate(state()); $("#m-task-dialog").showModal(); $("#m-task-title").focus(); return; }
    if (name === "cancel-task") { $("#m-task-dialog").close(); return; }
  });
  root.addEventListener("change", function (event) {
    if (event.target.matches("[data-complete-task]")) {
      var st = state(), task = (st.offlineTasks || []).find(function (t) { return t.id === event.target.dataset.completeTask; });
      if (task) { task.completed = event.target.checked; save(st, task.completed ? "Task completed." : "Task reopened."); }
    }
    if (event.target.matches("#m-task-filter")) { taskFilter = event.target.value; render(); }
  });
  $("#m-task-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var title = $("#m-task-title").value.trim(), due = $("#m-task-date").value;
    if (!title || !due) return;
    var st = state();
    st.offlineTasks = st.offlineTasks || [];
    st.offlineTasks.push({ id: String(Date.now()) + "-" + Math.random().toString(16).slice(2, 6),
      title: title, dueDate: due, assignedTo: $("#m-task-owner").value, completed: false });
    $("#m-task-dialog").close(); $("#m-task-form").reset(); save(st, "Task saved locally.");
  });
  // Legacy editor saves and JSON backup restores notify the modern cards immediately.
  window.addEventListener("storeops-state-changed", function () {
    if (!document.body.classList.contains("modern-tool-mode")) render();
  });
  // The legacy app owns backup restoration. Refresh the new view after it replaces state.
  var oldReplace = api.replaceState;
  api.replaceState = function () {
    oldReplace.apply(api, arguments);
    if (!document.body.classList.contains("modern-tool-mode")) render();
  };
  setInterval(function () {
    if (!document.body.classList.contains("modern-tool-mode")) {
      var meta = $("#m-meta");
      if (meta) render();
    }
  }, 60000);
  render();
})();
