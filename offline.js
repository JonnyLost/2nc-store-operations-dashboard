// Command Center standalone offline edition: no authentication, API calls or cloud sync.
(() => {
  "use strict";
  const KEY = "store-operations-production-v1";
  const pad = n => String(n).padStart(2, "0");
  const localDate = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());

  function cleanState(state) {
    const start = new Date(); start.setHours(12, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
    const anchor = new Date(2026, 6, 26, 12);
    const elapsedWeeks = Math.round((start.getTime() - anchor.getTime()) / 604800000);
    const weeksFromFY27 = 25 + elapsedWeeks;
    const fiscalYear = 2027 + Math.floor(weeksFromFY27 / 52);
    const fiscalWeek = ((weeksFromFY27 % 52) + 52) % 52 + 1;
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start); d.setDate(start.getDate() + i); return localDate(d);
    });
    const zeros = obj => Object.fromEntries(Object.keys(obj || {}).map(k => [k, typeof obj[k] === "number" ? 0 : {}]));
    return {
      ...state, fiscalYear, fiscalWeek,
      store: { number: "2102", name: "Dayton", gm: "Jonathon", weekStart: "Sunday" },
      operatingDate: localDate(new Date()),
      selectedScheduleDay: new Date().getDay(),
      associates: [],
      budgets: state.budgets.map((row, i) => ({
        ...row, date: dates[i], budget: 0, lastYear: 0, buybackGoal: 0,
        lyBuybackUnits: 0, lyBuybackRatio: 0, payrollBudget: 0,
        isHoliday: false, holidayName: "", holidayMultiplier: 1.5
      })),
      weeklySchedule: Array.from({ length: 7 }, () => []),
      priorities: [], teamMessage: "", results: zeros(state.results),
      actualHoursByDate: {}, beforeToday: zeros(state.beforeToday),
      contests: [], contestsEnabled: false, communications: [],
      reportSnapshots: [], dailyWorkflow: {}, weeks: {}, associateDaily: {},
      offlineTasks: [],
      nightly: { mod: "", wins: "", opportunities: "", followup: "", handoff: "" }
    };
  }
  function exportBackup(state) {
    const payload = { format: "2nc-command-center-offline", version: "1.1", exportedAt: new Date().toISOString(), state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Command-Center-2102-" + localDate(new Date()) + ".json";
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function init(app) {
    // Only fresh installations start clean. Never overwrite data saved by an earlier edition.
    if (!localStorage.getItem(KEY)) app.replaceState(cleanState(app.getState()), "Ready for local setup.");
    const status = document.querySelector("#sync-status-title");
    const detail = document.querySelector("#sync-status-detail");
    if (status) status.textContent = "Offline edition";
    if (detail) detail.textContent = "Saved only in this browser";
    const note = document.querySelector("#environment-note");
    if (note) note.innerHTML = "<strong>Offline edition:</strong> this copy does not sync. Export a backup regularly. Only store work data here if company IT permits it.";
    const oldCloud = document.querySelector("#last-cloud-backup");
    if (oldCloud) oldCloud.textContent = "Local backups are portable JSON files. Save them to an approved location.";
    document.querySelectorAll("#cloud-backup, #dialog-cloud-backup, #account-menu").forEach(el => { el.hidden = true; el.style.display = "none"; });
    const gate = document.querySelector("#auth-gate"); if (gate) gate.hidden = true;
  }
  window.StoreOpsProduction = {
    init, queueSave() {}, exportBackup,
    createCloudBackup() { alert("Cloud backups are not part of the offline edition."); },
    openAccount() { alert("No sign-in is required for the offline edition."); },
    resetDemo(app) { app.replaceState(cleanState(app.getState()), "Fresh Store 2102 workspace created."); }
  };
})();
