// Standalone offline adapter. No network or authentication.
(() => {
  const STORE_KEY = "store-operations-production-v1";
  function exportBackup(state) {
    const payload = { format: "2nc-command-center-offline", version: 1, exportedAt: new Date().toISOString(), state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "2NC-Command-Center-Backup-" + new Date().toISOString().slice(0,10) + ".json";
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function init(app) {
    const status = document.querySelector("#sync-status-title");
    const detail = document.querySelector("#sync-status-detail");
    if (status) status.textContent = "Offline edition";
    if (detail) detail.textContent = "Saved in this browser only";
    const gate = document.querySelector("#auth-gate");
    if (gate) gate.hidden = true;
    const note = document.querySelector("#production-note");
    if (note) note.textContent = "Offline edition: use Export backup regularly. Data stays on this computer.";
    const restore = document.querySelector("#restore-backup-file");
    if (restore) restore.addEventListener("change", async () => {
      const file = restore.files?.[0]; if (!file) return;
      try {
        const data = JSON.parse(await file.text());
        const state = data.state || data;
        if (!state || typeof state !== "object" || Array.isArray(state) || !state.store || !state.weeklySchedule) throw new Error("Not a compatible Command Center backup.");
        if (!confirm("Replace all locally saved Command Center data with this backup?")) return;
        app.replaceState(state, "Backup restored locally.");
      } catch(e) { app.showToast(e.message || "Could not restore backup."); }
      finally { restore.value = ""; }
    });
    document.querySelectorAll("#cloud-backup, #dialog-cloud-backup").forEach(el => el.hidden = true);
    const account = document.querySelector("#account-button");
    if (account) account.hidden = true;
  }
  window.StoreOpsProduction = { init, queueSave: () => {}, exportBackup, createCloudBackup: () => alert("Cloud backups are unavailable in the offline edition."), openAccount: () => alert("Offline edition: no account required.") };
})();
