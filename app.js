const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const inquiryForm = document.querySelector("#inquiry-form");
const formStatus = document.querySelector("#form-status");
const classLevel = document.querySelector("#class-level");
const streamField = document.querySelector("#stream-field");
const streamSelect = document.querySelector("#stream");
const inquiryStorageKey = "sadguru-admission-inquiries";

document.querySelector("#current-year").textContent = new Date().getFullYear();

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.querySelector(".sr-only").textContent = isExpanded
    ? "Open navigation menu"
    : "Close navigation menu";
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.querySelector(".sr-only").textContent = "Open navigation menu";
    navigation.classList.remove("is-open");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.querySelector(".sr-only").textContent = "Open navigation menu";
    navigation.classList.remove("is-open");
    menuToggle.focus();
  }
});

document.querySelectorAll(".program-select").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#program-interest").value = button.dataset.program;
    document.querySelector("#admissions").scrollIntoView({ behavior: "smooth" });
    document.querySelector("#student-name").focus({ preventScroll: true });
  });
});

function updateStreamField() {
  const isSeniorSecondary = ["Class 11th", "Class 12th"].includes(classLevel.value);
  streamField.hidden = !isSeniorSecondary;
  streamSelect.required = isSeniorSecondary;
  if (!isSeniorSecondary) streamSelect.value = "";
}

classLevel.addEventListener("change", updateStreamField);

inquiryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!inquiryForm.reportValidity()) return;

  const inquiries = (() => {
    try {
      const stored = JSON.parse(localStorage.getItem(inquiryStorageKey) || "[]");
      return Array.isArray(stored) ? stored : [];
    } catch {
      return [];
    }
  })();

  const inquiry = {
    id: `INQ-${String(Date.now()).slice(-8)}`,
    createdAt: new Date().toISOString(),
    studentName: inquiryForm.elements.studentName.value.trim(),
    branch: inquiryForm.elements.branch.value,
    classLevel: inquiryForm.elements.classLevel.value,
    board: inquiryForm.elements.board.value,
    medium: inquiryForm.elements.medium.value,
    academicYear: inquiryForm.elements.academicYear.value,
    stream: inquiryForm.elements.stream.value,
    program: inquiryForm.elements.program.value,
    guardianContact: inquiryForm.elements.guardianContact.value.trim(),
    question: inquiryForm.elements.question.value.trim(),
  };

  inquiries.unshift(inquiry);
  localStorage.setItem(inquiryStorageKey, JSON.stringify(inquiries.slice(0, 500)));
  inquiryForm.reset();
  updateStreamField();
  formStatus.textContent = `Thank you. Your enquiry ${inquiry.id} was saved on this device.`;
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.error("Service worker registration failed:", error);
  });
}
