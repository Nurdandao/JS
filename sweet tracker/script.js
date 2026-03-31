const calendarBody = document.getElementById("calendarBody");
const sweetForm = document.getElementById("sweetForm");
const dayModal = document.getElementById("dayModal");
const modalOverlay = document.getElementById("modalOverlay");
const closeModalBtn = document.getElementById("closeModal");
const journalForm = document.getElementById("journalForm");
const journalLog = document.getElementById("journalLog");
const weeklySummary = document.getElementById("weeklySummary");
const topTreats = document.getElementById("topTreats");

const today = new Date();
const year = today.getFullYear();
const month = today.getMonth();

let entries = JSON.parse(localStorage.getItem("sweetEntries")) || [];
let journalEntries = JSON.parse(localStorage.getItem("journalEntries")) || [];

const tips = [
  "One square of chocolate is still a treat.",
  "Pair your treat with warm tea to feel more satisfied.",
  "Try savoring one candy slowly instead of grabbing a handful.",
  "No guilt - sweets are part of life.",
  "Write down your treat - it helps you enjoy it more.",
  "Small treats can lift your mood. Just notice how often.",
  "Dark chocolate goes well with herbal tea - calming and rich.",
  "Pause before eating: are you hungry or just bored?",
  "You're doing great. One step at a time."
];

function showRandomTip() {
  const tipsElement = document.getElementById("tips");
  if (tipsElement) {
    const randomIndex = Math.floor(Math.random() * tips.length);
    tipsElement.textContent = `🍭 ${tips[randomIndex]}`;
  }
}

function saveEntry(sweet, qty, date) {
  const entry = {
    id: Date.now(),
    sweet,
    qty,
    date,
    timestamp: new Date(date).toLocaleString()
  };
  entries.push(entry);
  localStorage.setItem("sweetEntries", JSON.stringify(entries));
  refreshCalendar();
  alert("Saved!");
}

function getEntriesForDay(day) {
  return entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate.getDate() === day &&
           entryDate.getMonth() === month &&
           entryDate.getFullYear() === year;
  });
}

function getMonthName(index) {
  const months = ["January", "February", "March", "April", "May", "June",
                  "July", "August", "September", "October", "November", "December"];
  return months[index];
}

function openDayModal(day) {
  const dayEntries = getEntriesForDay(day);
  const modalDate = document.getElementById("modalDate");
  const modalContent = document.getElementById("modalContent");
  modalDate.textContent = `${getMonthName(month)} ${day}, ${year}`;
  
  if (dayEntries.length === 0) {
    modalContent.innerHTML = '<div class="modal-empty">No entries for this day🍬</div>';
  } else {
    modalContent.innerHTML = dayEntries.map(entry => `
      <div class="modal-entry">
        <div class="entry-name">🍭 ${entry.sweet}</div>
        <span class="entry-qty">Qty: ${entry.qty}</span>
        <span class="entry-time">${entry.timestamp}</span>
        <button class="entry-delete" data-id="${entry.id}">Delete</button>
      </div>
    `).join('');
    
    document.querySelectorAll(".entry-delete").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const id = parseInt(e.target.dataset.id);
        entries = entries.filter(en => en.id !== id);
        localStorage.setItem("sweetEntries", JSON.stringify(entries));
        openDayModal(day);
        refreshCalendar();
      });
    });
  }
  
  dayModal.classList.add("active");
  modalOverlay.classList.add("active");
}

function closeDayModal() {
  dayModal.classList.remove("active");
  modalOverlay.classList.remove("active");
}

