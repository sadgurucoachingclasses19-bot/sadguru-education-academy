const ASSISTANT_ID = "AST-0001";
const BRANCH = "Sundar Angan";
const STORE_KEY = "sadguru-assistant-demo-state";
const AUDIT_KEY = "sadguru-assistant-demo-audit";
const TASK_KEY = "sadguru-assistant-demo-tasks";

const demoStudents = [
  { id: "DEMO-S801", name: "Sample Student A", className: "Class 8", batch: "Class 8", attendance: "", homework: "Pending", submitted: false, contactAuthorized: true },
  { id: "DEMO-S802", name: "Sample Student B", className: "Class 8", batch: "Class 8", attendance: "", homework: "Pending", submitted: false, contactAuthorized: false },
  { id: "DEMO-S901", name: "Sample Student C", className: "Class 9", batch: "Class 9", attendance: "", homework: "Pending", submitted: false, contactAuthorized: true },
];

const loginPanel = document.querySelector("#assistant-login");
const dashboard = document.querySelector("#assistant-dashboard");
const studentRows = document.querySelector("#student-rows");
const feedback = document.querySelector("#assistant-feedback");
const activityBody = document.querySelector("#assistant-activity");
const studentPicker = document.querySelector("#communication-student");
const issueStudentPicker = document.querySelector("#issue-student");

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function readStudents() {
  const saved = readArray(STORE_KEY);
  return demoStudents.map((student) => {
    const savedStudent = saved.find((record) => record.id === student.id);
    return savedStudent ? { ...student, ...savedStudent } : { ...student };
  });
}

function saveStudent(updatedStudent, change) {
  const students = readStudents();
  const current = students.find((student) => student.id === updatedStudent.id);
  if (!current) return;
  const audit = readArray(AUDIT_KEY);
  audit.unshift({
    assistantId: ASSISTANT_ID,
    timestamp: new Date().toISOString(),
    branch: BRANCH,
    batch: updatedStudent.batch,
    studentId: updatedStudent.id,
    studentName: updatedStudent.name,
    previousValue: change.previous,
    updatedValue: change.updated,
  });
  localStorage.setItem(AUDIT_KEY, JSON.stringify(audit.slice(0, 100)));
  const nextStudents = students.map((student) =>
    student.id === updatedStudent.id ? updatedStudent : student,
  );
  localStorage.setItem(STORE_KEY, JSON.stringify(nextStudents));
  renderDashboard();
}

function makeAttendanceButtons(student) {
  const wrap = document.createElement("div");
  wrap.className = "attendance-actions";
  for (const status of ["Present", "Absent", "Late"]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = status;
    button.className = "attendance-button";
    button.setAttribute("aria-pressed", String(student.attendance === status));
    button.addEventListener("click", () => {
      const updated = { ...student, attendance: status };
      saveStudent(updated, {
        previous: `Attendance: ${student.attendance || "Not marked"}`,
        updated: `Attendance: ${status}`,
      });
      feedback.textContent = `Attendance updated for ${student.name}.`;
    });
    wrap.append(button);
  }
  return wrap;
}

function renderStudentRows(students) {
  studentRows.replaceChildren();
  for (const student of students) {
    const row = document.createElement("tr");
    const identity = document.createElement("td");
    identity.textContent = `${student.name} · ${student.className}`;
    const status = document.createElement("td");
    status.append(makeStatusBadge(student.attendance || "Pending"));
    const attendance = document.createElement("td");
    attendance.append(makeAttendanceButtons(student));
    const homework = document.createElement("td");
    const homeworkSelect = document.createElement("select");
    homeworkSelect.className = "homework-select";
    homeworkSelect.setAttribute("aria-label", `Homework status for ${student.name}`);
    for (const value of ["Pending", "Complete", "Needs follow-up"]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      option.selected = student.homework === value;
      homeworkSelect.append(option);
    }
    homeworkSelect.addEventListener("change", () => {
      const updated = { ...student, homework: homeworkSelect.value };
      saveStudent(updated, {
        previous: `Homework: ${student.homework}`,
        updated: `Homework: ${homeworkSelect.value}`,
      });
      feedback.textContent = `Homework status updated for ${student.name}.`;
    });
    homework.append(homeworkSelect);
    const submissionCell = document.createElement("td");
    const submitButton = document.createElement("button");
    submitButton.type = "button";
    submitButton.className = "submission-button";
    submitButton.textContent = student.submitted ? "Submitted" : "Record submission";
    submitButton.disabled = student.submitted;
    submitButton.addEventListener("click", () => {
      const updated = { ...student, submitted: true, homework: "Complete" };
      saveStudent(updated, {
        previous: "Submission: Not recorded",
        updated: "Submission: Recorded · Homework: Complete",
      });
      feedback.textContent = `Homework submission recorded for ${student.name}.`;
    });
    submissionCell.append(submitButton);
    row.append(identity, status, attendance, homework, submissionCell);
    studentRows.append(row);
  }
}

