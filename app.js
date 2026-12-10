const INITIAL_CLAIMS = [
  { claimNo: "WC-1001", serial: "MB12-240518-0042", model: "MB-12V-100Ah", city: "Mysuru", date: "2026-11-28", status: "New" },
  { claimNo: "WC-1002", serial: "MB24-240602-0018", model: "MB-24V-150Ah", city: "Bengaluru", date: "2026-11-27", status: "Inspection" },
  { claimNo: "WC-1003", serial: "MB12-240711-0091", model: "MB-12V-100Ah", city: "Hubballi", date: "2026-11-26", status: "Approved" },
  { claimNo: "WC-1004", serial: "MB48-240819-0033", model: "MB-48V-200Ah", city: "Mangaluru", date: "2026-11-25", status: "Rejected" },
  { claimNo: "WC-1005", serial: "MB24-240903-0067", model: "MB-24V-150Ah", city: "Belagavi", date: "2026-11-24", status: "New" },
  { claimNo: "WC-1006", serial: "MB12-241015-0024", model: "MB-12V-100Ah", city: "Kalaburagi", date: "2026-11-23", status: "Inspection" },
  { claimNo: "WC-1007", serial: "MB48-241108-0085", model: "MB-48V-200Ah", city: "Shivamogga", date: "2026-11-22", status: "Approved" },
  { claimNo: "WC-1008", serial: "MB24-241202-0049", model: "MB-24V-150Ah", city: "Tumakuru", date: "2026-11-21", status: "New" },
  { claimNo: "WC-1009", serial: "MB12-250106-0012", model: "MB-12V-100Ah", city: "Vijayapura", date: "2026-11-20", status: "Inspection" },
  { claimNo: "WC-1010", serial: "MB48-250214-0071", model: "MB-48V-200Ah", city: "Davangere", date: "2026-11-19", status: "Rejected" },
  { claimNo: "WC-1011", serial: "MB24-250309-0056", model: "MB-24V-150Ah", city: "Udupi", date: "2026-11-18", status: "New" },
  { claimNo: "WC-1012", serial: "MB12-250417-0038", model: "MB-12V-100Ah", city: "Hassan", date: "2026-11-17", status: "Approved" },
  { claimNo: "WC-1013", serial: "MB48-250526-0094", model: "MB-48V-200Ah", city: "Ballari", date: "2026-11-16", status: "Inspection" },
  { claimNo: "WC-1014", serial: "MB24-250611-0029", model: "MB-24V-150Ah", city: "Mandya", date: "2026-11-15", status: "New" },
  { claimNo: "WC-1015", serial: "MB12-250720-0063", model: "MB-12V-100Ah", city: "Chitradurga", date: "2026-11-14", status: "Rejected" }
];

let claims = INITIAL_CLAIMS.map((claim) => ({ ...claim }));
let toastTimer;

const elements = {
  body: document.getElementById("claimsBody"),
  search: document.getElementById("searchInput"),
  filter: document.getElementById("statusFilter"),
  empty: document.getElementById("emptyState"),
  recordCount: document.getElementById("recordCount"),
  showing: document.getElementById("showingText"),
  toast: document.getElementById("toast")
};

function formatDate(value) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value + "T00:00:00"));
}

function getVisibleClaims() {
  const query = elements.search.value.trim().toLowerCase();
  const status = elements.filter.value;

  return claims.filter((claim) => {
    const matchesSearch =
      !query ||
      claim.claimNo.toLowerCase().includes(query) ||
      claim.serial.toLowerCase().includes(query);
    const matchesStatus = status === "All" || claim.status === status;

    return matchesSearch && matchesStatus;
  });
}

function renderSummary() {
  const countByStatus = (status) =>
    claims.filter((claim) => claim.status === status).length;

  document.getElementById("totalCount").textContent = claims.length;
  document.getElementById("newCount").textContent = countByStatus("New");
  document.getElementById("inspectionCount").textContent = countByStatus("Inspection");
  document.getElementById("approvedCount").textContent = countByStatus("Approved");
  document.getElementById("rejectedCount").textContent = countByStatus("Rejected");
}

function createCell(className, value) {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  cell.textContent = value;
  return cell;
}

function createActionButton(label, className, claimNo, status) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "row-action " + className;
  button.textContent = label;
  button.setAttribute("aria-label", label + " claim " + claimNo);
  button.addEventListener("click", () => updateClaimStatus(claimNo, status));
  return button;
}

function renderActionCell(claim) {
  const cell = document.createElement("td");
  cell.className = "action-cell";

  if (claim.status === "New") {
    cell.appendChild(
      createActionButton("Start inspection →", "primary-action", claim.claimNo, "Inspection")
    );
  } else if (claim.status === "Inspection") {
    const actions = document.createElement("div");
    actions.className = "action-group";
    actions.appendChild(
      createActionButton("Approve", "approve-action", claim.claimNo, "Approved")
    );
    actions.appendChild(
      createActionButton("Reject", "reject-action", claim.claimNo, "Rejected")
    );
    cell.appendChild(actions);
  } else {
    const completed = document.createElement("span");
    completed.className = "completed-label";
    completed.textContent = "Completed";
    cell.appendChild(completed);
  }

  return cell;
}

function renderTable() {
  const visibleClaims = getVisibleClaims();
  elements.body.replaceChildren();

  visibleClaims.forEach((claim) => {
    const row = document.createElement("tr");

    row.appendChild(createCell("claim-number", claim.claimNo));
    row.appendChild(createCell("serial", claim.serial));
    row.appendChild(createCell("model", claim.model));
    row.appendChild(createCell("", claim.city));
    row.appendChild(createCell("date-cell", formatDate(claim.date)));

    const statusCell = document.createElement("td");
    const statusPill = document.createElement("span");
    statusPill.className = "status-pill status-" + claim.status;
    statusPill.textContent = claim.status;
    statusCell.appendChild(statusPill);
    row.appendChild(statusCell);
    row.appendChild(renderActionCell(claim));

    elements.body.appendChild(row);
  });

  const count = visibleClaims.length;
  elements.recordCount.textContent = count + (count === 1 ? " record" : " records");
  elements.showing.textContent = count
    ? "Showing " + count + " of " + claims.length + " claims"
    : "No matching claims";
  elements.empty.hidden = count !== 0;
}

function updateClaimStatus(claimNo, nextStatus) {
  const claim = claims.find((item) => item.claimNo === claimNo);
  if (!claim) return;

  const allowedTransitions = {
    New: ["Inspection"],
    Inspection: ["Approved", "Rejected"],
    Approved: [],
    Rejected: []
  };

  if (!allowedTransitions[claim.status].includes(nextStatus)) {
    showToast("That status change is not allowed.");
    return;
  }

  claim.status = nextStatus;
  showToast(claimNo + " moved to " + nextStatus + ".");
  render();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2600);
}

function resetSampleData() {
  claims = INITIAL_CLAIMS.map((claim) => ({ ...claim }));
  elements.search.value = "";
  elements.filter.value = "All";
  render();
  showToast("Sample claims have been reset.");
}

elements.search.addEventListener("input", renderTable);
elements.filter.addEventListener("change", renderTable);

document.getElementById("clearFilters").addEventListener("click", () => {
  elements.search.value = "";
  elements.filter.value = "All";
  renderTable();
});

document.getElementById("resetButton").addEventListener("click", resetSampleData);

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }
});

document.getElementById("todayLabel").textContent =
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date());

render();
