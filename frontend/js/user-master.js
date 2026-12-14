const API_BASE_URL = "http://127.0.0.1:8000";

let editingUserId = null;
let deleteUserId = null;
let allUsers = [];

document.addEventListener("DOMContentLoaded", () => {
  initializePage();
});

function initializePage() {
  registerEvents();
  initializeUserType();
  loadDepartments();
  loadCompanies();
  loadUsers();
}

function initializeUserType() {
  const adUser = document.getElementById("adUser");
  const nonAdUser = document.getElementById("nonAdUser");

  if (adUser && nonAdUser) {
    adUser.addEventListener("change", toggleEmployeeId);
    nonAdUser.addEventListener("change", toggleEmployeeId);
  }
  toggleEmployeeId();
}

function toggleEmployeeId() {
  const employeeContainer = document.getElementById("employeeIdContainer");
  const employeeInput = document.getElementById("employeeId");
  const adUser = document.getElementById("adUser");

  if (!employeeContainer || !employeeInput || !adUser) return;

  if (adUser.checked) {
    employeeContainer.style.display = "block";
    employeeInput.required = true;
  } else {
    employeeContainer.style.display = "none";
    employeeInput.required = false;
    employeeInput.value = "";
  }
}

function registerEvents() {
  const form = document.getElementById("userForm");
  if (form) {
    form.addEventListener("submit", saveUser);
  }
  const resetBtn = document.getElementById("resetBtn");
  if (resetBtn) {
    resetBtn.addEventListener("click", resetForm);
  }
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", confirmDeleteUser);
  }
  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", handleSearch);
  }
  const togglePassword = document.getElementById("togglePassword");
  if (togglePassword) {
    togglePassword.addEventListener("click", handleTogglePassword);
  }
}

function handleTogglePassword() {
  const passwordInput = document.getElementById("password");
  const togglePassword = document.getElementById("togglePassword");
  if (!passwordInput || !togglePassword) return;

  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.innerHTML = isHidden
    ? '<i class="fa-solid fa-eye-slash"></i>'
    : '<i class="fa-solid fa-eye"></i>';
}

function getFormData() {
  const adUser = document.getElementById("adUser");
  return {
    employee_id: document.getElementById("employeeId").value.trim(),
    user_type: adUser && adUser.checked ? "AD" : "NON_AD",
    username: document.getElementById("username").value.trim(),
    mobile: document.getElementById("mobile").value.trim(),
    email: document.getElementById("email").value.trim(),
    role: document.getElementById("role").value,
    department: document.getElementById("department").value,
    company: document.getElementById("company").value,
    password: document.getElementById("password").value,
  };
}

async function saveUser(event) {
  event.preventDefault();

  if (!validateForm()) return;

  const userData = getFormData();
  const submitBtn = document.getElementById("saveUserBtn");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>${editingUserId ? "Updating..." : "Saving..."}`;
  }

  try {
    const url = editingUserId ? `${API_BASE_URL}/users/${editingUserId}` : `${API_BASE_URL}/users`;
    const method = editingUserId ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (response.ok) {
      showToast(editingUserId ? "User updated successfully!" : "User created successfully!");
      resetForm();
      loadUsers();
    } else {
      showToast(data.detail || "Something went wrong", "danger");
    }
  } catch (error) {
    console.error(error);
    showToast("Server error", "danger");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i class="fa-solid fa-floppy-disk me-1"></i>${editingUserId ? "Update User" : "Save User"}`;
    }
  }
}

function resetForm() {
  const form = document.getElementById("userForm");
  if (form) form.reset();
  editingUserId = null;
  const submitBtn = document.getElementById("saveUserBtn");
  if (submitBtn) {
    submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk me-1"></i>Save User';
  }
  toggleEmployeeId();
}

async function loadUsers() {
  const table = document.getElementById("userTableBody");
  if (!table) return;

  table.innerHTML = `
    <tr>
      <td colspan="7" class="text-center text-muted">Loading users...</td>
    </tr>
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/users`);
    const users = await response.json();

    if (!response.ok) throw new Error("Failed to load users");

    allUsers = Array.isArray(users) ? users : [];
    renderUsers(allUsers);
  } catch (error) {
    console.error(error);
    table.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-danger">Failed to load users</td>
      </tr>
    `;
  }
}

function renderUsers(usersList) {
  const table = document.getElementById("userTableBody");
  if (!table) return;

  if (usersList.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted">No user found</td>
      </tr>
    `;
    return;
  }

  table.innerHTML = "";

  usersList.forEach((user, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${user.employee_id || "-"}</td>
      <td>${user.username || ""}</td>
      <td>${user.email || ""}</td>
      <td>${user.role || ""}</td>
      <td><span class="badge bg-success">Active</span></td>
      <td class="text-center">
        <button class="btn btn-warning btn-sm edit-btn me-1"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-danger btn-sm delete-btn"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;

    row.querySelector(".edit-btn").addEventListener("click", () => editUser(user));
    row.querySelector(".delete-btn").addEventListener("click", () => deleteUser(user.id));

    table.appendChild(row);
  });
}

