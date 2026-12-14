const API_BASE_URL = "http://127.0.0.1:8000";

let assignmentData = [];
let selectedDetailId = null;
let operators = [];

function deriveExceptionStatus(item) {
  if (item.closed) {
    return "Closed";
  }
  if (item.posted_to_sap) {
    return "Posted To SAP";
  }
  if (item.assigned_to) {
    return "Assigned";
  }
  return "Pending";
}

document.addEventListener("DOMContentLoaded", () => {
  initializePage();
});

function initializePage() {
  registerEvents();
  loadPlants();
  loadDepartments();
  loadEquipments();
  loadSubEquipments();
  loadOperators();
  loadExceptionAssignments();
}

function registerEvents() {
  document.getElementById("dateFrom").addEventListener("change", searchAssignments);
  document.getElementById("dateTo").addEventListener("change", searchAssignments);
  document.getElementById("shift").addEventListener("change", searchAssignments);
  document.getElementById("plant").addEventListener("change", searchAssignments);
  document.getElementById("department").addEventListener("change", searchAssignments);
  document.getElementById("equipment").addEventListener("change", searchAssignments);
  document.getElementById("subEquipment").addEventListener("change", searchAssignments);

  document
    .getElementById("saveAssignmentBtn")
    .addEventListener("click", saveAssignment);
  document
    .getElementById("postToSapBtn")
    .addEventListener("click", postToSap);
}

