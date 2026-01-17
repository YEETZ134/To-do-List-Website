let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const taskInput = document.getElementById("taskInput");
const noteInput = document.getElementById("noteInput");
const deadlineInput = document.getElementById("deadlineInput");
const taskList = document.getElementById("taskList");
const addBtn = document.getElementById("addBtn");

// -------------------- EVENTS --------------------
addBtn.onclick = addTask;
taskInput.addEventListener("keypress", e => e.key === "Enter" && addTask());
noteInput.addEventListener("keypress", e => e.key === "Enter" && addTask());
deadlineInput.addEventListener("keypress", e => e.key === "Enter" && addTask());

// -------------------- STORAGE --------------------
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// -------------------- RENDER --------------------
function renderTasks() {
  const items = [...taskList.children];
  const first = new Map();

  items.forEach(el => {
    first.set(el.dataset.id, el.getBoundingClientRect());
  });

  // Rebuild list
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    li.dataset.id = task.text + index;
    if (task.done) li.classList.add("done");

    const top = document.createElement("div");
    top.className = "task-top";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.onclick = () => toggleTask(index);

    const span = document.createElement("span");
    span.textContent = task.text;
    span.onclick = () => editNotes(index);

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.className = "edit-btn";
    editBtn.onclick = () => editTask(index);

    const delBtn = document.createElement("button");
    delBtn.textContent = "X";
    delBtn.className = "delete-btn";
    delBtn.onclick = () => deleteTask(index);

    const date = document.createElement("input");
    date.type = "date";
    date.value = task.deadline || "";
    date.onchange = () => editDeadline(index, date.value);

    top.append(checkbox, span, editBtn, delBtn, date);
    li.appendChild(top);

    if (task.notes) {
      const t = document.createElement("div");
      t.className = "notes-title";
      t.textContent = "📝 Note:";
      const s = document.createElement("small");
      s.textContent = task.notes;
      li.append(t, s);
    }

    taskList.appendChild(li);
  });

  const last = new Map();
  [...taskList.children].forEach(el => {
    last.set(el.dataset.id, el.getBoundingClientRect());
  });

  // FLIP animation
  [...taskList.children].forEach(el => {
    const firstBox = first.get(el.dataset.id);
    const lastBox = last.get(el.dataset.id);
    if (!firstBox || !lastBox) return;

    const dx = firstBox.left - lastBox.left;
    const dy = firstBox.top - lastBox.top;

    if (dx || dy) {
      el.style.transform = `translate(${dx}px, ${dy}px)`;
      el.style.transition = "none";

      requestAnimationFrame(() => {
        el.style.transform = "";
        el.style.transition = "transform 0.4s cubic-bezier(.25,.8,.25,1)";
      });
    }
  });
}

// -------------------- TASK ACTIONS --------------------
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({
    text,
    notes: noteInput.value.trim(),
    deadline: deadlineInput.value,
    done: false
  });

  taskInput.value = "";
  noteInput.value = "";
  deadlineInput.value = "";

  saveTasks();
  renderTasks();
}

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;

  if (tasks[index].done) fireworks();

  // move immediately, animation controls the smoothness
  tasks.sort((a, b) => a.done - b.done);
  saveTasks();
  renderTasks();
}



function editTask(index) {
  const newText = prompt("Edit task:", tasks[index].text);
  if (newText) {
    tasks[index].text = newText;
    saveTasks();
    renderTasks();
  }
}

function editNotes(index) {
  const newNotes = prompt("Edit note:", tasks[index].notes || "");
  if (newNotes !== null) {
    tasks[index].notes = newNotes;
    saveTasks();
    renderTasks();
  }
}

function editDeadline(index, date) {
  tasks[index].deadline = date;
  saveTasks();
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
}

// -------------------- FIREWORKS --------------------
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");
let fireworkRunning = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function fireworks() {
  if (fireworkRunning) return;
  fireworkRunning = true;

  const particles = [];
  const colors = ["#ff4d4d", "#ffd700", "#00eaff", "#7CFF00", "#ff7aff"];

  for (let i = 0; i < 70; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 3,
      vx: (Math.random() - 0.5) * 10,
      vy: (Math.random() - 0.5) * 10,
      alpha: 1,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.025;

      ctx.globalAlpha = Math.max(p.alpha, 0);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 1;

    if (particles.some(p => p.alpha > 0)) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      fireworkRunning = false;
    }
  }

  animate();
}

// -------------------- INIT --------------------
renderTasks();
