# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Service Level Objectives (SLOs)

To ensure RallyStream is a reliable, production-grade platform, we define and measure the following Service Level Objectives (SLOs). These are the core promises of our platform's performance during a live event.

### 1. Submission-to-Fan Latency: `p95 ≤ 1.5 seconds`

This measures the time from a timekeeper successfully submitting a start/finish time to that time being reflected on a fan's live leaderboard. The 95th percentile (p95) target means that for 95 out of 100 submissions, this entire process must complete in under 1.5 seconds.

**Measurement Chain:**
1.  **Start (`t0`)**: The `saveTime` server action in `src/app/timekeeper/actions.ts` successfully writes a new document to `/events/{eventId}/times/{timeId}`. We log this submission's `id` and `t0` timestamp.
2.  **Processing**: The `recomputeLeaderboard` Cloud Function in `functions/src/liveResults.ts` is triggered by the new time entry.
3.  **End (`t1`)**: The function finishes writing the updated leaderboard to `/events/{eventId}/leaderboards/{stageId}`. The `updatedAt` field on this document marks `t1`.
4.  **Calculation**: A separate monitoring process (or log-based metric in Cloud Monitoring) calculates the delta (`t1 - t0`) for each submission. This latency is then aggregated to calculate the p95 over a rolling time window.

### 2. Penalty-to-Fan Latency: `p95 ≤ 5 seconds`

This measures the time from a steward applying a penalty or adjustment to the recomputed results being visible to a fan. This SLO is more lenient than time submission because penalty application is a less frequent and more complex operation.

**Measurement Chain:**
1.  **Start (`t0`)**: An administrator (e.g., a steward) successfully writes a new document to the `/events/{eventId}/adjustments` collection via a back-office tool.
2.  **Processing**: A Cloud Function (like `onAdjustmentWrite`) is triggered. It updates the relevant `stageResults` and then triggers the `recomputeLeaderboard` function.
3.  **End (`t1`)**: The `recomputeLeaderboard` function writes the newly calculated leaderboard, which now includes the penalty, to the single leaderboard document. The `updatedAt` timestamp on this document marks `t1`.
4.  **Calculation**: Similar to the submission SLO, a monitoring process calculates and aggregates the `t1 - t0` delta to ensure it meets the p95 target.

### 3. Event Uptime: `≥ 99.9%`

This measures the availability of the critical paths during scheduled event hours. A target of 99.9% availability allows for approximately 1 minute and 26 seconds of downtime per 24-hour period.

**Measurement:**
This is measured using a combination of synthetic monitoring and uptime checks targeting our key public endpoints.
1.  **Write Path Uptime**: A scheduled Cloud Function acts as a "synthetic probe," running every minute to perform a test write (e.g., for `bib: "PROBE"`) and verifying it appears on the leaderboard within the latency SLO. If this fails, the write path is considered down.
2.  **Read Path Uptime**: An external uptime monitoring service (like Google Cloud Monitoring's Uptime Checks or a third-party tool) continuously polls the public HTTP endpoint for the leaderboard (e.g., `.../getLeaderboard?eventId=...`). Any HTTP 5xx error or timeout counts as downtime.
3.  **Calculation**: Uptime is calculated as `(successful_checks / total_checks) * 100` over the duration of a live event.
