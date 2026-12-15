# 2NC Command Center — Offline v1.1 (Modern Interface)

This branch contains a **local-file, no-login** edition of Command Center for testing on a company-approved Windows workstation. It is intentionally separate from `main`, which remains the online production code.

## Installation

1. Download this branch as a ZIP from GitHub.
2. Right-click the ZIP and choose **Extract All**. **Do not open `index.html` from inside the ZIP preview**.
3. Keep the entire extracted folder together, including `assets/`, `app.js`, `offline.js`, `modern.js`, `styles.css` and `modern.css`.
4. Double-click `index.html` to open it in Microsoft Edge or Chrome. No network access or login is necessary for the local features.
5. On a fresh installation, the workspace starts as Store 2102 with no sample associates, schedules or historical results. **Previous v1.0 test data may still appear if your browser uses the same local-storage origin.** To erase it, choose **J menu → Start a clean Store 2102 workspace**. The app offers a backup download before resetting.

## What's new

- Responsive modern dark interface following the My Day, Results and Weekly screen design.
- Local My Day tasks: add, check off, remove, and filter assigned tasks.
- Modern views read directly from the existing local Store Operations state.
- An **All tools** menu retains the detailed schedules, goals, results entry, communication logs, print agenda, midday report, nightly report and period reports.
- No login or cloud synchronization; data is saved in the local browser.
- **Export data backup** and **Restore data backup** use JSON files.

## Important limitations

- Browser `file://` storage behavior varies by browser and local file location. Moving folders or changing browsers can make existing saved data appear absent. **Export a backup before moving or updating files**.
- There is no automatic synchronization with the iPhone app or the live website; this edition reproduces its visual pattern and works independently.
- This version has no live Qlik, cloud, or online weather access.
- Only use actual employee or company information if company policy allows local storage on the workstation. **No login means anyone using that browser profile can access the data.**
- This is a developmental offline build. Verify editing, exporting, restoring, printing and reopening before relying on it for store operations.

## Quick smoke test

1. Open `index.html` and confirm the dark My Day interface and bottom navigation appear.
2. Add a task, check it off, close the tab, then reopen it. Confirm the task remains.
3. Open **Tools → Store setup**, enter a *non-sensitive test change*, save, and return to My Day.
4. Export a backup, then confirm that the JSON file actually downloads to the permitted location.
5. Restore that backup and verify your task and test changes are present.
6. Test the full schedule, Results, Weekly, and print preview.

## Release scope

Source: `JonnyLost/2nc-store-operations-dashboard`, branch `offline-command-center-v1.1`.

The online `main` branch was not altered by this offline update.
