const STORAGE_KEY = "birthdayHub.birthdays.v1";
const $ = (id) => document.getElementById(id);
const modal = $("birthdayModal");
let birthdays = loadBirthdays();
let toastTimer;

const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const colors = ["#302b58","#203c50","#49344e","#4b3d2c","#25443e","#3b3150"];

function loadBirthdays() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
}
function saveBirthdays() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(birthdays));
}
function parseDate(value) {
  const [y,m,d] = value.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}
function nextBirthday(dateString) {
  const birth = parseDate(dateString);
  const today = new Date();
  today.setHours(0,0,0,0);
  let next = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
  // A Feb 29 birthday is observed on Feb 28 in non-leap years.
  if (birth.getMonth() === 1 && birth.getDate() === 29 && next.getMonth() !== 1) next = new Date(today.getFullYear(),1,28);
  if (next < today) {
    next = new Date(today.getFullYear()+1, birth.getMonth(), birth.getDate());
    if (birth.getMonth() === 1 && birth.getDate() === 29 && next.getMonth() !== 1) next = new Date(today.getFullYear()+1,1,28);
  }
  return next;
}
function daysUntil(dateString) {
  const today = new Date(); today.setHours(0,0,0,0);
  return Math.round((nextBirthday(dateString) - today) / 86400000);
}
function ageTurning(dateString) {
  const birth = parseDate(dateString);
  return nextBirthday(dateString).getFullYear() - birth.getFullYear();
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function initials(name) {
  return name.trim().split(/\s+/).slice(0,2).map(part => part[0]).join("").toUpperCase();
}
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function openModal(record = null) {
  $("birthdayForm").reset();
  $("birthdayId").value = record?.id || "";
  $("modalTitle").textContent = record ? "Edit birthday" : "Add a birthday";
  $("saveButton").innerHTML = record ? 'Update birthday <span>→</span>' : 'Save birthday <span>→</span>';
  if (record) {
    $("personName").value = record.name;
    $("birthDate").value = record.date;
    $("relationship").value = record.relationship || "Friend";
    $("personNotes").value = record.notes || "";
  }
  modal.hidden = false;
  $("personName").focus();
}
function closeModal() { modal.hidden = true; }

function render() {
  const query = $("searchInput").value.trim().toLowerCase();
  const month = $("monthFilter").value;
  const sorted = [...birthdays].sort((a,b) => daysUntil(a.date)-daysUntil(b.date));
  const filtered = sorted.filter(person =>
    person.name.toLowerCase().includes(query) &&
    (month === "all" || String(parseDate(person.date).getMonth()) === month)
  );

  $("totalCount").textContent = birthdays.length;
  const currentMonth = new Date().getMonth();
  $("monthCount").textContent = birthdays.filter(p => parseDate(p.date).getMonth() === currentMonth).length;
  $("listCount").textContent = `${birthdays.length} saved`;
  if (sorted.length) {
    const next = sorted[0], days = daysUntil(next.date);
    $("nextCountdown").textContent = days === 0 ? "Today!" : `${days} day${days === 1 ? "" : "s"}`;
    $("nextName").textContent = `${next.name}'s birthday`;
  } else {
    $("nextCountdown").textContent = "—";
    $("nextName").textContent = "Add a birthday to begin";
  }

  if (!filtered.length) {
    $("birthdayList").innerHTML = birthdays.length
      ? '<div class="empty-state"><div class="empty-icon">⌕</div><strong>No birthdays found</strong><p>Try another name or month.</p></div>'
      : '<div class="empty-state"><div class="empty-icon">🎂</div><strong>Your birthday list is waiting</strong><p>Add your first birthday to get started.</p><button class="text-button" id="emptyAdd">＋ Add a birthday</button></div>';
    const emptyAdd = $("emptyAdd");
    if (emptyAdd) emptyAdd.addEventListener("click", () => openModal());
  } else {
    $("birthdayList").innerHTML = filtered.map((p,i) => {
      const date = parseDate(p.date), days = daysUntil(p.date);
      const dateLabel = `${months[date.getMonth()].slice(0,3)} ${date.getDate()}`;
      const countdown = days === 0 ? "Today!" : days === 1 ? "Tomorrow" : `In ${days} days`;
      return `<article class="birthday-row">
        <div class="person-avatar" style="background:${colors[i % colors.length]}">${escapeHTML(initials(p.name))}</div>
        <div class="person-info"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.relationship || "Friend")} · Turning ${ageTurning(p.date)}</small></div>
        <div class="birthday-date"><strong>${dateLabel}</strong><small>${countdown}</small></div>
        <div class="row-actions"><button data-action="edit" data-id="${p.id}" aria-label="Edit ${escapeHTML(p.name)}">Edit</button><button data-action="delete" data-id="${p.id}" aria-label="Delete ${escapeHTML(p.name)}">Delete</button></div>
      </article>`;
    }).join("");
  }

  const upcoming = sorted.slice(0,5);
  $("upcomingList").innerHTML = upcoming.length ? upcoming.map(p => {
    const date = nextBirthday(p.date), days = daysUntil(p.date);
    const dayLabel = days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`;
    return `<div class="upcoming-item"><div class="date-tile"><b>${date.getDate()}</b><small>${months[date.getMonth()].slice(0,3)}</small></div><div class="upcoming-person"><strong>${escapeHTML(p.name)}</strong><small>${escapeHTML(p.relationship || "Friend")}</small></div><span class="days-tag">${dayLabel}</span></div>`;
  }).join("") : '<div class="mini-empty">Your upcoming birthdays will appear here.</div>';
}

function populateMonthFilter() {
  $("monthFilter").innerHTML = '<option value="all">All months</option>' + months.map((m,i) => `<option value="${i}">${m}</option>`).join("");
}
function addOrUpdateBirthday(event) {
  event.preventDefault();
  const id = $("birthdayId").value;
  const name = $("personName").value.trim();
  const date = $("birthDate").value;
  if (!name || !date) return;
  const selected = parseDate(date);
  if (selected > new Date()) {
    showToast("Please choose a date of birth in the past.");
    return;
  }
  const duplicate = birthdays.some(p => p.date === date && p.name.toLowerCase() === name.toLowerCase() && p.id !== id);
  if (duplicate) {
    showToast("That birthday is already in your list.");
    return;
  }
  const record = { id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), name, date, relationship: $("relationship").value, notes: $("personNotes").value.trim() };
  if (id) {
    birthdays = birthdays.map(p => p.id === id ? record : p);
    showToast("Birthday updated successfully.");
  } else {
    birthdays.push(record);
    showToast("Birthday added. Let the celebrations begin!");
  }
  saveBirthdays();
  closeModal();
  render();
}
function handleListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const person = birthdays.find(p => p.id === button.dataset.id);
  if (!person) return;
  if (button.dataset.action === "edit") openModal(person);
  if (button.dataset.action === "delete") {
    if (confirm(`Delete ${person.name}'s birthday?`)) {
      birthdays = birthdays.filter(p => p.id !== person.id);
      saveBirthdays(); render(); showToast("Birthday removed.");
    }
  }
}

function requestNotifications() {
  if (!("Notification" in window)) {
    showToast("This browser does not support notifications.");
    return;
  }
  Notification.requestPermission().then(permission => {
    if (permission === "granted") {
      const todayPeople = birthdays.filter(p => daysUntil(p.date) === 0);
      if (todayPeople.length) {
        todayPeople.forEach(p => new Notification("Birthday Hub 🎂", { body: `Today is ${p.name}'s birthday!` }));
      } else {
        showToast("Notifications enabled. We'll check birthdays when you open the app.");
      }
    } else {
      showToast("Notification permission was not granted.");
    }
  });
}

$("addBirthdayTop").addEventListener("click", () => openModal());
$("bannerAdd").addEventListener("click", () => openModal());
$("emptyAdd")?.addEventListener("click", () => openModal());
$("closeModal").addEventListener("click", closeModal);
$("cancelModal").addEventListener("click", closeModal);
$("birthdayForm").addEventListener("submit", addOrUpdateBirthday);
$("birthdayList").addEventListener("click", handleListClick);
$("searchInput").addEventListener("input", render);
$("monthFilter").addEventListener("change", render);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape" && !modal.hidden) closeModal(); });

$("todayLabel").textContent = new Intl.DateTimeFormat("en-IN", { weekday:"long", day:"numeric", month:"long", year:"numeric" }).format(new Date()).toUpperCase();
populateMonthFilter();
render();
