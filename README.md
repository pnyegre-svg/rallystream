# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Service Level Objectives (SLOs)

To ensure RallyStream is a reliable, production-grade platform, we define and measure the following Service Level Objectives (SLOs) during active event windows.

### SLO-A (Submission → Fan Latency)

Measures the time from a valid time submission being received by the server to that time being reflected on a fan's public leaderboard.

- **Target: `p95 ≤ 1.5 seconds`**
- **Target: `p99 ≤ 3.0 seconds`**

### SLO-B (Penalty → Fan Latency)

Measures the time from a steward committing a penalty or adjustment to the recomputed results being visible to a fan.

- **Target: `p95 ≤ 5.0 seconds`**
- **Target: `p99 ≤ 8.0 seconds`**

### SLO-C (Availability)

Measures the availability of the critical paths during scheduled event hours.

- **Target: `≥ 99.9% uptime`**

This is measured against the following critical surfaces:
1.  **Ingest Path**: The endpoint responsible for receiving time submissions (e.g., the `saveTime` server action).
2.  **Read Path**: The public endpoint for fetching the leaderboard (e.g., `getLeaderboard` HTTP function or the underlying Firestore document read).
3.  **Data Freshness**: For `≥ 99%` of checks during a live stage, the `leaderboard.updatedAt` timestamp must be less than 15 seconds old.

### Error Budget

The error budget is calculated for a rolling 30-day window during active events.

- **43 minutes of unavailability / month for SLO-C.**
- Exceeding this budget will trigger a **feature freeze** until reliability targets are met for 7 consecutive days.

### Service Level Indicators (SLIs)

To measure our SLOs, we will track the following SLIs:

-   **SLI-A (Submission → Fan Latency)**: `t_fan_visible - t_server_received` (histogram).
-   **SLI-B (Penalty → Fan Latency)**: `t_fan_visible - t_penalty_committed` (histogram).
-   **SLI-C (Availability)**: Uptime of critical endpoints (success ratio) and data freshness (freshness probe success ratio).

### Trace & Correlation Fields

To enable effective monitoring and debugging, the following fields must be propagated through the system for every event:

-   **Context**: `traceId`, `spanId`, `eventId`, `stageId`, `carId` (if applicable).
-   **Correlation ID**: A unique ID that tracks a causal event end-to-end.
    -   For submissions: `${eventId}:${stageId}:${deviceId}:${localMonotonicTs}`
    -   For penalties/adjustments: A unique UUID (e.g., UUIDv4).
    -   This ID should be visible in the client UI (e.g., timekeeper console) to allow ops to quickly find a specific event in logs.
-   **System**: `ingestNode`, `recomputeNode` (to identify which server/function instance processed the data).
-   **Timestamps**:
    -   `t_client_sent`
    -   `t_server_received`
    -   `t_projection_written`
    -   `t_cdn_edge_served`
