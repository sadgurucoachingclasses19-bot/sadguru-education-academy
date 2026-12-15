const roleCapabilities = {
  admin: {
    scope: "Full access across both branches. A production system should record approvals and limit sensitive actions to the founder account.",
    intro: "Founder-level operations across the academy.",
    capabilities: [
      ["Fees & installments", "Set fee structures and approve installments."],
      ["Staff & scheduling", "Coordinate staff and schedule across branches."],
      ["Master analytics", "Review academy-wide performance and operations."],
      ["Announcements & roles", "Broadcast notices and manage role assignments."],
    ],
  },
  teacher: {
    scope: "Access limited to assigned batches within the selected academic year.",
    intro: "Teaching and learning tools for assigned batches.",
    capabilities: [
      ["DPPs & study material", "Upload Daily Practice Papers, study notes and flowcharts."],
      ["Tests & marks", "Enter weekly and prelim marks with step-wise error notes."],
      ["Homework", "Assign work to students in assigned batches."],
      ["Batch access", "View only the classes and batches assigned to this teacher."],
    ],
  },
  assistant: {
    scope: "Branch- and batch-specific access. The production backend must enforce assigned scope and log every change.",
    intro: "Day-to-day operations for assigned branches and batches.",
    capabilities: [
      ["Assigned students & attendance", "View assigned lists; mark Present, Absent or Late."],
      ["Homework & timetable", "Record submissions, update completion, view schedules and teacher instructions."],
      ["Parent communication", "Use authorized contact details and approved attendance/homework workflows."],
      ["Tasks & issue reports", "View daily tasks, Admin notifications, and report student issues."],
    ],
  },
  student: {
    scope: "Read-only access to the signed-in student's own profile and assigned resources.",
    intro: "Personal progress and learning resources.",
    capabilities: [
      ["Attendance & homework", "View attendance and homework status."],
      ["Scores & materials", "View test scores; download notes and answer keys."],
      ["Fee receipts", "View own fee receipts."],
      ["House leaderboard", "See house-team leaderboard."],
    ],
  },
  parent: {
    scope: "Read-only access to linked child profiles only. Parent-child links must be verified by the production system.",
    intro: "Linked child progress and academy updates.",
    capabilities: [
      ["Attendance & homework", "View linked child's attendance and homework status."],
      ["Scores & materials", "View test scores; download notes and answer keys."],
      ["Fee receipts", "View receipts for linked child profiles."],
      ["Updates", "Receive authorized attendance and homework updates."],
    ],
  },
};

const roleButtons = document.querySelectorAll(".role-option");
const capabilityGrid = document.querySelector("#capability-grid");
const capabilitiesIntro = document.querySelector("#capabilities-intro");
const roleScope = document.querySelector("#role-scope");
const branchFilter = document.querySelector("#branch-filter");
const yearFilter = document.querySelector("#year-filter");
const levelFilter = document.querySelector("#level-filter");
const boardFilter = document.querySelector("#board-filter");
const mediumFilter = document.querySelector("#medium-filter");
const accountForm = document.querySelector("#assistant-account-form");
const accountStatus = document.querySelector("#assistant-account-status");
const accountList = document.querySelector("#assistant-account-list");
const auditBody = document.querySelector("#assistant-audit-body");
const demoAccountsKey = "sadguru-demo-assistant-accounts";
const demoAuditKey = "sadguru-demo-assistant-audit";
const inquiryKey = "sadguru-admission-inquiries";

function renderInquiries() {
  const inquiryBody = document.querySelector("#inquiry-body");
  const inquiries = readDemoRecords(inquiryKey);

  if (!inquiries.length) {
    inquiryBody.innerHTML = '<tr><td colspan="5">No enquiries submitted yet.</td></tr>';
    return;
  }

  inquiryBody.replaceChildren(
    ...inquiries.map((inquiry) => {
      const row = document.createElement("tr");
      const values = [
        new Date(inquiry.createdAt).toLocaleString(),
        inquiry.id,
        `${inquiry.studentName} · ${inquiry.branch}`,
        `${inquiry.classLevel}${inquiry.stream ? ` · ${inquiry.stream}` : ""} · ${inquiry.program}`,
        `${inquiry.guardianContact}${inquiry.question ? ` · ${inquiry.question}` : ""}`,
      ];
      for (const value of values) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      return row;
    }),
  );
}

