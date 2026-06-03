const PASSING_GRADE = 70;
const TUTOR_NAME = "Abril Ayala Sanchez";
const DEFAULT_STUDENT_PASSWORD = "alumno123";
const DEFAULT_TUTOR_PASSWORD = "tutor123";
const THEME_KEY = "academic-tracking-theme";
const STUDENT_SESSION_KEY = "academic-tracking-student-session";
const STUDENT_ID_KEY = "academic-tracking-student-id";
const TUTOR_PASSWORD_KEY = "academic-tracking-tutor-password";
const TUTOR_SESSION_KEY = "academic-tracking-tutor-session";
const TUTOR_NOTIFICATIONS_KEY = "academic-tracking-tutor-notifications";

const initialStudents = [
  {
    id: "ana",
    name: "Ana Martinez",
    semester: 4,
    career: "Ingenieria en Sistemas",
    active: true,
    submitted: true,
    grades: [
      { semester: 3, subject: "Programacion orientada a objetos", grade: 88 },
      { semester: 3, subject: "Estructura de datos", grade: 76 },
      { semester: 4, subject: "Bases de datos", grade: 84 },
      { semester: 4, subject: "Matematicas discretas", grade: 67 },
    ],
    messages: [],
  },
  {
    id: "bruno",
    name: "Bruno Lopez",
    semester: 2,
    career: "Ingenieria en Sistemas",
    active: true,
    submitted: false,
    grades: [],
    messages: [],
  },
  {
    id: "carla",
    name: "Carla Ruiz",
    semester: 4,
    career: "Ingenieria en Sistemas",
    active: true,
    submitted: true,
    grades: [
      { semester: 4, subject: "Bases de datos", grade: 62 },
      { semester: 4, subject: "Matematicas discretas", grade: 58 },
      { semester: 4, subject: "Ingenieria de software", grade: 79 },
    ],
    messages: [],
  },
  {
    id: "diego",
    name: "Diego Perez",
    semester: 6,
    career: "Ingenieria en Sistemas",
    active: true,
    submitted: true,
    grades: [
      { semester: 5, subject: "Redes", grade: 73 },
      { semester: 6, subject: "Sistemas operativos", grade: 65 },
      { semester: 6, subject: "Bases de datos", grade: 69 },
      { semester: 6, subject: "Gestion de proyectos", grade: 82 },
    ],
    messages: [],
  },
  {
    id: "elena",
    name: "Elena Torres",
    semester: 8,
    career: "Ingenieria en Sistemas",
    active: true,
    submitted: true,
    grades: [
      { semester: 8, subject: "Inteligencia artificial", grade: 91 },
      { semester: 8, subject: "Auditoria informatica", grade: 86 },
      { semester: 8, subject: "Gestion de proyectos", grade: 88 },
    ],
    messages: [],
  },
  {
    id: "fernando",
    name: "Fernando Silva",
    semester: 5,
    career: "Ingenieria en Sistemas",
    active: false,
    submitted: true,
    grades: [
      { semester: 5, subject: "Redes", grade: 55 },
      { semester: 5, subject: "Bases de datos", grade: 60 },
    ],
    messages: [],
  },
];

const state = {
  students: loadStudents(),
  tutorNotifications: loadTutorNotifications(),
  activeLoginRole: "student",
  currentStudentId: sessionStorage.getItem(STUDENT_ID_KEY) || "ana",
  selectedStudentId: "ana",
  tutorFilter: "all",
  theme: localStorage.getItem(THEME_KEY) || "light",
  studentLoggedIn: sessionStorage.getItem(STUDENT_SESSION_KEY) === "active",
  tutorLoggedIn: sessionStorage.getItem(TUTOR_SESSION_KEY) === "active",
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function loadStudents() {
  const stored = localStorage.getItem("academic-tracking-students");
  if (!stored) return structuredClone(initialStudents);

  try {
    return JSON.parse(stored);
  } catch {
    return structuredClone(initialStudents);
  }
}

function persistStudents() {
  localStorage.setItem("academic-tracking-students", JSON.stringify(state.students));
}

function loadTutorNotifications() {
  const stored = localStorage.getItem(TUTOR_NOTIFICATIONS_KEY);
  if (!stored) return [];

  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

function persistTutorNotifications() {
  localStorage.setItem(TUTOR_NOTIFICATIONS_KEY, JSON.stringify(state.tutorNotifications));
}

function getTutorPassword() {
  return localStorage.getItem(TUTOR_PASSWORD_KEY) || DEFAULT_TUTOR_PASSWORD;
}

function getStudent(id) {
  return state.students.find((student) => student.id === id);
}

function getCurrentStudent() {
  return getStudent(state.currentStudentId) || state.students.find((student) => student.active) || state.students[0];
}

function getInitials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function setActiveView(viewId) {
  $$(".view").forEach((view) => view.classList.toggle("active", view.id === viewId));
  $(".app-shell").classList.toggle("logged-in", viewId !== "access-view");
}

function applyTheme() {
  document.body.dataset.theme = state.theme;
  $("#theme-toggle").textContent = state.theme === "dark" ? "Modo claro" : "Modo oscuro";
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, state.theme);
  applyTheme();
  if (state.tutorLoggedIn) renderTutor();
}

function showAccess(role = state.activeLoginRole) {
  state.activeLoginRole = role;
  state.studentLoggedIn = false;
  state.tutorLoggedIn = false;
  sessionStorage.removeItem(STUDENT_SESSION_KEY);
  sessionStorage.removeItem(STUDENT_ID_KEY);
  sessionStorage.removeItem(TUTOR_SESSION_KEY);

  $$(".role-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.loginRole === role);
  });
  $("#student-login-form").classList.toggle("hidden", role !== "student");
  $("#tutor-login-form").classList.toggle("hidden", role !== "tutor");
  $("#login-kicker").textContent = role === "student" ? "Acceso alumnos" : "Acceso tutor";
  $("#student-password").value = "";
  $("#tutor-password").value = "";
  renderAccessPreview();
  setActiveView("access-view");
}