async function loadPlants() {
  try {
    const response = await fetch(`${API_BASE_URL}/plants`);
    const plants = await response.json();
    const select = document.getElementById("plant");
    select.innerHTML = '<option value="">--Select Plant--</option>';
    plants.forEach((plant) => {
      select.innerHTML += `<option value="${plant.plant_name}">${plant.plant_name}</option>`;
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadDepartments() {
  try {
    const response = await fetch(`${API_BASE_URL}/departments`);
    const departments = await response.json();
    const select = document.getElementById("department");
    select.innerHTML = '<option value="">--Select Department--</option>';
    departments.forEach((department) => {
      select.innerHTML += `<option value="${department.department_name}">${department.department_name}</option>`;
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadEquipments() {
  try {
    const response = await fetch(`${API_BASE_URL}/equipment`);
    const equipments = await response.json();
    const select = document.getElementById("equipment");
    select.innerHTML = '<option value="">--Select Equipment--</option>';
    const uniqueEquipments = [
      ...new Set(equipments.map((item) => item.equipment).filter(Boolean)),
    ];
    uniqueEquipments.forEach((item) => {
      select.innerHTML += `<option value="${item}">${item}</option>`;
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadSubEquipments() {
  try {
    const response = await fetch(`${API_BASE_URL}/equipment`);
    const equipments = await response.json();
    const select = document.getElementById("subEquipment");
    select.innerHTML = '<option value="">--Select Sub Equipment--</option>';
    const uniqueSub = [
      ...new Set(equipments.map((item) => item.sub_equipment).filter(Boolean)),
    ];
    uniqueSub.forEach((item) => {
      select.innerHTML += `<option value="${item}">${item}</option>`;
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadOperators() {
  try {
    const response = await fetch(`${API_BASE_URL}/users`);
    const data = await response.json();
    operators = Array.isArray(data) ? data : [];
    const select = document.getElementById("modalAssignedTo");
    if (select) {
      select.innerHTML = '<option value="">--Select Operator--</option>';
      operators.forEach((operator) => {
        select.innerHTML += `<option value="${operator.id}">${operator.employee_id} - ${operator.username}</option>`;
      });
    }
  } catch (error) {
    console.error(error);
  }
}

async function loadExceptionAssignments() {
  showSpinner();
  try {
    const response = await fetch(`${API_BASE_URL}/exception-assignment`);
    const data = await response.json();
    assignmentData = Array.isArray(data) ? data : [];
    renderAssignmentTable();
  } catch (error) {
    console.error(error);
    showToast("Failed to load assignments", "danger");
  } finally {
    hideSpinner();
  }
}

async function searchAssignments() {
  showSpinner();
  try {
    const filters = {
      date_from: document.getElementById("dateFrom").value || null,
      date_to: document.getElementById("dateTo").value || null,
      shift: document.getElementById("shift").value || null,
      plant: document.getElementById("plant").value || null,
      department: document.getElementById("department").value || null,
      equipment: document.getElementById("equipment").value || null,
      sub_equipment: document.getElementById("subEquipment").value || null,
    };

    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        query.append(key, value);
      }
    });

    const response = await fetch(
      `${API_BASE_URL}/exception-assignment?${query.toString()}`,
    );
    const data = await response.json();
    assignmentData = Array.isArray(data) ? data : [];
    renderAssignmentTable();
    showToast("Assignments updated");
  } catch (error) {
    console.error(error);
    showToast("Search failed", "danger");
  } finally {
    hideSpinner();
  }
}

function resetFilters() {
  document.getElementById("dateFrom").value = "";
  document.getElementById("dateTo").value = "";
  document.getElementById("shift").value = "";
  document.getElementById("plant").value = "";
  document.getElementById("department").value = "";
  document.getElementById("equipment").value = "";
  document.getElementById("subEquipment").value = "";
  loadExceptionAssignments();
}

function renderAssignmentTable() {
  const tableBody = document.getElementById("assignmentTableBody");

  if (!assignmentData.length) {
    tableBody.innerHTML =
      '<tr><td colspan="11" class="text-center text-muted">No failed inspections found</td></tr>';
    return;
  }

  tableBody.innerHTML = assignmentData
    .map((item, index) => {
      const assignedName = item.assigned_operator_name || "-";
      const closedChecked = item.closed ? "checked" : "";
      return `
        <tr>
          <td>${index + 1}</td>
          <td>${item.equipment || ""}</td>
          <td>${item.observation || ""}</td>
          <td>${item.ideal_condition || ""}</td>
          <td>${item.parameter_value || ""}</td>
          <td>${item.result || ""}</td>
          <td>${item.remark || ""}</td>
          <td>${item.image_path ? `<img src="${API_BASE_URL}/${item.image_path}" class="thumbnail" data-full="${API_BASE_URL}/${item.image_path}" alt="inspection image">` : "-"}</td>
          <td>
            <select class="form-select form-select-sm assignment-select" data-id="${item.id}">
              <option value="">--Select--</option>
              ${operators.map((operator) => `<option value="${operator.id}" ${Number(item.assigned_to) === Number(operator.id) ? "selected" : ""}>${operator.employee_id} - ${operator.username}</option>`).join("")}
            </select>
            <div class="small text-muted mt-1">${assignedName}</div>
          </td>
          <td><input class="form-check-input closed-checkbox" type="checkbox" data-id="${item.id}" ${closedChecked}></td>
          <td><button class="btn btn-primary btn-sm view-btn" data-id="${item.id}"><i class="fa-solid fa-eye"></i></button></td>
        </tr>
      `;
    })
    .join("");

  document.querySelectorAll(".view-btn").forEach((button) => {
    button.addEventListener("click", () =>
      openExceptionDetail(button.dataset.id),
    );
  });

  document.querySelectorAll(".assignment-select").forEach((select) => {
    select.addEventListener("change", (event) => {
      const detailId = event.target.dataset.id;
      saveAssignmentByRow(detailId, {
        assigned_to: event.target.value || null,
      });
    });
  });

  document.querySelectorAll(".closed-checkbox").forEach((checkbox) => {
    checkbox.addEventListener("change", (event) => {
      const detailId = event.target.dataset.id;
      saveAssignmentByRow(detailId, { closed: event.target.checked });
    });
  });

  document.querySelectorAll(".thumbnail").forEach((img) => {
    img.addEventListener("click", () =>
      window.open(img.dataset.full, "_blank"),
    );
  });
}

async function saveAssignmentByRow(detailId, payload) {
  try {
    const currentItem = assignmentData.find(
      (item) => Number(item.id) === Number(detailId),
    );
    if (!currentItem) {
      return;
    }

    const body = {
      assigned_to: currentItem.assigned_to ?? null,
      assigned_date: currentItem.assigned_date ?? null,
      assigned_by: currentItem.assigned_by ?? null,
      closed: currentItem.closed ?? false,
      closed_date: currentItem.closed_date ?? null,
      closed_by: currentItem.closed_by ?? null,
      post_to_sap: currentItem.post_to_sap ?? false,
      remark: currentItem.remark ?? null,
      ...payload,
    };

    if (payload.closed) {
      body.closed_date = new Date().toISOString();
      body.closed_by = "System";
    }

    if (payload.assigned_to) {
      body.assigned_date = new Date().toISOString();
      body.assigned_by = "System";
    }

    const response = await fetch(
      `${API_BASE_URL}/exception-assignment/${detailId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      throw new Error("Update failed");
    }

    const updated = await response.json();
    const index = assignmentData.findIndex(
      (item) => Number(item.id) === Number(detailId),
    );
    if (index >= 0) {
      assignmentData[index] = { ...assignmentData[index], ...updated };
      assignmentData[index].status = deriveExceptionStatus(assignmentData[index]);
    }
    renderAssignmentTable();
    showToast("Assignment updated");
  } catch (error) {
    console.error(error);
    showToast("Unable to save assignment", "danger");
  }
}

function openExceptionDetail(detailId) {
  const item = assignmentData.find(
    (entry) => Number(entry.id) === Number(detailId),
  );
  if (!item) {
    showToast("Exception not found", "danger");
    return;
  }

  selectedDetailId = detailId;
  document.getElementById("modalInspectionNo").textContent =
    item.inspection_no || "";
  document.getElementById("modalInspectionDate").textContent =
    item.inspection_date || "";
  document.getElementById("modalPlant").textContent = item.plant || "";
  document.getElementById("modalDepartment").textContent =
    item.department || "";
  document.getElementById("modalEquipment").textContent = item.equipment || "";
  document.getElementById("modalSubEquipment").textContent =
    item.sub_equipment || "";
  document.getElementById("modalObservation").textContent =
    item.observation || "";
  document.getElementById("modalIdealCondition").textContent =
    item.ideal_condition || "";
  document.getElementById("modalParameterValue").textContent =
    item.parameter_value || "";
  document.getElementById("modalResult").textContent = item.result || "";
  document.getElementById("modalSapEquipment").textContent =
    item.sap_equipment || "-";
  document.getElementById("modalSapNotification").textContent =
    item.sap_notification || item.sap_notification_number || "-";
  document.getElementById("modalPlannerGroup").textContent =
    item.planner_group || "-";
  document.getElementById("modalPlantCode").textContent =
    item.plant_code || "-";

  // Exception status badge
  const statusEl = document.getElementById("modalExceptionStatus");
  statusEl.textContent = item.status || "Pending";
  statusEl.className = "badge";
  if (item.status === "Closed") statusEl.classList.add("bg-success");
  else if (item.status === "Posted To SAP") statusEl.classList.add("bg-info");
  else if (item.status === "Assigned") statusEl.classList.add("bg-warning", "text-dark");
  else statusEl.classList.add("bg-secondary");

  document.getElementById("modalRemark").value = item.remark || "";
  document.getElementById("modalAssignedTo").value = item.assigned_to || "";
  document.getElementById("modalClosed").checked = Boolean(item.closed);
  document.getElementById("modalPostToSap").checked = Boolean(item.post_to_sap);

  // Disable POST TO SAP button if already posted
  const postToSapBtn = document.getElementById("postToSapBtn");
  if (item.posted_to_sap) {
    postToSapBtn.disabled = true;
    postToSapBtn.innerHTML = '<i class="fa-solid fa-check me-1"></i> Already Posted';
  } else {
    postToSapBtn.disabled = false;
    postToSapBtn.innerHTML = '<i class="fa-solid fa-paper-plane me-1"></i> POST TO SAP';
  }

  const imageContainer = document.getElementById("modalImage");
  if (item.image_path) {
    imageContainer.innerHTML = `<img src="${API_BASE_URL}/${item.image_path}" class="thumbnail" alt="exception image">`;
  } else {
    imageContainer.innerHTML = "No image uploaded";
  }

  new bootstrap.Modal(document.getElementById("detailModal")).show();
}

async function saveAssignment() {
  if (!selectedDetailId) {
    showToast("Select an exception first", "danger");
    return;
  }

  try {
    const body = {
      assigned_to: document.getElementById("modalAssignedTo").value || null,
      assigned_date: new Date().toISOString(),
      assigned_by: "System",
      closed: document.getElementById("modalClosed").checked,
      closed_date: document.getElementById("modalClosed").checked
        ? new Date().toISOString()
        : null,
      closed_by: document.getElementById("modalClosed").checked
        ? "System"
        : null,
      post_to_sap: document.getElementById("modalPostToSap").checked,
      remark: document.getElementById("modalRemark").value || null,
    };

    const response = await fetch(
      `${API_BASE_URL}/exception-assignment/${selectedDetailId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );

    if (!response.ok) {
      throw new Error("Save failed");
    }

    const updated = await response.json();
    const index = assignmentData.findIndex(
      (item) => Number(item.id) === Number(selectedDetailId),
    );
    if (index >= 0) {
      assignmentData[index] = { ...assignmentData[index], ...updated };
      assignmentData[index].status = deriveExceptionStatus(assignmentData[index]);
    }
    renderAssignmentTable();
    showToast("Exception assignment saved");
    bootstrap.Modal.getInstance(document.getElementById("detailModal")).hide();
  } catch (error) {
    console.error(error);
    showToast("Unable to save details", "danger");
  }
}

function showSpinner() {
  document.getElementById("loadingSpinner").classList.remove("d-none");
}

function hideSpinner() {
  document.getElementById("loadingSpinner").classList.add("d-none");
}

function showToast(message, type = "success") {
  const toastEl = document.getElementById("liveToast");
  const toastBody = document.getElementById("toastMessage");
  toastBody.innerHTML = message;
  toastEl.classList.remove("text-bg-success", "text-bg-danger", "text-bg-warning");
  toastEl.classList.add(
    type === "success" ? "text-bg-success" : type === "warning" ? "text-bg-warning" : "text-bg-danger",
  );
  new bootstrap.Toast(toastEl).show();
}

// ===== SAP POST TO SAP FUNCTION =====
async function postToSap() {
  if (!selectedDetailId) {
    showToast("Select an exception first", "danger");
    return;
  }

  // Get current user session
  const session = JSON.parse(
      localStorage.getItem("currentUser") || "{}"
  );
  const role = session.role || "";
  const username = session.username || "Unknown";

  // Frontend role check
  const roleLower = role.toLowerCase();
  if (roleLower !== "admin" && roleLower !== "administrator" && roleLower !== "area incharge") {
    showToast("You do not have permission to Post to SAP. Only Admin or Area Incharge can perform this action.", "danger");
    return;
  }

  const postBtn = document.getElementById("postToSapBtn");
  postBtn.disabled = true;
  postBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Posting...';
  showSpinner();

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/exception/${selectedDetailId}/post-to-sap`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-Role": role,
          "X-User-Name": username
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "SAP Posting Failed");
    }

    showToast(
      `<strong>SAP Notification Created Successfully</strong><br>Notification Number: <strong>${data.notification_number}</strong>`,
      "success"
    );

    // Close modal and refresh table
    bootstrap.Modal.getInstance(document.getElementById("detailModal")).hide();
    loadExceptionAssignments();

  } catch (error) {
    console.error("SAP POST Error:", error);
    showToast(error.message || "SAP Posting Failed", "danger");
  } finally {
    hideSpinner();
    postBtn.disabled = false;
    postBtn.innerHTML = '<i class="fa-solid fa-paper-plane me-1"></i> POST TO SAP';
  }
}
