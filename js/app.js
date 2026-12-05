
"use strict";

const STORAGE_KEY = "birthdayHub.birthdays.v1";
const $ = (id) => document.getElementById(id);
const modal = $("birthdayModal");

let birthdays = loadBirthdays();
let toastTimer;

const months = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December"
];

const colors = [
  "#302b58", "#203c50", "#49344e",
  "#4b3d2c", "#25443e", "#3b3150"
];

// Load saved birthdays safely.
function loadBirthdays() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

    if (!Array.isArray(saved)) return [];

    return saved.filter(person =>
      person &&
      typeof person.id === "string" &&
      typeof person.name === "string" &&
      person.name.trim() &&
      isValidDate(person.date)
    );
  } catch (error) {
    console.error("Could not load birthdays:", error);
    return [];
  }
}

// Save birthdays.
function saveBirthdays() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(birthdays));
  } catch (error) {
    console.error("Could not save birthdays:", error);
    showToast("Unable to save birthdays in this browser.");
  }
}

// Validate YYYY-MM-DD dates.
function isValidDate(value) {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year &&
         date.getMonth() === month - 1 &&
         date.getDate() === day;
}

// Convert a date string into a local date.
function parseDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

// Create today's date without a time component.
function todayDate() {
  const today = new Date();
  return new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
}

// Calculate the next birthday.
function nextBirthday(dateString) {
  const birth = parseDate(dateString);
  const today = todayDate();

  let year = today.getFullYear();

  function birthdayInYear(targetYear) {
    if (
      birth.getMonth() === 1 &&
      birth.getDate() === 29
    ) {
      const leapDate = new Date(targetYear, 1, 29);

      if (leapDate.getMonth() !== 1) {
        return new Date(targetYear, 1, 28);
      }

      return leapDate;
    }

    return new Date(
      targetYear,
      birth.getMonth(),
      birth.getDate()
    );
  }

  let next = birthdayInYear(year);

  if (next < today) {
    year++;
    next = birthdayInYear(year);
  }

  return next;
}

// Calculate days remaining, avoiding daylight-saving errors.
function daysUntil(dateString) {
  const today = todayDate();
  const next = nextBirthday(dateString);

  const todayUTC = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const nextUTC = Date.UTC(
    next.getFullYear(),
    next.getMonth(),
    next.getDate()
  );

  return Math.round((nextUTC - todayUTC) / 86400000);
}

// Calculate the age the person will turn.
function ageTurning(dateString) {
  const birth = parseDate(dateString);
  return nextBirthday(dateString).getFullYear() - birth.getFullYear();
}

// Prevent user input from inserting HTML.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// Get initials for the birthday avatar.
function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase();
}

// Display a temporary message.
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    $("toast").classList.remove("show");
  }, 2600);
}

// Open the birthday modal.
function openModal(record = null) {
  $("birthdayForm").reset();

  $("birthdayId").value = record?.id || "";

  $("modalTitle").textContent = record
    ? "Edit birthday"
    : "Add a birthday";

  $("saveButton").innerHTML = record
    ? 'Update birthday <span>→</span>'
    : 'Save birthday <span>→</span>';

  if (record) {
    $("personName").value = record.name;
    $("birthDate").value = record.date;
    $("relationship").value = record.relationship || "Friend";
    $("personNotes").value = record.notes || "";
  }

  modal.hidden = false;
  $("personName").focus();
}

// Close the modal.
function closeModal() {
  modal.hidden = true;
}