function showStudentEnvironment(studentId) {
  const student = getStudent(studentId);
  if (!student || !student.active) {
    showToast("Selecciona un alumno activo para iniciar sesion.");
    return;
  }

  state.currentStudentId = student.id;
  state.studentLoggedIn = true;
  state.tutorLoggedIn = false;
  sessionStorage.setItem(STUDENT_SESSION_KEY, "active");
  sessionStorage.setItem(STUDENT_ID_KEY, student.id);
  sessionStorage.removeItem(TUTOR_SESSION_KEY);
  setActiveView("student-view");
  renderStudent();
}

function showTutorEnvironment() {
  state.tutorLoggedIn = true;
  state.studentLoggedIn = false;
  sessionStorage.setItem(TUTOR_SESSION_KEY, "active");
  sessionStorage.removeItem(STUDENT_SESSION_KEY);
  sessionStorage.removeItem(STUDENT_ID_KEY);
  setActiveView("tutor-view");
  $("#tutor-heading").textContent = `Panel privado de ${TUTOR_NAME}`;
  renderTutor();
}

function showTutorDetailEnvironment(studentId) {
  if (!requireTutorSession("ver el detalle del alumno")) return;
  const student = getStudent(studentId);
  if (!student) {
    showToast("No se encontro el alumno seleccionado.");
    return;
  }

  state.selectedStudentId = student.id;
  setActiveView("tutor-detail-view");
  renderTutorDetailPage();
}

function requireTutorSession(actionText = "realizar esta accion") {
  if (state.tutorLoggedIn) return true;
  showToast(`Necesitas iniciar sesion como tutor para ${actionText}.`);
  showAccess("tutor");
  $("#tutor-password")?.focus();
  return false;
}

function getAverage(grades) {
  if (!grades.length) return 0;
  return grades.reduce((sum, item) => sum + Number(item.grade ?? item), 0) / grades.length;
}

function getFailed(grades) {
  return grades.filter((item) => Number(item.grade) < PASSING_GRADE);
}

function getRiskLevel(student) {
  if (!student.active) return "Baja";
  if (!student.submitted || student.grades.length === 0) return "Pendiente";

  const average = getAverage(student.grades);
  const failed = getFailed(student.grades).length;
  if (failed >= 2 || average < 72) return "Alto";
  if (failed === 1 || average < 78) return "Medio";
  return "Bajo";
}

