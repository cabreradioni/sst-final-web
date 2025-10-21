// =========================
// STUDY SESSION TRACKER JS
// =========================

// Elementos principales
const studentInput = document.getElementById("studentName");
const btnAdd = document.getElementById("btnAdd");
const btnList = document.getElementById("btnList");
const btnCsv = document.getElementById("btnCsv");
const btnTheme = document.getElementById("btnTheme");
const btnReset = document.getElementById("btnReset");

const studentsBody = document.getElementById("studentsBody");
const metricsBody = document.getElementById("metricsBody");

const sessionMinutesInput = document.getElementById("sessionMinutes");
const timerDisplay = document.getElementById("timerDisplay");
const btnStart = document.getElementById("btnStart");
const btnStop = document.getElementById("btnStop");
const btnResetTimer = document.getElementById("btnResetTimer");

// Datos
let students = JSON.parse(localStorage.getItem("studentsList")) || [];
let isDarkMode = localStorage.getItem("theme") === "dark";
let timer = null;
let elapsedSeconds = 0;

// =========================
// RENDER DE TABLA
// =========================
function renderStudents() {
  studentsBody.innerHTML = "";

  students.forEach((student, index) => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td class="th-name">${student.name}</td>
      <td class="th-center"><input type="number" min="0" value="${student.responses}" class="input-resp" data-index="${index}" data-field="responses"/></td>
      <td class="th-center"><input type="number" min="0" value="${student.dialogue}" class="input-resp" data-index="${index}" data-field="dialogue"/></td>
      <td class="th-center"><input type="number" min="0" value="${student.chat}" class="input-resp" data-index="${index}" data-field="chat"/></td>
      <td class="th-center total">${student.total || 0}</td>
      <td class="th-center"><button class="btn btn-small btn-danger" data-index="${index}">🗑</button></td>
    `;

    studentsBody.appendChild(tr);
  });

  updateMetrics();
  updateCharts();
}

// =========================
// EVENTOS DE INPUT
// =========================
studentsBody.addEventListener("input", (e) => {
  if (e.target.classList.contains("input-resp")) {
    const index = e.target.dataset.index;
    const field = e.target.dataset.field;
    const value = parseFloat(e.target.value) || 0;
    students[index][field] = value;
    students[index].total =
      (students[index].responses || 0) +
      (students[index].dialogue || 0) +
      (students[index].chat || 0);
    saveStudents();
    renderStudents();
  }
});

studentsBody.addEventListener("click", (e) => {
  if (e.target.tagName === "BUTTON") {
    const index = e.target.dataset.index;
    students.splice(index, 1);
    saveStudents();
    renderStudents();
  }
});

// =========================
// AGREGAR ESTUDIANTE
// =========================
btnAdd.addEventListener("click", () => {
  const name = studentInput.value.trim();
  if (!name) return alert("Please enter a student name.");
  students.push({ name, responses: 0, dialogue: 0, chat: 0, total: 0 });
  saveStudents();
  renderStudents();
  studentInput.value = "";
});

// =========================
// GUARDAR Y CARGAR LOCALSTORAGE
// =========================
function saveStudents() {
  localStorage.setItem("studentsList", JSON.stringify(students));
}

// =========================
// LISTA DE ESTUDIANTES GUARDADOS
// =========================
btnList.addEventListener("click", () => {
  const list = JSON.parse(localStorage.getItem("studentsList")) || [];
  if (list.length === 0) {
    alert("No saved students found.");
    return;
  }
  let names = list.map((s, i) => `${i + 1}. ${s.name}`).join("\n");
  alert("Saved Students:\n\n" + names);
});

// =========================
// MÉTRICAS
// =========================
function updateMetrics() {
  let totalResponses = 0,
    responses = 0,
    dialogue = 0,
    chat = 0;

  students.forEach((s) => {
    totalResponses += s.total || 0;
    responses += s.responses || 0;
    dialogue += s.dialogue || 0;
    chat += s.chat || 0;
  });

  const divisor = students.length ? students.length * (parseInt(sessionMinutesInput.value) || 1) : 1;
  const avgTotal = totalResponses / divisor;
  const avgResponses = responses / divisor;
  const avgDialogue = dialogue / divisor;
  const avgChat = chat / divisor;

  metricsBody.querySelector('[data-metric="total"]').textContent = avgTotal.toFixed(1);
  metricsBody.querySelector('[data-metric="responses"]').textContent = avgResponses.toFixed(1);
  metricsBody.querySelector('[data-metric="dialogue"]').textContent = avgDialogue.toFixed(1);
  metricsBody.querySelector('[data-metric="chat"]').textContent = avgChat.toFixed(1);
}

// =========================
// EXPORTAR CSV
// =========================
btnCsv.addEventListener("click", () => {
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Name,Responses,Dialogue,Chat,Total\n";
  students.forEach((s) => {
    csvContent += `${s.name},${s.responses},${s.dialogue},${s.chat},${s.total}\n`;
  });
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "study_session.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

// =========================
// TEMA CLARO/OSCURO
// =========================
function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
}

btnTheme.addEventListener("click", () => {
  isDarkMode = !isDarkMode;
  setTheme(isDarkMode);
});

// =========================
// TEMPORIZADOR DE SESIÓN
// =========================
btnStart.addEventListener("click", () => {
  if (timer) return;
  timer = setInterval(() => {
    elapsedSeconds++;
    timerDisplay.textContent = formatTime(elapsedSeconds);
  }, 1000);
});

btnStop.addEventListener("click", () => {
  clearInterval(timer);
  timer = null;
});

btnResetTimer.addEventListener("click", () => {
  clearInterval(timer);
  timer = null;
  elapsedSeconds = 0;
  timerDisplay.textContent = "00:00:00";
});

function formatTime(seconds) {
  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

// =========================
// REINICIAR TODO
// =========================
btnReset.addEventListener("click", () => {
  if (!confirm("Reset all data?")) return;
  students = [];
  saveStudents();
  renderStudents();
});

// =========================
// GRÁFICOS
// =========================
let barChart, pieChart;

function updateCharts() {
  const ctxBar = document.getElementById("barChart").getContext("2d");
  const ctxPie = document.getElementById("pieChart").getContext("2d");

  const barData = {
    labels: ["Responses", "Dialogue", "Chat"],
    datasets: [
      {
        label: "Average per Minute",
        data: [
          parseFloat(metricsBody.querySelector('[data-metric="responses"]').textContent),
          parseFloat(metricsBody.querySelector('[data-metric="dialogue"]').textContent),
          parseFloat(metricsBody.querySelector('[data-metric="chat"]').textContent),
        ],
        backgroundColor: ["#7da0fa", "#a2d2ff", "#9dd9d2"],
        borderRadius: 6,
      },
    ],
  };

  const pieData = {
    labels: students.map((s) => s.name),
    datasets: [
      {
        data: students.map((s) => s.total),
        backgroundColor: ["#a8dadc", "#ffb5a7", "#bde0fe", "#cdb4db"],
        borderColor: "#ffffff",
        borderWidth: 2,
      },
    ],
  };

  if (barChart) barChart.destroy();
  if (pieChart) pieChart.destroy();

  barChart = new Chart(ctxBar, {
    type: "bar",
    data: barData,
    options: {
      responsive: true,
      plugins: { legend: { display: true } },
      scales: { y: { beginAtZero: true } },
    },
  });

  pieChart = new Chart(ctxPie, {
    type: "pie",
    data: pieData,
    options: {
      responsive: true,
      plugins: { legend: { display: true, position: "bottom" } },
    },
  });
}

// =========================
// INICIALIZAR
// =========================
function init() {
  setTheme(isDarkMode);
  renderStudents();
}
init();
