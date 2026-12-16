const API = "/api";

let token = localStorage.getItem("token");
let user = JSON.parse(localStorage.getItem("user") || "null");
let tasks = [];
let isRegister = false;

const authSection = document.getElementById("authSection");
const appSection = document.getElementById("appSection");

function toggleAuth() {
    isRegister = !isRegister;

    document.getElementById("authTitle").textContent =
        isRegister ? "Create Account" : "Login to TaskFlow";

    document.getElementById("name").hidden = !isRegister;

    document.getElementById("authButton").textContent =
        isRegister ? "Register" : "Login";

    document.querySelector(".switch").innerHTML = isRegister
        ? 'Already registered? <a href="#" onclick="toggleAuth()">Login</a>'
        : 'New here? <a href="#" onclick="toggleAuth()">Create an account</a>';
}

async function request(url, options = {}) {
    const response = await fetch(API + url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

async function authenticate() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    const message = document.getElementById("authMessage");

    try {
        const endpoint = isRegister ? "/auth/register" : "/auth/login";

        const data = await request(endpoint, {
            method: "POST",
            body: JSON.stringify({ name, email, password })
        });

        if (isRegister) {
            message.textContent = "Account created! Please login.";
            message.style.color = "#4ade80";
            toggleAuth();
            return;
        }

        token = data.token;
        user = data.user;

        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));

        await startApp();

    } catch (error) {
        message.textContent = error.message;
    }
}

async function startApp() {
    if (!token || !user) {
        authSection.hidden = false;
        appSection.hidden = true;
        return;
    }

    authSection.hidden = true;
    appSection.hidden = false;

    document.getElementById("welcome").textContent =
        `Welcome, ${user.name}!`;

    document.getElementById("avatar").textContent =
        user.name.charAt(0).toUpperCase();

    try {
        await loadTasks();
    } catch (error) {
        logout();
        alert("Session expired. Please login again.");
    }
}

async function loadTasks() {
    tasks = await request("/tasks");
    renderTasks();
}

async function addTask() {
    const title = document.getElementById("taskTitle").value.trim();
    const description = document.getElementById("taskDescription").value;
    const priority = document.getElementById("priority").value;

    if (!title) {
        alert("Please enter a task title");
        return;
    }

    try {
        await request("/tasks", {
            method: "POST",
            body: JSON.stringify({ title, description, priority })
        });

        document.getElementById("taskTitle").value = "";
        document.getElementById("taskDescription").value = "";

        await loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

function renderTasks() {
    const filter = document.getElementById("filter").value;

    const filtered = tasks.filter(task =>
        filter === "All" || task.status === filter
    );

    document.getElementById("totalCount").textContent = tasks.length;

    document.getElementById("pendingCount").textContent =
        tasks.filter(t => t.status === "Pending").length;

    document.getElementById("completedCount").textContent =
        tasks.filter(t => t.status === "Completed").length;

    document.getElementById("taskList").innerHTML =
        filtered.length ? filtered.map(task => `
            <div class="task">
                <div>
                    <h3>${escapeHTML(task.title)}</h3>
                    <p>${escapeHTML(task.description || "No description")}</p>
                    <p class="priority">
                        ${escapeHTML(task.priority)} Priority · ${task.status}
                    </p>
                </div>

                <div class="task-actions">
                    <button onclick="toggleStatus('${task._id}', '${task.status}')">
                        ${task.status === "Pending" ? "Complete" : "Undo"}
                    </button>

                    <button onclick="editTask('${task._id}')">Edit</button>

                    <button class="delete"
                        onclick="deleteTask('${task._id}')">Delete</button>
                </div>
            </div>
        `).join("") : "<p>No tasks found. Add your first task!</p>";
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

async function toggleStatus(id, status) {
    try {
        await request(`/tasks/${id}`, {
            method: "PUT",
            body: JSON.stringify({
                status: status === "Pending" ? "Completed" : "Pending"
            })
        });

        await loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

async function editTask(id) {
    const task = tasks.find(t => t._id === id);
    const title = prompt("Update task title:", task.title);

    if (title === null || !title.trim()) return;

    try {
        await request(`/tasks/${id}`, {
            method: "PUT",
            body: JSON.stringify({ title: title.trim() })
        });

        await loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

async function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
        await request(`/tasks/${id}`, {
            method: "DELETE"
        });

        await loadTasks();
    } catch (error) {
        alert(error.message);
    }
}

function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    token = null;
    user = null;
    tasks = [];

    startApp();
}

function showSection(section) {
    document.querySelectorAll(".sidebar nav button")
        .forEach(button => button.classList.remove("active"));

    event.currentTarget.classList.add("active");

    if (section === "dashboard") {
        document.getElementById("taskHeading")?.scrollIntoView();
    } else {
        document.querySelector(".task-heading")?.scrollIntoView({
            behavior: "smooth"
        });
    }
}

startApp();