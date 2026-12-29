# MantisX Trace Analyzer

Also reads SCATT Expert exports (`.scatt-expert`) and compares them with MantisX when both were recorded together.

Single-file, offline viewer and analyzer for MantisX dry-fire / live-fire session data.
No install, no server, no network: open `mantis-analyzer.html` in any modern browser.

## Use
1. Open `mantis-analyzer.html`.
2. Click **Load files…** to open MantisX JSON and/or SCATT `.scatt-expert` files (several at once is fine), or click **Load Example** to try it with sample data (90 dry-fire shots from 7 sessions, Feb 17–25 2026, also in `example-data.json`), or click **Load JSON...** (or drag files onto the page) and pick a traces file. Several files can be loaded; sessions are merged by session id.
3. Tabs:
   - **Overview**: metrics over time (by shot, date or session mean with SD, with a linear trend), summary statistics for every metric, metric vs metric scatter plots, session table.
   - **Session**: Movemnet (pitch and yaw) vs time with the aiming path alongside, zoom and pan, playback of the selected shot at Full / Half / Quarter speed, a time-window control, and a sortable shot table.
   - **Shot**: all metrics for one shot, traces, aim speed and aim path with playback. Arrow keys step through shots, Space plays.
4. Hover or click any metric name or box for a short definition.
5. The **mrad / MOA** switch at the top right changes every angular value and chart.
6. **Export shot metrics CSV** writes every metric for use in Excel.

Aim path colors: dark grey = Approach (more than 3 s before the shot), green = Settle (3 to 1 s before), yellow = Hold (last 1 s), red = Follow Through (1 s after), light grey = Lower (more than 1 s after).

Choose / reorder: the metric tiles (shared by Overview and Shot views) and the Session table columns each have a Choose button (tick, drag or arrows). Choices and the unit setting are saved in the browser.

Auto zoom: graphs open zoomed to the steady hold around the shot, ignoring big swings while settling or lowering the gun. Full trace shows everything.

Zoom (mouse inside the plot area): wheel zooms time on the time graphs (Shift+wheel zooms mrad), wheel zooms the aim path, drag pans, double-click resets.

## Getting your own trace data from MantisX
MantisX's CSV exports don't include the shot traces. Click **Get my MantisX data** in the analyzer and follow the steps:
1. Drag the **MantisX → JSON** button to your browser's bookmarks bar (a bookmarklet).
2. Sign in at train.mantisx.com and wait for your home page.
3. Click the bookmark. It downloads all your pistol/rifle sessions with traces as `mantisx-traces-<date>.json`.
4. Open that file with **Load JSON...**.

The bookmarklet (source in `bookmarklet.js`) runs only in your browser, using the MantisX session you are signed in to; nothing is stored or sent anywhere except MantisX. It saves MantisX's own `get-session` responses unchanged, wrapped as `{"sessions": [...]}`. It may stop working if MantisX changes its website.

## SCATT Expert files
- Load a `.scatt-expert` export (from SCATT Expert for Windows or the iPad app) with **Load files…** or drag it onto the page. Everything is read in the browser; nothing is uploaded.
- SCATT traces (target-plane mm, 120 Hz) are converted to angle using the session's distance, so all views and metrics work the same as for MantisX. MantisX-only values (Mantis Score, call, trigger times) are blank for SCATT shots.
- **Compare tab:** when a MantisX session and a SCATT session were recorded at the same time, they are paired automatically by shot times (the two clocks may differ). It shows metric agreement on the paired shots and overlays each shot's traces.

## Input format
JSON with `sessions[]`, each having `shots[]` that carry `pitch` and `yaw` arrays (degrees, sampled at `sample_rate` Hz) plus `shot_index`, `hold_index`, `pull_index`, `score`, `angle`, `trigger_hold`, `trigger_pull`. This is the shape of the MantisX `get-session` response; a single response or a list of them also loads.

## Metrics
From MantisX: Mantis Score, Mantis Call, trigger hold time, trigger pull time, split, break angle, absolute pitch and roll.

Calculated here (milliradians, traces aligned so 0 = the shot):
- Aim wobble: RMS distance of the aim point from its own mean over a window. Windows: 1, 0.5 and 0.25 s before the shot; 0.25, 0.5 and 1 s after; and through the shot (-0.25 to +0.25 s)
- Aim path length over the last 1 s before the shot
- Aim speed at the shot
- Aim displacement in the 0.3 s after the shot
- Drift between MantisX's trigger-pull marker and the shot

Shots whose recording does not cover a window are left blank for that metric.

## Optional: bake data into the page
`python3 embed_data.py traces.json mantis-analyzer.html out.html` produces a copy with the data embedded. Keep that copy private; it contains your personal training data.