// Render dashboard and birthday lists.
function render() {
  const query = $("searchInput").value.trim().toLowerCase();
  const month = $("monthFilter").value;

  const sorted = [...birthdays].sort(
    (a, b) => daysUntil(a.date) - daysUntil(b.date)
  );

  const filtered = sorted.filter(person =>
    person.name.toLowerCase().includes(query) &&
    (
      month === "all" ||
      String(parseDate(person.date).getMonth()) === month
    )
  );

  // Dashboard statistics.
  $("totalCount").textContent = birthdays.length;

  const currentMonth = new Date().getMonth();

  $("monthCount").textContent = birthdays.filter(
    person => parseDate(person.date).getMonth() === currentMonth
  ).length;

  $("listCount").textContent = `${birthdays.length} saved`;

  // Next birthday countdown.
  if (sorted.length) {
    const next = sorted[0];
    const days = daysUntil(next.date);

    $("nextCountdown").textContent =
      days === 0 ? "Today!" :
      `${days} day${days === 1 ? "" : "s"}`;

    $("nextName").textContent = `${next.name}'s birthday`;
  } else {
    $("nextCountdown").textContent = "—";
    $("nextName").textContent = "Add a birthday to begin";
  }

  // Main birthday list.
  if (!filtered.length) {
    $("birthdayList").innerHTML = birthdays.length
      ? `
        <div class="empty-state">
          <div class="empty-icon">⌕</div>
          <strong>No birthdays found</strong>
          <p>Try another name or month.</p>
        </div>
      `
      : `
        <div class="empty-state">
          <div class="empty-icon">🎂</div>
          <strong>Your birthday list is waiting</strong>
          <p>Add your first birthday to get started.</p>
          <button class="text-button" id="emptyAdd">
            ＋ Add a birthday
          </button>
        </div>
      `;

    const emptyAdd = $("emptyAdd");

    if (emptyAdd) {
      emptyAdd.addEventListener("click", () => openModal());
    }
  } else {
    $("birthdayList").innerHTML = filtered.map((person, index) => {
      const date = parseDate(person.date);
      const days = daysUntil(person.date);

      const dateLabel =
        `${months[date.getMonth()].slice(0, 3)} ${date.getDate()}`;

      const countdown =
        days === 0 ? "Today!" :
        days === 1 ? "Tomorrow" :
        `In ${days} days`;

      return `
        <article class="birthday-row">
          <div class="person-avatar"
               style="background:${colors[index % colors.length]}">
            ${escapeHTML(initials(person.name))}
          </div>

          <div class="person-info">
            <strong>${escapeHTML(person.name)}</strong>
            <small>
              ${escapeHTML(person.relationship || "Friend")}
              · Turning ${ageTurning(person.date)}
            </small>
          </div>

          <div class="birthday-date">
            <strong>${dateLabel}</strong>
            <small>${countdown}</small>
          </div>

          <div class="row-actions">
            <button data-action="edit"
                    data-id="${escapeHTML(person.id)}"
                    aria-label="Edit ${escapeHTML(person.name)}">
              Edit
            </button>

            <button data-action="delete"
                    data-id="${escapeHTML(person.id)}"
                    aria-label="Delete ${escapeHTML(person.name)}">
              Delete
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  // Upcoming birthdays.
  const upcoming = sorted.slice(0, 5);

  $("upcomingList").innerHTML = upcoming.length
    ? upcoming.map(person => {
        const date = nextBirthday(person.date);
        const days = daysUntil(person.date);

        const dayLabel =
          days === 0 ? "Today" :
          days === 1 ? "Tomorrow" :
          `${days} days`;

        return `
          <div class="upcoming-item">
            <div class="date-tile">
              <b>${date.getDate()}</b>
              <small>${months[date.getMonth()].slice(0, 3)}</small>
            </div>

            <div class="upcoming-person">
              <strong>${escapeHTML(person.name)}</strong>
              <small>${escapeHTML(person.relationship || "Friend")}</small>
            </div>

            <span class="days-tag">${dayLabel}</span>
          </div>
        `;
      }).join("")
    : '<div class="mini-empty">Your upcoming birthdays will appear here.</div>';
}

// Populate month filter.
function populateMonthFilter() {
  $("monthFilter").innerHTML =
    '<option value="all">All months</option>' +
    months.map((month, index) =>
      `<option value="${index}">${month}</option>`
    ).join("");
}

// Add or update birthday.
function addOrUpdateBirthday(event) {
  event.preventDefault();

  const id = $("birthdayId").value;
  const name = $("personName").value.trim();
  const date = $("birthDate").value;

  if (!name || !date) {
    showToast("Please enter a name and date of birth.");
    return;
  }

  if (!isValidDate(date)) {
    showToast("Please enter a valid date.");
    return;
  }

  const selected = parseDate(date);
  selected.setHours(0, 0, 0, 0);

  const today = todayDate();

  if (selected > today) {
    showToast("Please choose a date of birth in the past or today.");
    return;
  }

  // Check duplicate birthdays.
  const duplicate = birthdays.some(person =>
    person.date === date &&
    person.name.toLowerCase() === name.toLowerCase() &&
    person.id !== id
  );

  if (duplicate) {
    showToast("That birthday is already in your list.");
    return;
  }

  const record = {
    id: id || (
      window.crypto?.randomUUID?.() ||
      String(Date.now())
    ),
    name,
    date,
    relationship: $("relationship").value,
    notes: $("personNotes").value.trim()
  };

  if (id) {
    birthdays = birthdays.map(person =>
      person.id === id ? record : person
    );

    showToast("Birthday updated successfully.");
  } else {
    birthdays.push(record);
    showToast("Birthday added. Let the celebrations begin!");
  }

  saveBirthdays();
  closeModal();
  render();
}

// Handle edit and delete operations.
function handleListClick(event) {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const person = birthdays.find(
    item => item.id === button.dataset.id
  );

  if (!person) return;

  if (button.dataset.action === "edit") {
    openModal(person);
  }

  if (button.dataset.action === "delete") {
    if (confirm(`Delete ${person.name}'s birthday?`)) {
      birthdays = birthdays.filter(
        item => item.id !== person.id
      );

      saveBirthdays();
      render();
      showToast("Birthday removed.");
    }
  }
}

// Request permission for birthday notifications.
function requestNotifications() {
  if (!("Notification" in window)) {
    showToast("This browser does not support notifications.");
    return;
  }

  if (Notification.permission === "granted") {
    showToast("Notifications are already enabled.");
    checkBirthdayNotifications();
    return;
  }

  Notification.requestPermission().then(permission => {
    if (permission === "granted") {
      showToast("Notifications enabled successfully!");
      checkBirthdayNotifications();
    } else {
      showToast("Notification permission was not granted.");
    }
  });
}

// Check birthdays when the app is opened.
function checkBirthdayNotifications() {
  if (!("Notification" in window)) return;

  if (Notification.permission !== "granted") return;

  const todayPeople = birthdays.filter(
    person => daysUntil(person.date) === 0
  );

  todayPeople.forEach(person => {
    try {
      new Notification("Birthday Hub 🎂", {
        body: `Today is ${person.name}'s birthday!`
      });
    } catch (error) {
      console.error("Notification could not be displayed:", error);
    }
  });
}

// Connect dashboard buttons.
$("addBirthdayTop").addEventListener("click", () => openModal());
$("notificationButton").addEventListener("click", requestNotifications);
$("bannerAdd").addEventListener("click", () => openModal());

$("closeModal").addEventListener("click", closeModal);
$("cancelModal").addEventListener("click", closeModal);

$("birthdayForm").addEventListener(
  "submit",
  addOrUpdateBirthday
);

$("birthdayList").addEventListener(
  "click",
  handleListClick
);

$("searchInput").addEventListener("input", render);
$("monthFilter").addEventListener("change", render);

// Close modal by clicking outside it.
modal.addEventListener("click", event => {
  if (event.target === modal) {
    closeModal();
  }
});

// Close modal using Escape key.
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !modal.hidden) {
    closeModal();
  }
});

// Display current date.
$("todayLabel").textContent = new Intl.DateTimeFormat(
  "en-IN",
  {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }
).format(new Date()).toUpperCase();

// Start application.
populateMonthFilter();
render();
checkBirthdayNotifications();
