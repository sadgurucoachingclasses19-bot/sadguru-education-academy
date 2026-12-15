const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const inquiryForm = document.querySelector("#inquiry-form");
const formStatus = document.querySelector("#form-status");
const classLevel = document.querySelector("#class-level");
const streamField = document.querySelector("#stream-field");
const streamSelect = document.querySelector("#stream");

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

  formStatus.textContent =
    "This preview isn’t connected, so your details were not sent or saved. The academy needs to connect an admissions destination before launch.";
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => {
    console.error("Service worker registration failed:", error);
  });
}