function makeStatusBadge(status) {
  const badge = document.createElement("span");
  badge.className = `status-badge status-${status.toLowerCase().replaceAll(" ", "-")}`;
  badge.textContent = status;
  return badge;
}

function fillStudentPicker(picker, students) {
  picker.replaceChildren();
  for (const student of students) {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = `${student.name} · ${student.className}`;
    picker.append(option);
  }
}

function renderActivity() {
  const entries = readArray(AUDIT_KEY);
  if (!entries.length) {
    activityBody.innerHTML = '<tr><td colspan="5">No demo actions recorded.</td></tr>';
    return;
  }
  activityBody.replaceChildren(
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

function renderDashboard() {
  const students = readStudents();
  renderStudentRows(students);
  fillStudentPicker(studentPicker, students);
  fillStudentPicker(issueStudentPicker, students);
  document.querySelector("#attendance-pending").textContent =
    students.filter((student) => !student.attendance).length;
  document.querySelector("#homework-pending").textContent =
    students.filter((student) => student.homework === "Pending").length;
  document.querySelector("#absent-count").textContent =
    students.filter((student) => student.attendance === "Absent").length;
  document.querySelector("#late-count").textContent =
    students.filter((student) => student.attendance === "Late").length;
  renderActivity();
}

document.querySelector("#open-assistant").addEventListener("click", () => {
  loginPanel.hidden = true;
  dashboard.hidden = false;
  document.querySelector("#assistant-dashboard h1").focus();
});

document.querySelector("#assistant-sign-out").addEventListener("click", () => {
  dashboard.hidden = true;
  loginPanel.hidden = false;
  document.querySelector("#login-heading").focus();
});

document.querySelectorAll("[data-task]").forEach((checkbox) => {
  const completedTasks = readArray(TASK_KEY);
  checkbox.checked = completedTasks.includes(checkbox.dataset.task);
  checkbox.addEventListener("change", () => {
    const previousValue = checkbox.checked ? "Pending" : "Complete";
    const updatedValue = checkbox.checked ? "Complete" : "Pending";
    const updatedTasks = new Set(readArray(TASK_KEY));
    if (checkbox.checked) updatedTasks.add(checkbox.dataset.task);
    else updatedTasks.delete(checkbox.dataset.task);
    localStorage.setItem(TASK_KEY, JSON.stringify([...updatedTasks]));
    const log = readArray(AUDIT_KEY);
    log.unshift({
      assistantId: ASSISTANT_ID,
      timestamp: new Date().toISOString(),
      branch: BRANCH,
      batch: "Daily tasks",
      studentId: "—",
      studentName: "—",
      previousValue: `Task "${checkbox.dataset.task}": ${previousValue}`,
      updatedValue: `Task "${checkbox.dataset.task}": ${updatedValue}`,
    });
    localStorage.setItem(AUDIT_KEY, JSON.stringify(log.slice(0, 100)));
    renderActivity();
  });
});

document.querySelector("#request-message").addEventListener("click", () => {
  const student = readStudents().find((item) => item.id === studentPicker.value);
  const messageStatus = document.querySelector("#communication-feedback");
  if (!student?.contactAuthorized) {
    messageStatus.textContent = "No authorized parent contact is available for this student. Ask Admin to verify access.";
    return;
  }
  messageStatus.textContent =
    "Update prepared for Admin-approved communication. No contact details were exposed and no message was sent in this demo.";
  const log = readArray(AUDIT_KEY);
  log.unshift({
    assistantId: ASSISTANT_ID,
    timestamp: new Date().toISOString(),
    branch: BRANCH,
    batch: student.batch,
    studentId: student.id,
    studentName: student.name,
    previousValue: "Communication: Not requested",
    updatedValue: `Communication: ${document.querySelector("#communication-type").value} prepared for authorized workflow`,
  });
  localStorage.setItem(AUDIT_KEY, JSON.stringify(log.slice(0, 100)));
  renderActivity();
});

document.querySelector("#issue-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const issueStudent = readStudents().find((item) => item.id === issueStudentPicker.value);
  const summary = document.querySelector("#issue-description").value.trim();
  if (!issueStudent || !summary) return;
  document.querySelector("#issue-feedback").textContent =
    "Issue recorded in this browser's demo only. It has not been sent to Admin.";
  const log = readArray(AUDIT_KEY);
  log.unshift({
    assistantId: ASSISTANT_ID,
    timestamp: new Date().toISOString(),
    branch: BRANCH,
    batch: issueStudent.batch,
    studentId: issueStudent.id,
    studentName: issueStudent.name,
    previousValue: "Issue report: Not submitted",
    updatedValue: "Issue report: Submitted for Admin review (demo)",
  });
  localStorage.setItem(AUDIT_KEY, JSON.stringify(log.slice(0, 100)));
  renderActivity();
  event.currentTarget.reset();
});

renderDashboard();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.error("Service worker registration failed:", error);
  });
}
