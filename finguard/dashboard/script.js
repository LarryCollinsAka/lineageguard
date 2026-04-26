// ===============================
// STATE
// ===============================
let incidentQueue = [];
let escalationTimer = null;
let lastRiskScore = 0;
let activeIncident = null;

// ===============================
// SAFE DOM HELPER
// ===============================
function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.innerText = value;
}

// ===============================
// LOADER (FIXES YOUR CORE ISSUE)
// ===============================
function showLoader(table) {
  setText("table-name", table);
  setText("risk-score", "...");
  setText("fin-risk", "Calculating...");
  setText("ai-impact", "Analyzing impact...");
  setText("ai-reasoning", "");
  setText("ai-action", "");
  setText("ai-conf", "Confidence: --");

  const banner = document.getElementById("alert-banner");
  if (banner) banner.classList.add("hidden");
}

// ===============================
// UTILITIES
// ===============================
function generateIncidentId() {
  return "#A" + Math.floor(1000 + Math.random() * 9000);
}

function updateHeartbeat() {
  setText("last-updated", new Date().toLocaleTimeString());
}

function logTimeline(msg) {
  const el = document.getElementById("incident-timeline");
  if (!el) return;

  const time = new Date().toLocaleTimeString();
  el.innerHTML = `<div>🕒 ${time} — ${msg}</div>` + el.innerHTML;
}

// ===============================
// ALERTING
// ===============================
function sendAlert(table, risk) {
  console.log(`[ALERT] ${table} (${risk})`);
  setText("alert-status", "Alert sent to Data Engineering");

  logTimeline("📨 Alert sent to Data Engineering");
}

// ===============================
// ESCALATION TIMER
// ===============================
function startEscalation(minutes = 15) {
  clearInterval(escalationTimer);

  let timeLeft = minutes * 60;

  escalationTimer = setInterval(() => {
    let min = Math.floor(timeLeft / 60);
    let sec = timeLeft % 60;

    setText("escalation-timer", `${min}:${sec.toString().padStart(2, "0")}`);

    timeLeft--;

    if (timeLeft < 0) {
      clearInterval(escalationTimer);

      setText("escalation-timer", "🚨 Escalated");
      setText("system-decision", "Escalated to leadership");

      logTimeline("🚨 SLA breached → escalated");
    }
  }, 1000);
}

// ===============================
// TRIGGER EVENT (NON-BLOCKING FIX)
// ===============================
async function triggerEvent(table) {
  showLoader(table);

  logTimeline(`⚡ Triggered schema change on ${table}`);

  try {
    await fetch("/webhook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "entityUpdated",
        entityType: "table",
        entity: { name: table },
        changeDescription: {
          fieldsUpdated: [{ name: "columns" }],
        },
      }),
    });
  } catch (err) {
    console.error("Trigger failed:", err);
    logTimeline("❌ Trigger failed");
  }
}

// ===============================
// INCIDENT ACTIONS
// ===============================
function acknowledgeIncident() {
  if (!activeIncident) return;

  activeIncident.status = "ACKNOWLEDGED";

  setText("system-decision", "Acknowledged by Data Engineering");

  clearInterval(escalationTimer);
  setText("escalation-timer", "Stopped");

  logTimeline("✅ Incident acknowledged");

  renderQueue();
}

function resolveIncident() {
  if (!activeIncident) return;

  activeIncident.status = "RESOLVED";

  setText("system-decision", "Incident resolved");

  logTimeline("🟢 Incident resolved");

  renderQueue();
}

// ===============================
// INCIDENT QUEUE
// ===============================
function renderQueue() {
  const el = document.getElementById("incident-queue");
  if (!el) return;

  el.innerHTML = incidentQueue
    .map(
      (i) => `
        <div class="flex justify-between border p-2 rounded bg-gray-50">
            <span>${i.table}</span>
            <span>${i.risk}</span>
            <span class="text-xs">${i.status}</span>
        </div>
    `,
    )
    .join("");
}

// ===============================
// SSE STREAM (REAL-TIME ENGINE)
// ===============================
const eventSource = new EventSource("/api/events");

eventSource.onmessage = (e) => {
  const d = JSON.parse(e.data);

  updateHeartbeat();

  const risk = d.risk || "LOW";
  const score = d.risk_score || 0;

  // =========================
  // INCIDENT CREATION
  // =========================
  const incident = {
    id: generateIncidentId(),
    table: d.table,
    risk,
    status: "ACTIVE",
  };

  activeIncident = incident;

  incidentQueue.unshift(incident);
  incidentQueue = incidentQueue.slice(0, 5);

  setText("incident-id", `${incident.id} (${risk})`);

  // =========================
  // CORE METRICS
  // =========================
  setText("table-name", d.table);
  setText("risk-score", score + "/10");
  setText("fin-risk", d.financial_risk || "--");

  const trend = document.getElementById("risk-trend");
  if (trend) {
    if (score > lastRiskScore) trend.innerText = "↑ Increasing risk";
    else if (score < lastRiskScore) trend.innerText = "↓ Decreasing risk";
    else trend.innerText = "";
  }

  lastRiskScore = score;

  // =========================
  // AI
  // =========================
  const ai = d.ai_insight || {};

  setText("ai-impact", ai.business_impact || "--");
  setText("ai-reasoning", ai.reasoning || "--");
  setText("ai-action", ai.recommended_action || "--");

  setText(
    "ai-conf",
    "Confidence: " + ((ai.confidence || 0) * 100).toFixed(0) + "%",
  );

  // =========================
  // ALERT LOGIC
  // =========================
  if (risk !== "LOW") {
    sendAlert(d.table, risk);
    startEscalation(risk === "HIGH" ? 5 : 15);
  } else {
    setText("alert-status", "No alert needed");
  }

  // =========================
  // ALERT BANNER
  // =========================
  const banner = document.getElementById("alert-banner");

  if (banner) {
    if (risk === "HIGH") {
      banner.className = "p-3 border bg-red-100 text-red-700";
      banner.innerText = "🚨 Critical risk detected";
      banner.classList.remove("hidden");
    } else if (risk === "MEDIUM") {
      banner.className = "p-3 border bg-yellow-100 text-yellow-700";
      banner.innerText = "⚠ Medium risk detected";
      banner.classList.remove("hidden");
    } else {
      banner.classList.add("hidden");
    }
  }

  // =========================
  // DOWNSTREAM
  // =========================
  const list = document.getElementById("downstream-list");

  if (list) {
    list.innerHTML = (d.downstream_tables || [])
      .map(
        (t) => `
        <li class="flex justify-between border p-1 rounded">
            <span>${t}</span>
            <span>${risk}</span>
        </li>
      `,
      )
      .join("");
  }

  logTimeline(`Schema change on ${d.table}`);
  logTimeline(`Risk classified: ${risk}`);

  renderQueue();
};

// ===============================
// ERROR HANDLING
// ===============================
eventSource.onerror = () => {
  console.error("SSE connection lost");
  logTimeline("⚠️ Real-time connection lost");
};