function getBadgeClass(value) {
  if (["Alto", "Reprobada", "Sin captura"].includes(value)) return "danger";
  if (["Medio", "Pendiente"].includes(value)) return "warn";
  if (["Baja"].includes(value)) return "neutral";
  return "ok";
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function populateStudentLogin() {
  const select = $("#student-user");
  select.innerHTML = state.students
    .filter((student) => student.active)
    .map((student) => `<option value="${student.id}">${student.name}</option>`)
    .join("");
}

function renderStudent() {
  const student = getCurrentStudent();
  const average = getAverage(student.grades);
  const failed = getFailed(student.grades);

  $("#student-avatar").textContent = getInitials(student.name);
  $("#student-session-title").textContent = `Panel academico de ${student.name}`;
  $("#student-heading").textContent = student.name;
  $("#student-career").textContent = `${student.career} - ${student.semester}.o semestre`;
  $("#student-average").textContent = average ? average.toFixed(1) : "Sin datos";
  $("#student-subject-count").textContent = student.grades.length;
  $("#student-failed-count").textContent = failed.length;

  $("#student-grade-table").innerHTML = student.grades
    .map((item, index) => {
      const status = item.grade >= PASSING_GRADE ? "Aprobada" : "Reprobada";
      return `
        <tr>
          <td>${item.semester}</td>
          <td><input class="inline-input" data-index="${index}" data-field="subject" value="${escapeHtml(item.subject)}" /></td>
          <td><input class="inline-input grade-cell" data-index="${index}" data-field="grade" type="number" min="0" max="100" value="${item.grade}" /></td>
          <td><span class="badge ${getBadgeClass(status)}">${status}</span></td>
          <td>
            <button class="icon-action delete" type="button" data-delete="${index}" title="Eliminar materia">Eliminar</button>
          </td>
        </tr>
      `;
    })
    .join("");

  renderStudentNotices(student);
  renderStudentTutorMessages(student);
}

function renderStudentNotices(student) {
  const failed = getFailed(student.grades);
  const notices = [];

  if (!student.submitted || !student.grades.length) {
    notices.push({ type: "danger", text: "Notificacion automatica: aun no has subido tus calificaciones del semestre." });
  }

  if (failed.length) {
    notices.push({
      type: "warning",
      text: `Tienes ${failed.length} materia(s) reprobada(s). Revisa tus datos y espera seguimiento del tutor.`,
    });
  }

  if (!notices.length) {
    notices.push({ type: "info", text: "Tus datos estan capturados. Puedes corregir materias o calificaciones si detectas un error." });
  }

  $("#student-notices").innerHTML = notices
    .map((notice) => `<div class="notice ${notice.type}">${notice.text}</div>`)
    .join("");
}

function renderStudentTutorMessages(student) {
  const messages = (student.messages || []).slice().reverse();
  $("#student-tutor-messages").innerHTML = messages.length
    ? messages
        .map((message) => {
          const date = new Date(message.date);
          const formattedDate = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("es-MX");
          const sender = message.sender === "student" ? "Tu" : "Tutor";
          const noticeClass = message.sender === "student" ? "notice student-message" : "notice info";
          return `<div class="${noticeClass}"><strong>${sender}</strong><br>${escapeHtml(message.text)}<br><span>${formattedDate}</span></div>`;
        })
        .join("")
    : '<div class="notice info">Aun no hay mensajes en esta conversacion.</div>';
}

function renderAccessPreview() {
  const preview = $("#access-preview");
  if (!preview) return;

  if (state.activeLoginRole === "tutor") {
    preview.innerHTML = `
      <div class="preview-heading">
        <span class="badge ok">Vista tutor</span>
        <strong>Ejemplo del panel de ${TUTOR_NAME}</strong>
      </div>
      <div class="preview-summary">
        <div class="pie-chart tutor-pie" aria-label="Grafica de distribucion de tutorados"></div>
        <div class="preview-grid">
          <div class="preview-stat">
            <span>Tutorados activos</span>
            <strong>5</strong>
          </div>
          <div class="preview-stat danger">
            <span>Con riesgo</span>
            <strong>2</strong>
          </div>
          <div class="preview-stat warning">
            <span>Sin captura</span>
            <strong>1</strong>
          </div>
        </div>
      </div>
      <div class="preview-list">
        <div><strong>Carla Ruiz</strong><span>Riesgo alto - 2 reprobadas</span></div>
        <div><strong>Diego Perez</strong><span>Actualizo sus calificaciones</span></div>
      </div>
    `;
    return;
  }

  preview.innerHTML = `
    <div class="preview-heading">
      <span class="badge ok">Vista alumno</span>
      <strong>Ejemplo del registro academico</strong>
    </div>
    <div class="preview-summary">
      <div class="pie-chart student-pie" aria-label="Grafica de materias aprobadas y reprobadas"></div>
      <div class="preview-grid">
        <div class="preview-stat">
          <span>Promedio</span>
          <strong>78.8</strong>
        </div>
        <div class="preview-stat">
          <span>Materias</span>
          <strong>4</strong>
        </div>
        <div class="preview-stat warning">
          <span>Reprobadas</span>
          <strong>1</strong>
        </div>
      </div>
    </div>
    <div class="preview-list">
      <div><strong>Bases de datos</strong><span>84 - Aprobada</span></div>
      <div><strong>Matematicas discretas</strong><span>67 - Requiere seguimiento</span></div>
    </div>
  `;
}

function renderTutor() {
  if (!state.tutorLoggedIn) return;

  populateSemesterFilter();
  populateStudentLogin();
  renderTutorAuth();
  const students = getFilteredStudents();
  const activeStudents = students.filter((student) => student.active);
  const pending = activeStudents.filter((student) => !student.submitted || student.grades.length === 0);
  const risky = activeStudents.filter((student) => ["Alto", "Medio", "Pendiente"].includes(getRiskLevel(student)));
  const allGrades = students.flatMap((student) => student.grades);
  const failures = getFailed(allGrades);

  $("#active-students").textContent = activeStudents.length;
  $("#pending-students").textContent = pending.length;
  $("#risk-students").textContent = risky.length;
  $("#failure-rate").textContent = allGrades.length ? `${Math.round((failures.length / allGrades.length) * 100)}%` : "0%";
  $("#chart-scope").textContent = state.tutorFilter === "all" ? "Global" : `Semestre ${state.tutorFilter}`;

  renderTutorTable(students);
  renderStudentDetail();
  renderDifficultyList(students);
  drawSemesterChart(students);
  renderTutorNotices(pending, risky);
  renderStudentUpdateNotices();
}

function renderTutorAuth() {
  const status = $("#session-status");
  if (!status) return;

  status.textContent = state.tutorLoggedIn ? "Sesion activa" : "Sin sesion";
  status.className = `badge ${state.tutorLoggedIn ? "ok" : "danger"}`;
  $("#tutor-user").value = TUTOR_NAME;
}

function populateSemesterFilter() {
  const filter = $("#semester-filter");
  const currentValue = state.tutorFilter;
  filter.innerHTML = '<option value="all">Todos los semestres</option>';

  const semesters = [...new Set(state.students.map((student) => student.semester))].sort((a, b) => a - b);
  semesters.forEach((semester) => {
    const option = document.createElement("option");
    option.value = String(semester);
    option.textContent = `Semestre ${semester}`;
    filter.appendChild(option);
  });

  filter.value = [...filter.options].some((option) => option.value === currentValue) ? currentValue : "all";
  state.tutorFilter = filter.value;
}

function getFilteredStudents() {
  if (state.tutorFilter === "all") return state.students;
  return state.students.filter((student) => String(student.semester) === state.tutorFilter);
}

function renderTutorTable(students) {
  $("#tutor-student-table").innerHTML = students
    .map((student) => {
      const average = getAverage(student.grades);
      const failed = getFailed(student.grades).length;
      const capture = student.submitted && student.grades.length ? "Capturado" : "Sin captura";
      const risk = getRiskLevel(student);
      return `
        <tr class="${student.id === state.selectedStudentId ? "selected" : ""}" data-select-student="${student.id}">
          <td>${student.name}${student.active ? "" : " (baja)"}</td>
          <td>${student.semester}</td>
          <td>${average ? average.toFixed(1) : "Sin datos"}</td>
          <td>${failed}</td>
          <td><span class="badge ${getBadgeClass(capture)}">${capture}</span></td>
          <td><span class="badge ${getBadgeClass(risk)}">${risk}</span></td>
          <td>
            <div class="row-actions">
              <button class="icon-action" type="button" data-view-detail="${student.id}">Ver detalle</button>
              <button class="icon-action delete" type="button" data-remove-student="${student.id}">Quitar</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderStudentDetail() {
  const student = getStudent(state.selectedStudentId) || state.students[0];
  if (!student) {
    $("#student-detail").innerHTML = '<div class="detail-card"><p class="muted">No hay alumnos registrados.</p></div>';
    return;
  }
  state.selectedStudentId = student.id;
  const average = getAverage(student.grades);
  const failed = getFailed(student.grades);
  const latestSubjects = student.grades.slice(-5);

  $("#student-detail").innerHTML = `
    <div class="detail-card">
      <div class="detail-header">
        <p class="eyebrow">Detalle individual</p>
        <h3>${student.name}</h3>
        <p class="muted">${student.career} - ${student.semester}.o semestre</p>
      </div>
      <div class="detail-list">
        <div class="detail-row"><span>Estado</span><span class="badge ${student.active ? "ok" : "neutral"}">${student.active ? "Activo" : "Baja sin acceso"}</span></div>
        <div class="detail-row"><span>Promedio</span><strong>${average ? average.toFixed(1) : "Sin datos"}</strong></div>
        <div class="detail-row"><span>Materias reprobadas</span><strong>${failed.length}</strong></div>
        <div class="detail-row"><span>Riesgo academico</span><span class="badge ${getBadgeClass(getRiskLevel(student))}">${getRiskLevel(student)}</span></div>
      </div>
      <button class="secondary-action" type="button" data-open-detail="${student.id}">Abrir expediente completo</button>
      <div class="detail-list">
        <strong>Conversacion reciente</strong>
        ${
          (student.messages || []).length
            ? student.messages
                .slice(-3)
                .map((message) => {
                  const sender = message.sender === "student" ? "Alumno" : "Tutor";
                  return `<div class="detail-row"><span>${sender}</span><span>${escapeHtml(message.text)}</span></div>`;
                })
                .join("")
            : '<p class="muted">No hay mensajes en esta conversacion.</p>'
        }
      </div>
      <div class="detail-list">
        <strong>Materias recientes</strong>
        ${
          latestSubjects.length
            ? latestSubjects.map((item) => `<div class="detail-row"><span>${item.subject}</span><span>${item.grade}</span></div>`).join("")
            : '<p class="muted">No hay calificaciones registradas.</p>'
        }
      </div>
    </div>
  `;
}

function renderDifficultyList(students) {
  const subjectMap = new Map();
  students.forEach((student) => {
    student.grades.forEach((item) => {
      const key = item.subject.trim();
      if (!subjectMap.has(key)) subjectMap.set(key, { subject: key, total: 0, failed: 0 });
      const row = subjectMap.get(key);
      row.total += 1;
      if (item.grade < PASSING_GRADE) row.failed += 1;
    });
  });

  const rows = [...subjectMap.values()]
    .filter((item) => item.failed > 0)
    .sort((a, b) => b.failed / b.total - a.failed / a.total || b.failed - a.failed)
    .slice(0, 5);

  $("#difficulty-list").innerHTML = rows.length
    ? rows
        .map((item) => {
          const percent = Math.round((item.failed / item.total) * 100);
          return `
            <div class="difficulty-row">
              <div class="difficulty-meta">
                <strong>${item.subject}</strong>
                <span>${percent}%</span>
              </div>
              <div class="bar-track"><div class="bar-fill" style="width: ${percent}%"></div></div>
            </div>
          `;
        })
        .join("")
    : '<p class="muted">Sin materias reprobadas en el filtro actual.</p>';
}

function drawSemesterChart(students) {
  const canvas = $("#semester-chart");
  const ctx = canvas.getContext("2d");
  const theme = getComputedStyle(document.body);
  const surface = theme.getPropertyValue("--surface").trim() || "#ffffff";
  const line = theme.getPropertyValue("--line").trim() || "#d7dee2";
  const ink = theme.getPropertyValue("--ink").trim() || "#1d2429";
  const muted = theme.getPropertyValue("--muted").trim() || "#667078";
  const blue = theme.getPropertyValue("--blue").trim() || "#2563eb";
  const amber = theme.getPropertyValue("--amber").trim() || "#b46a00";
  const red = theme.getPropertyValue("--red").trim() || "#b83a4b";
  const width = canvas.width;
  const height = canvas.height;
  const padding = 42;
  const groups = new Map();

  students.forEach((student) => {
    student.grades.forEach((item) => {
      if (!groups.has(item.semester)) groups.set(item.semester, []);
      groups.get(item.semester).push(item.grade);
    });
  });

  const rows = [...groups.entries()]
    .map(([semester, grades]) => ({
      semester,
      average: getAverage(grades),
    }))
    .sort((a, b) => a.semester - b.semester);

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = surface;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  for (let grade = 60; grade <= 100; grade += 10) {
    const y = height - padding - ((grade - 50) / 50) * (height - padding * 2);
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
    ctx.fillStyle = muted;
    ctx.font = "13px Segoe UI";
    ctx.fillText(String(grade), 8, y + 4);
  }

  if (!rows.length) {
    ctx.fillStyle = muted;
    ctx.font = "18px Segoe UI";
    ctx.fillText("Sin datos para graficar", padding, height / 2);
    return;
  }

  const slot = (width - padding * 2) / rows.length;
  const barWidth = Math.min(64, slot * 0.48);
  rows.forEach((row, index) => {
    const x = padding + slot * index + slot / 2 - barWidth / 2;
    const barHeight = ((row.average - 50) / 50) * (height - padding * 2);
    const y = height - padding - barHeight;
    ctx.fillStyle = row.average < PASSING_GRADE ? red : row.average < 78 ? amber : blue;
    ctx.fillRect(x, y, barWidth, barHeight);
    ctx.fillStyle = ink;
    ctx.font = "bold 14px Segoe UI";
    ctx.fillText(row.average.toFixed(1), x + 4, y - 8);
    ctx.fillStyle = muted;
    ctx.font = "13px Segoe UI";
    ctx.fillText(`S${row.semester}`, x + barWidth / 2 - 9, height - 16);
  });
}

function renderTutorNotices(pending, risky) {
  const notices = [];
  if (pending.length) {
    notices.push({
      type: "danger",
      text: `Notificacion automatica: ${pending.length} alumno(s) no han subido calificaciones.`,
    });
  }
  if (risky.length) {
    notices.push({
      type: "warning",
      text: `${risky.length} tutorado(s) requieren seguimiento academico por bajo rendimiento o captura pendiente.`,
    });
  }
  if (!notices.length) {
    notices.push({ type: "info", text: "No hay alertas criticas en el filtro actual." });
  }

  $("#tutor-notices").innerHTML = notices
    .map((notice) => `<div class="notice ${notice.type}">${notice.text}</div>`)
    .join("");
}

function renderStudentUpdateNotices() {
  const container = $("#student-update-notices");
  if (!container) return;

  const notices = state.tutorNotifications.slice(0, 6);
  container.innerHTML = notices.length
    ? notices
        .map((notice) => {
          const date = new Date(notice.date);
          const formattedDate = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("es-MX");
          return `<div class="notice info"><strong>${escapeHtml(notice.studentName)}</strong> actualizo sus calificaciones.<br><span>${formattedDate}</span></div>`;
        })
        .join("")
    : '<div class="notice info">Aun no hay avisos enviados por alumnos.</div>';
}

function notifyTutorAboutStudentUpdate() {
  const student = getCurrentStudent();
  state.tutorNotifications.unshift({
    id: `notice-${Date.now()}`,
    studentId: student.id,
    studentName: student.name,
    date: new Date().toISOString(),
  });
  state.tutorNotifications = state.tutorNotifications.slice(0, 20);
  persistTutorNotifications();
  showToast("Aviso enviado al tutor.");
}

function createStudentId(name) {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "alumno";
  let id = base;
  let index = 2;

  while (getStudent(id)) {
    id = `${base}-${index}`;
    index += 1;
  }

  return id;
}

function addStudent() {
  const name = $("#new-student-name").value.trim();
  const career = $("#new-student-career").value.trim();
  const semester = Number($("#new-student-semester").value);

  if (!name || !career || Number.isNaN(semester)) {
    showToast("Completa los datos del alumno.");
    return;
  }

  const student = {
    id: createStudentId(name),
    name,
    semester,
    career,
    active: true,
    submitted: false,
    grades: [],
    messages: [],
  };

  state.students.push(student);
  state.selectedStudentId = student.id;
  persistStudents();
  populateStudentLogin();
  $("#add-student-form").reset();
  $("#new-student-career").value = "Ingenieria en Sistemas";
  renderTutor();
  showToast(`${student.name} fue agregado a tutorados.`);
}

function removeStudent(studentId) {
  const student = getStudent(studentId);
  if (!student) return;

  state.students = state.students.filter((item) => item.id !== studentId);
  state.tutorNotifications = state.tutorNotifications.filter((notice) => notice.studentId !== studentId);
  if (state.currentStudentId === studentId) {
    sessionStorage.removeItem(STUDENT_SESSION_KEY);
    sessionStorage.removeItem(STUDENT_ID_KEY);
    state.studentLoggedIn = false;
    state.currentStudentId = state.students[0]?.id || "";
  }
  state.selectedStudentId = state.students[0]?.id || "";
  persistStudents();
  persistTutorNotifications();
  populateStudentLogin();
  renderTutor();
  showToast(`${student.name} fue quitado de tutorados.`);
}

function renderTutorDetailPage() {
  const student = getStudent(state.selectedStudentId);
  if (!student) {
    $("#tutor-detail-page").innerHTML = '<div class="workspace-panel"><p class="muted">No se encontro el alumno.</p></div>';
    return;
  }

  const average = getAverage(student.grades);
  const failed = getFailed(student.grades);
  const messages = student.messages || [];
  $("#tutor-detail-heading").textContent = `Expediente de ${student.name}`;
  $("#tutor-detail-page").innerHTML = `
    <section class="detail-page-grid">
      <aside class="profile-panel">
        <div class="avatar">${getInitials(student.name)}</div>
        <p class="eyebrow">Alumno tutorado</p>
        <h2>${student.name}</h2>
        <p class="muted">${student.career} - ${student.semester}.o semestre</p>
        <div class="status-grid">
          <div><span>Promedio</span><strong>${average ? average.toFixed(1) : "Sin datos"}</strong></div>
          <div><span>Reprobadas</span><strong>${failed.length}</strong></div>
          <div><span>Riesgo</span><strong>${getRiskLevel(student)}</strong></div>
        </div>
      </aside>
      <section class="workspace-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Historial academico</p>
            <h2>Calificaciones registradas</h2>
          </div>
          <span class="badge ${getBadgeClass(getRiskLevel(student))}">${getRiskLevel(student)}</span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Semestre</th>
                <th>Materia</th>
                <th>Calificacion</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${
                student.grades.length
                  ? student.grades
                      .map((item) => {
                        const status = item.grade >= PASSING_GRADE ? "Aprobada" : "Reprobada";
                        return `<tr><td>${item.semester}</td><td>${escapeHtml(item.subject)}</td><td>${item.grade}</td><td><span class="badge ${getBadgeClass(status)}">${status}</span></td></tr>`;
                      })
                      .join("")
                  : '<tr><td colspan="4">No hay calificaciones registradas.</td></tr>'
              }
            </tbody>
          </table>
        </div>
        <div class="detail-list full-detail-notes">
          <strong>Conversacion con el alumno</strong>
          ${
            messages.length
              ? messages
                  .map((message) => {
                    const date = new Date(message.date);
                    const formattedDate = Number.isNaN(date.getTime()) ? "" : date.toLocaleString("es-MX");
                    const sender = message.sender === "student" ? "Alumno" : "Tutor";
                    const noticeClass = message.sender === "student" ? "notice student-message" : "notice info";
                    return `<div class="${noticeClass}"><strong>${sender}</strong><br>${escapeHtml(message.text)}<br><span>${formattedDate}</span></div>`;
                  })
                  .join("")
              : '<p class="muted">Aun no hay mensajes en esta conversacion.</p>'
          }
        </div>
      </section>
    </section>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function bindEvents() {
  $("#theme-toggle").addEventListener("click", toggleTheme);

  $$(".role-tab").forEach((button) => {
    button.addEventListener("click", () => showAccess(button.dataset.loginRole));
  });

  $("#student-login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const studentId = $("#student-user").value;
    const password = $("#student-password").value;

    if (password !== DEFAULT_STUDENT_PASSWORD) {
      showToast("Contrasena incorrecta. La contrasena inicial es alumno123.");
      return;
    }

    showStudentEnvironment(studentId);
    showToast("Sesion de alumno iniciada.");
  });

  $("#tutor-login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const password = $("#tutor-password").value;

    if (password !== getTutorPassword()) {
      showToast("Contrasena incorrecta. Usa la opcion de restablecer si la olvidaste.");
      return;
    }

    showTutorEnvironment();
    showToast("Sesion de tutor iniciada.");
  });

  $("#reset-tutor-password").addEventListener("click", () => {
    localStorage.setItem(TUTOR_PASSWORD_KEY, DEFAULT_TUTOR_PASSWORD);
    $("#tutor-password").value = "";
    showToast("Contrasena del tutor restablecida a la de fabrica.");
  });

  $("#logout-student").addEventListener("click", () => {
    showAccess("student");
    showToast("Sesion de alumno cerrada.");
  });

  $("#logout-tutor").addEventListener("click", () => {
    showAccess("tutor");
    showToast("Sesion de tutor cerrada.");
  });

  $("#logout-tutor-detail").addEventListener("click", () => {
    showAccess("tutor");
    showToast("Sesion de tutor cerrada.");
  });

  $("#back-to-tutor").addEventListener("click", () => {
    if (!requireTutorSession("volver al panel")) return;
    setActiveView("tutor-view");
    renderTutor();
  });

  $("#grade-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const student = getCurrentStudent();
    const subject = $("#subject-input").value.trim();
    const grade = Number($("#grade-input").value);
    const semester = Number($("#semester-input").value);

    if (!subject || Number.isNaN(grade) || grade < 0 || grade > 100) {
      showToast("Revisa la materia y una calificacion entre 0 y 100.");
      return;
    }

    student.grades.push({ semester, subject, grade });
    student.submitted = true;
    persistStudents();
    event.target.reset();
    $("#semester-input").value = String(student.semester);
    $("#grade-input").value = "80";
    renderStudent();
    showToast("Materia agregada al registro academico.");
  });

  $("#student-grade-table").addEventListener("input", (event) => {
    if (!event.target.matches(".inline-input")) return;
    const student = getCurrentStudent();
    const index = Number(event.target.dataset.index);
    const field = event.target.dataset.field;
    student.grades[index][field] = field === "grade" ? Number(event.target.value) : event.target.value;
    student.submitted = student.grades.length > 0;
    renderStudentSummaryOnly();
  });

  $("#student-grade-table").addEventListener("click", (event) => {
    const deleteIndex = event.target.dataset.delete;
    if (deleteIndex === undefined) return;
    const student = getCurrentStudent();
    student.grades.splice(Number(deleteIndex), 1);
    student.submitted = student.grades.length > 0;
    persistStudents();
    renderStudent();
    showToast("Materia eliminada del registro.");
  });

  $("#save-student-data").addEventListener("click", () => {
    persistStudents();
    renderStudent();
    showToast("Cambios guardados. El tutor ya puede consultarlos.");
  });

  $("#notify-tutor").addEventListener("click", notifyTutorAboutStudentUpdate);

  $("#student-reply-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const student = getCurrentStudent();
    const message = $("#student-reply-input").value.trim();

    if (!message) {
      showToast("Escribe un mensaje antes de enviarlo.");
      return;
    }

    student.messages.push({ sender: "student", text: message, date: new Date().toISOString() });
    $("#student-reply-input").value = "";
    persistStudents();
    renderStudent();
    showToast("Mensaje enviado al tutor.");
  });

  $("#add-student-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!requireTutorSession("agregar alumnos")) return;
    addStudent();
  });

  $("#semester-filter").addEventListener("change", (event) => {
    state.tutorFilter = event.target.value;
    renderTutor();
  });

  $("#tutor-student-table").addEventListener("click", (event) => {
    const detailButton = event.target.closest("[data-view-detail]");
    if (detailButton) {
      showTutorDetailEnvironment(detailButton.dataset.viewDetail);
      return;
    }

    const removeButton = event.target.closest("[data-remove-student]");
    if (removeButton) {
      removeStudent(removeButton.dataset.removeStudent);
      return;
    }

    const row = event.target.closest("[data-select-student]");
    if (!row) return;
    state.selectedStudentId = row.dataset.selectStudent;
    renderTutor();
  });

  $("#student-detail").addEventListener("click", (event) => {
    const detailButton = event.target.closest("[data-open-detail]");
    if (!detailButton) return;
    showTutorDetailEnvironment(detailButton.dataset.openDetail);
  });

  $("#message-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!requireTutorSession("enviar mensajes a los alumnos")) return;

    const message = $("#message-input").value.trim();
    const student = getStudent(state.selectedStudentId);

    if (!message) {
      showToast("Escribe un mensaje antes de enviarlo.");
      return;
    }

    student.messages.push({ sender: "tutor", text: message, date: new Date().toISOString() });
    $("#message-input").value = "";
    persistStudents();
    renderTutor();
    showToast(`Mensaje enviado a ${student.name}.`);
  });

  $("#generate-report").addEventListener("click", generateReport);

  $("#password-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!requireTutorSession("cambiar la contrasena")) return;

    const newPassword = $("#new-password").value.trim();
    const confirmPassword = $("#confirm-password").value.trim();

    if (newPassword.length < 6) {
      showToast("La nueva contrasena debe tener al menos 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Las contrasenas no coinciden.");
      return;
    }

    localStorage.setItem(TUTOR_PASSWORD_KEY, newPassword);
    $("#new-password").value = "";
    $("#confirm-password").value = "";
    showToast("Contrasena del tutor actualizada.");
  });
}