function handleSearch() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  if (!query) {
    renderUsers(allUsers);
    return;
  }

  const filtered = allUsers.filter((user) => {
    return (
      (user.employee_id || "").toLowerCase().includes(query) ||
      (user.username || "").toLowerCase().includes(query) ||
      (user.email || "").toLowerCase().includes(query) ||
      (user.role || "").toLowerCase().includes(query) ||
      (user.department || "").toLowerCase().includes(query) ||
      (user.company || "").toLowerCase().includes(query)
    );
  });
  renderUsers(filtered);
}

function editUser(user) {
  editingUserId = user.id;

  const userTypeRadio = document.querySelector(`input[name="userType"][value="${user.user_type}"]`);
  if (userTypeRadio) userTypeRadio.checked = true;
  toggleEmployeeId();

  document.getElementById("employeeId").value = user.employee_id || "";
  document.getElementById("username").value = user.username || "";
  document.getElementById("mobile").value = user.mobile || "";
  document.getElementById("email").value = user.email || "";
  document.getElementById("role").value = user.role || "";
  document.getElementById("department").value = user.department || "";
  document.getElementById("company").value = user.company || "";
  document.getElementById("password").value = ""; // Don't prefill password for security

  const submitBtn = document.getElementById("saveUserBtn");
  if (submitBtn) submitBtn.innerHTML = '<i class="fa-solid fa-floppy-disk me-1"></i>Update User';

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteUser(id) {
  deleteUserId = id;
  const modalEl = document.getElementById("deleteModal");
  if (modalEl) {
    let modal = bootstrap.Modal.getInstance(modalEl);
    if (!modal) modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

async function confirmDeleteUser() {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${deleteUserId}`, {
      method: "DELETE",
    });

    const data = await response.json();

    if (response.ok) {
      showToast(data.message || "User deleted successfully.");
      const modalEl = document.getElementById("deleteModal");
      if (modalEl) {
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
      }
      loadUsers();
    } else {
      showToast(data.detail || "Delete failed.", "danger");
    }
  } catch (error) {
    console.error(error);
    showToast("Server Error", "danger");
  }
}

function showToast(message, type = "success") {
  const toastEl = document.getElementById("liveToast");
  if (!toastEl) return;
  const toastBody = toastEl.querySelector(".toast-body");
  if (toastBody) toastBody.textContent = message;
  toastEl.classList.remove("text-bg-success", "text-bg-danger");
  toastEl.classList.add(type === "success" ? "text-bg-success" : "text-bg-danger");
  new bootstrap.Toast(toastEl).show();
}

function validateForm() {
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const role = document.getElementById("role").value;
  const password = document.getElementById("password").value;
  const adUser = document.getElementById("adUser");
  const isAD = adUser ? adUser.checked : false;
  const employeeId = document.getElementById("employeeId").value.trim();

  if (isAD && employeeId === "") {
    showToast("AD ID is required.", "danger");
    return false;
  }
  if (username === "") {
    showToast("Username is required", "danger");
    return false;
  }
  if (email === "") {
    showToast("Email is required", "danger");
    return false;
  }
  if (!validateEmail(email)) {
    showToast("Invalid email address", "danger");
    return false;
  }
  if (role === "") {
    showToast("Please select a role", "danger");
    return false;
  }
  if (document.getElementById("department").value === "") {
    showToast("Please select a department", "danger");
    return false;
  }
  if (document.getElementById("company").value === "") {
    showToast("Please select a company", "danger");
    return false;
  }
  // Only enforce password length on create; skip on edit if left blank
  if (!editingUserId && password.length < 8) {
    showToast("Password must contain at least 8 characters", "danger");
    return false;
  }
  return true;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function loadDepartments() {
  try {
    const response = await fetch(`${API_BASE_URL}/departments`);
    const departments = await response.json();
    const select = document.getElementById("department");
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">Select Department</option>';
    departments.forEach((dept) => {
      select.innerHTML += `<option value="${dept.department_name}">${dept.department_name}</option>`;
    });
    if (currentValue) select.value = currentValue;
  } catch (error) {
    console.error("Error loading departments:", error);
  }
}

async function loadCompanies() {
  try {
    const response = await fetch(`${API_BASE_URL}/plants`);
    const plants = await response.json();
    const select = document.getElementById("company");
    if (!select) return;
    const currentValue = select.value;
    select.innerHTML = '<option value="">Select Company</option>';

    const defaultCompanies = ["Hindustan Zinc", "e-CLTI"];
    defaultCompanies.forEach((comp) => {
      select.innerHTML += `<option value="${comp}">${comp}</option>`;
    });

    plants.forEach((plant) => {
      if (!defaultCompanies.includes(plant.plant_name)) {
        select.innerHTML += `<option value="${plant.plant_name}">${plant.plant_name}</option>`;
      }
    });

    if (currentValue) select.value = currentValue;
  } catch (error) {
    console.error("Error loading companies:", error);
  }
}
