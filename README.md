# MantisX Trace Analyzer

Single-file, offline viewer and analyzer for MantisX dry-fire / live-fire session data.
No install, no server, no network: open `mantis-analyzer.html` in any modern browser.

## Use
1. Open `mantis-analyzer.html`.
2. Click **Load JSON...** (or drag files onto the page) and pick a traces file. Several files can be loaded; sessions are merged by session id.
3. Tabs: **Overview** (trends, metric vs metric, correlation with score), **Session** (aligned pitch/yaw overlay, aim paths, sortable shot table), **Shot** (full trace, aim speed, aim path; arrow keys step through shots).
4. **Export shot metrics CSV** writes every derived metric for use in Excel.

## Input format
JSON with `sessions[]`, each having `shots[]` that carry `pitch` and `yaw` arrays (degrees, sampled at `sample_rate` Hz) plus `shot_index`, `hold_index`, `pull_index`, `score`, `angle`, `trigger_hold`, `trigger_pull`. This is the shape of the MantisX `get-session` response; a single response or a list of them also loads.

## Derived metrics (milliradians, aligned so 0 = the shot)
- Aim wobble: RMS distance from the mean aim point over the 0.5 s before the shot
- Path length over the last 1 s before the shot
- Aim speed at the shot
- Displacement in the 0.3 s after the shot
- Drift between trigger-pull start and the shot

## Optional: bake data into the page
`python3 embed_data.py traces.json mantis-analyzer.html out.html` produces a copy with the data embedded. Keep that copy private; it contains your personal training data.