function generateCandyCalendar() {
  calendarBody.innerHTML = "";
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  let dayCounter = 1;
  
  for (let i = 0; i < 6; i++) {
    const row = document.createElement("tr");
    
    for (let j = 0; j < 7; j++) {
      const cell = document.createElement("td");
      
      if (i === 0 && j < firstDay) {
        cell.innerHTML = "";
      } 
      
      else if (dayCounter <= daysInMonth) {
        cell.classList.add("candy-day");
        const dayEntries = getEntriesForDay(dayCounter);
        
        let html = `<span class="day-number">${dayCounter}</span>`;
        if (dayEntries.length > 0) {
          cell.classList.add("has-entries");
          html += `<span class="entry-count">📌 ${dayEntries.length}</span>`;
        }
        cell.innerHTML = html;
        
        const currentDay = dayCounter;
        cell.addEventListener("click", () => openDayModal(currentDay));
        dayCounter++;
      } 
      else {
        cell.innerHTML = "";
      }
      
      row.appendChild(cell);
    }
    calendarBody.appendChild(row);
  }
}

function refreshCalendar() {
  entries = JSON.parse(localStorage.getItem("sweetEntries")) || [];
  generateCandyCalendar();
}

if (sweetForm) {
  sweetForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("sweetName").value.trim();
    const qty = document.getElementById("sweetQty").value;
    const date = document.getElementById("sweetDate").value;
    
    if (!name || !qty || !date) {
      alert("Fill all fields!");
      return;
    }
    
    saveEntry(name, qty, date);
    sweetForm.reset();
  });
}

if (closeModalBtn) closeModalBtn.addEventListener("click", closeDayModal);
if (modalOverlay) modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) closeDayModal();
});

function displayJournal() {
  if (!journalLog) return;
  
  if (journalEntries.length === 0) {
    journalLog.innerHTML = '<p style="color:#999; text-align:center;">No entries yet✍️</p>';
    return;
  }
  
  journalLog.innerHTML = journalEntries.map(entry => `
    <div class="journal-entry">
      <p><strong>${entry.mood} ${entry.date}</strong></p>
      <p>${entry.text}</p>
      <button class="journal-delete" data-id="${entry.id}">Delete</button>
    </div>
  `).join('');
  
  document.querySelectorAll(".journal-delete").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const id = parseInt(e.target.dataset.id);
      journalEntries = journalEntries.filter(en => en.id !== id);
      localStorage.setItem("journalEntries", JSON.stringify(journalEntries));
      displayJournal();
    });
  });
}

if (journalForm) {
  journalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = document.getElementById("journalEntry").value.trim();
    const mood = document.getElementById("moodSelect").value;
    
    if (!text) {
      alert("Write something!");
      return;
    }
    
    journalEntries.unshift({
      id: Date.now(),
      text,
      mood,
      date: new Date().toLocaleDateString()
    });
    
    localStorage.setItem("journalEntries", JSON.stringify(journalEntries));
    journalForm.reset();
    displayJournal();
    alert("Saved!");
  });
}

window.addEventListener("load", () => {
  showRandomTip();
  generateCandyCalendar();
  displayJournal();
});

function getWeekEntries() {
  const now = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(now.getDate() - 7);
  
  return entries.filter(entry => {
    const entryDate = new Date(entry.date);
    return entryDate >= weekAgo && entryDate <= now;
  });
}

function summarizeWeek() {
  const weekEntries = getWeekEntries();
  const dailyCounts = {};
  weekEntries.forEach(entry => {
    const day = new Date(entry.date).toLocaleDateString();
    dailyCounts[day] = (dailyCounts[day] || 0) + parseInt(entry.qty);
  });
  weeklySummary.innerHTML = Object.entries(dailyCounts).map(([day, count]) =>
    `<li>${day}: ${count} treats</li>`
  ).join('');
}

function summarizeTopTreats() {
  const treatCounts = {};
  entries.forEach(entry => {
    treatCounts[entry.sweet] = (treatCounts[entry.sweet] || 0) + parseInt(entry.qty);
  });
  const sortedTreats = Object.entries(treatCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  topTreats.innerHTML = sortedTreats.map(([treat, count]) =>
    `<li>${treat}: ${count} times</li>`
  ).join('');
}
window.addEventListener("load", () => {
  summarizeWeek();
  summarizeTopTreats();
});