function renderStudentSummaryOnly() {
  const student = getCurrentStudent();
  const average = getAverage(student.grades);
  $("#student-average").textContent = average ? average.toFixed(1) : "Sin datos";
  $("#student-subject-count").textContent = student.grades.length;
  $("#student-failed-count").textContent = getFailed(student.grades).length;
  renderStudentNotices(student);
}

function generateReport() {
  if (!requireTutorSession("generar reportes")) return;

  const students = getFilteredStudents();
  const lines = [
    "Reporte academico tutorial",
    `Filtro: ${state.tutorFilter === "all" ? "Todos los semestres" : `Semestre ${state.tutorFilter}`}`,
    "",
    "Alumno,Semestre,Promedio,Reprobadas,Captura,Riesgo",
    ...students.map((student) => {
      const average = getAverage(student.grades);
      const failed = getFailed(student.grades).length;
      const capture = student.submitted && student.grades.length ? "Capturado" : "Sin captura";
      return `${student.name},${student.semester},${average ? average.toFixed(1) : "Sin datos"},${failed},${capture},${getRiskLevel(student)}`;
    }),
  ];

  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "reporte-academico.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Reporte general generado en CSV.");
}

function init() {
  applyTheme();
  populateStudentLogin();
  bindEvents();

  if (state.tutorLoggedIn) {
    showTutorEnvironment();
    return;
  }

  if (state.studentLoggedIn && getStudent(state.currentStudentId)?.active) {
    showStudentEnvironment(state.currentStudentId);
    return;
  }

  showAccess("student");
}

init();