function readDemoRecords(key) {
  try {
    const records = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

function renderAssistantAccounts() {
  const accounts = readDemoRecords(demoAccountsKey);
  accountList.replaceChildren();

  if (!accounts.length) {
    accountList.textContent = "No demo assistant accounts created.";
    return;
  }

  for (const account of accounts) {
    const row = document.createElement("div");
    row.className = "assistant-account-row";
    const details = document.createElement("span");
    details.textContent =
      `${account.id} · ${account.name} · ${account.branch} · ${account.batches} · ${account.hours} · ${account.active ? "Active" : "Inactive"} · permissions: ${(account.permissions || []).join(", ") || "none"}`;
    const statusButton = document.createElement("button");
    statusButton.className = "account-status-button";
    statusButton.type = "button";
    statusButton.textContent = account.active ? "Deactivate" : "Activate";
    statusButton.setAttribute("aria-label", `${statusButton.textContent} ${account.id}`);
    statusButton.addEventListener("click", () => {
      const currentAccounts = readDemoRecords(demoAccountsKey);
      const current = currentAccounts.find((item) => item.id === account.id);
      if (!current) return;
      const previousValue = current.active ? "Active" : "Inactive";
      current.active = !current.active;
      localStorage.setItem(demoAccountsKey, JSON.stringify(currentAccounts));
      recordDemoAudit({
        assistantId: "ADMIN",
        branch: current.branch,
        batch: current.batches,
        student: "Account",
        change: `Status: ${previousValue} → ${current.active ? "Active" : "Inactive"}`,
      });
      renderAssistantAccounts();
    });
    row.append(details, statusButton);
    accountList.append(row);
  }
}

function recordDemoAudit(entry) {
  const records = readDemoRecords(demoAuditKey);
  records.unshift({ ...entry, time: new Date().toISOString() });
  localStorage.setItem(demoAuditKey, JSON.stringify(records.slice(0, 50)));
  renderDemoAudit();
}

function renderDemoAudit() {
  const accountEntries = readDemoRecords(demoAuditKey).map((entry) => ({
    ...entry,
    timestamp: entry.time,
    studentName: entry.student || "Account",
    previousValue: "Account state",
    updatedValue: entry.change,
  }));
  const assistantEntries = readDemoRecords("sadguru-assistant-demo-audit");
  const entries = [...accountEntries, ...assistantEntries]
    .sort((left, right) => new Date(right.timestamp) - new Date(left.timestamp))
    .slice(0, 50);
  if (!entries.length) {
    auditBody.innerHTML = '<tr><td colspan="5">No demo activity recorded yet.</td></tr>';
    return;
  }
  auditBody.replaceChildren(
    ...entries.map((entry) => {
      const row = document.createElement("tr");
      const values = [
        new Date(entry.timestamp).toLocaleString(),
        entry.assistantId,
        `${entry.branch} / ${entry.batch}`,
        entry.studentName,
        `${entry.previousValue} → ${entry.updatedValue}`,
      ];
      for (const value of values) {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      return row;
    }),
  );
}

accountForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!accountForm.reportValidity()) return;

  const accounts = readDemoRecords(demoAccountsKey);
  const nextId = accounts.reduce((highest, account) => {
    const match = /^AST-(\d{4})$/.exec(account.id);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0) + 1;
  const account = {
    id: `AST-${String(nextId).padStart(4, "0")}`,
    name: accountForm.elements.name.value.trim(),
    branch: accountForm.elements.branch.value,
    batches: accountForm.elements.batches.value.trim(),
    hours: accountForm.elements.hours.value.trim(),
    permissions: Array.from(
      accountForm.querySelectorAll('input[name="permissions"]:checked'),
      (input) => input.value,
    ),
    active: true,
  };
  accounts.push(account);
  localStorage.setItem(demoAccountsKey, JSON.stringify(accounts));
  accountStatus.textContent = `Demo account ${account.id} created. This is local preview data, not an actual login.`;
  recordDemoAudit({
    assistantId: "ADMIN",
    branch: account.branch,
    batch: account.batches,
    student: "Account",
    change: `Created ${account.id}; status: Active`,
  });
  accountForm.reset();
  renderAssistantAccounts();
});

function renderRole(roleName) {
  const role = roleCapabilities[roleName];
  if (!role) return;

  for (const button of roleButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.role === roleName));
  }

  capabilitiesIntro.textContent = role.intro;
  roleScope.textContent = role.scope;
  capabilityGrid.replaceChildren(
    ...role.capabilities.map(([title, description]) => {
      const card = document.createElement("article");
      const heading = document.createElement("strong");
      const detail = document.createElement("span");
      card.className = "capability-card";
      heading.textContent = title;
      detail.textContent = description;
      card.append(heading, detail);
      return card;
    }),
  );
  announceScope();
}

for (const button of roleButtons) {
  button.addEventListener("click", () => renderRole(button.dataset.role));
}

function announceScope() {
  const branch = branchFilter.value === "all" ? "All branches" : branchFilter.value;
  const level = levelFilter.value === "all" ? "All levels" : levelFilter.value;
  const board = boardFilter.value === "all" ? "All boards" : boardFilter.value;
  const medium = mediumFilter.value === "all" ? "All mediums" : mediumFilter.value;
  const scopeText = document.querySelector("#role-scope");
  const role = roleCapabilities[
    document.querySelector('.role-option[aria-pressed="true"]').dataset.role
  ];
  scopeText.textContent =
    `${role.scope} Current preview filter: ${branch} · ${yearFilter.value} · ${level} · ${board} · ${medium}.`;
}

branchFilter.addEventListener("change", announceScope);
yearFilter.addEventListener("change", announceScope);
levelFilter.addEventListener("change", announceScope);
boardFilter.addEventListener("change", announceScope);
mediumFilter.addEventListener("change", announceScope);
renderRole("admin");
renderAssistantAccounts();
renderDemoAudit();
renderInquiries();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.error("Service worker registration failed:", error);
  });
}
