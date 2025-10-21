// === VARIABLES GLOBALES ===
const studentTable = document.getElementById("tableBody");
const avgTotal = document.getElementById("avgTotal");
const avgResponses = document.getElementById("avgResponses");
const avgDialogue = document.getElementById("avgDialogue");
const avgChat = document.getElementById("avgChat");
const addStudentBtn = document.getElementById("addStudent");
const resetBtn = document.getElementById("resetSession");
const downloadBtn = document.getElementById("downloadCSV");
const studentNameInput = document.getElementById("studentName");

let students = [];

// === FUNCIONES ===

// Agregar estudiante
addStudentBtn.addEventListener("click", () => {
  const name = studentNameInput.value.trim();
  if (name === "") return alert("Please enter a student name.");
  students.push({ name, responses: 0, dialogue: 0, chat: 0 });
  studentNameInput.value = "";
  renderTable();
});

// Renderizar tabla
function renderTable() {
  studentTable.innerHTML = "";
  students.forEach((student, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${student.name}</td>
      <td contenteditable="true" oninput="updateValue(${index}, 'responses', this.innerText)">${student.responses}</td>
      <td contenteditable="true" oninput="updateValue(${index}, 'dialogue', this.innerText)">${student.dialogue}</td>
      <td contenteditable="true" oninput="updateValue(${index}, 'chat', this.innerText)">${student.chat}</td>
      <td>${getTotal(student)}</td>
      <td><button onclick="deleteStudent(${index})">🗑️</button></td>
    `;
    studentTable.appendChild(row);
  });
  updateAverages();
}

// Calcular total por estudiante
function getTotal(student) {
  return (Number(student.responses) + Number(student.dialogue) + Number(student.chat)) || 0;
}

// Actualizar valor
window.updateValue = function (index, key, value) {
  students[index][key] = Number(value) || 0;
  renderTable();
};

// Eliminar estudiante
window.deleteStudent = function (index) {
  students.splice(index, 1);
  renderTable();
};

// Resetear sesión
resetBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to reset?")) {
    students = [];
    renderTable();
  }
});

// Calcular promedios
function updateAverages() {
  if (students.length === 0) {
    avgTotal.textContent = avgResponses.textContent = avgDialogue.textContent = avgChat.textContent = 0;
    window.updateChart();
    return;
  }

  const totalResponses = students.reduce((a, s) => a + s.responses, 0);
  const totalDialogue = students.reduce((a, s) => a + s.dialogue, 0);
  const totalChat = students.reduce((a, s) => a + s.chat, 0);
  const totalSum = students.reduce((a, s) => a + getTotal(s), 0);

  avgResponses.textContent = (totalResponses / students.length).toFixed(1);
  avgDialogue.textContent = (totalDialogue / students.length).toFixed(1);
  avgChat.textContent = (totalChat / students.length).toFixed(1);
  avgTotal.textContent = (totalSum / students.length).toFixed(1);

  window.updateChart();
}

// Descargar CSV
downloadBtn.addEventListener("click", () => {
  let csv = "Student,Responses,Dialogue,Chat,Total\n";
  students.forEach(s => {
    csv += `${s.name},${s.responses},${s.dialogue},${s.chat},${getTotal(s)}\n`;
  });
  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "session_data.csv";
  link.click();
});

// Render inicial
renderTable();
