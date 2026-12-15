const HEADERS = [
  "Received at",
  "Enquiry ID",
  "Student",
  "Branch",
  "Class",
  "Board",
  "Medium",
  "Academic year",
  "Stream",
  "Program",
  "Parent / guardian contact",
  "Question",
];

function setup() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("Open this script from the admissions spreadsheet before running setup.");
  }

  PropertiesService.getScriptProperties().setProperty("SPREADSHEET_ID", spreadsheet.getId());
  let sheet = spreadsheet.getSheetByName("Enquiries");
  if (!sheet) sheet = spreadsheet.insertSheet("Enquiries");
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
}

function doPost(event) {
  const payload = JSON.parse(event.postData.contents);
  const inquiry = {
    id: requiredText(payload.id, "Enquiry ID", 40),
    studentName: requiredText(payload.studentName, "Student name", 120),
    branch: requiredText(payload.branch, "Branch", 120),
    classLevel: requiredText(payload.classLevel, "Class", 80),
    board: requiredText(payload.board, "Board", 120),
    medium: requiredText(payload.medium, "Medium", 80),
    academicYear: requiredText(payload.academicYear, "Academic year", 40),
    stream: optionalText(payload.stream, 80),
    program: requiredText(payload.program, "Program", 120),
    guardianContact: requiredText(payload.guardianContact, "Guardian contact", 254),
    question: optionalText(payload.question, 2000),
  };

  const spreadsheetId = PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID");
  if (!spreadsheetId) throw new Error("Run setup() from the spreadsheet before deploying.");

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName("Enquiries");
    if (!sheet) throw new Error("The Enquiries sheet is missing. Run setup() again.");

    const lastRow = sheet.getLastRow();
    if (
      lastRow > 1 &&
      sheet.getRange(2, 2, lastRow - 1, 1)
        .createTextFinder(inquiry.id)
        .matchEntireCell(true)
        .findNext()
    ) {
      return jsonResponse({ ok: true, duplicate: true });
    }

    sheet.appendRow([
      new Date(),
      inquiry.id,
      inquiry.studentName,
      inquiry.branch,
      inquiry.classLevel,
      inquiry.board,
      inquiry.medium,
      inquiry.academicYear,
      inquiry.stream,
      inquiry.program,
      inquiry.guardianContact,
      inquiry.question,
    ].map(safeCell));
  } finally {
    lock.releaseLock();
  }

  return jsonResponse({ ok: true });
}

function requiredText(value, label, maxLength) {
  const text = optionalText(value, maxLength);
  if (!text) throw new Error(label + " is required.");
  return text;
}

function optionalText(value, maxLength) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (text.length > maxLength) throw new Error("A submitted field is too long.");
  return text;
}

function safeCell(value) {
  const text = String(value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonResponse(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
