const API_BASE_URL = "http://127.0.0.1:8000";

let exceptionData = [];

document.addEventListener("DOMContentLoaded", () => {
  initializePage();
});

function initializePage() {
  registerEvents();
  loadPlants();
  loadDepartments();
  loadEquipments();
  loadSubEquipments();
  loadExceptionReport();
}

function registerEvents() {
  document.getElementById("dateFrom").addEventListener("change", searchException);
  document.getElementById("dateTo").addEventListener("change", searchException);
  document.getElementById("plant").addEventListener("change", searchException);
  document.getElementById("department").addEventListener("change", searchException);
  document.getElementById("equipment").addEventListener("change", searchException);
  document.getElementById("subEquipment").addEventListener("change", searchException);
  document.getElementById("shift").addEventListener("change", searchException);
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
      ...new Set(equipments.map((item) => item.equipment)),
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

async function loadExceptionReport() {
  showSpinner();
  try {
    const response = await fetch(`${API_BASE_URL}/exception-report`);
    const data = await response.json();
    exceptionData = Array.isArray(data) ? data : [];
    renderExceptionTable();
  } catch (error) {
    console.error(error);
    showToast("Failed to load exception report", "danger");
  } finally {
    hideSpinner();
  }
}

async function searchException() {
  showSpinner();
  try {
    const filters = {
      date_from: document.getElementById("dateFrom").value || null,
      date_to: document.getElementById("dateTo").value || null,
      plant: document.getElementById("plant").value || null,
      department: document.getElementById("department").value || null,
      equipment: document.getElementById("equipment").value || null,
      sub_equipment: document.getElementById("subEquipment").value || null,
      shift: document.getElementById("shift").value || null,
    };

    const query = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        query.append(key, value);
      }
    });

    const response = await fetch(
      `${API_BASE_URL}/exception-report?${query.toString()}`,
    );
    const data = await response.json();
    exceptionData = Array.isArray(data) ? data : [];
    renderExceptionTable();
    showToast("Exception report updated");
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
  document.getElementById("plant").value = "";
  document.getElementById("department").value = "";
  document.getElementById("equipment").value = "";
  document.getElementById("subEquipment").value = "";
  document.getElementById("shift").value = "";
  loadExceptionReport();
}

function renderExceptionTable() {
  const tableBody = document.getElementById("exceptionTableBody");

  if (!exceptionData.length) {
    tableBody.innerHTML =
      '<tr><td colspan="18" class="text-center text-muted">No failed inspections found</td></tr>';
    return;
  }

  tableBody.innerHTML = exceptionData
    .map(
      (item, index) => {
        const sapStatusBadge = item.posted_to_sap
          ? '<span class="badge bg-info">Posted To SAP</span>'
          : item.sap_status
            ? `<span class="badge bg-warning text-dark">${item.sap_status}</span>`
            : '<span class="badge bg-secondary">Not Posted</span>';
        const notificationNo = item.sap_notification_number || "-";
        const postedDate = item.sap_posted_date
          ? new Date(item.sap_posted_date).toLocaleDateString("en-GB")
          : "-";
        const resultBadge = `<span class="badge ${item.result === "FAIL" ? "bg-danger" : "bg-success"}">${item.result || "-"}</span>`;
        const statusBadge = getExceptionStatusBadge(item.status);

        let actionButtons = `<button class="btn btn-primary btn-sm view-btn" data-id="${item.id}"><i class="fa-solid fa-eye"></i></button>`;
        
        if (item.posted_to_sap) {
           actionButtons += ` <span class="badge bg-success ms-1">SAP Posted</span>`;
        } else if (item.assigned_to && !item.closed && !item.posted_to_sap) {
           actionButtons += ` <button class="btn btn-warning btn-sm ms-1 sap-post-btn" data-id="${item.id}">Post to SAP</button>`;
        }

        return `
      <tr>
        <td>${index + 1}</td>
        <td>${item.inspection_date || ""}</td>
        <td>${item.shift || ""}</td>
        <td>${item.plant || ""}</td>
        <td>${item.department || ""}</td>
        <td>${item.equipment || ""}</td>
        <td>${item.sub_equipment || ""}</td>
        <td>${item.observation || ""}</td>
        <td>${item.ideal_condition || ""}</td>
        <td>${item.parameter_value || ""}</td>
        <td>${resultBadge}</td>
        <td>${item.remark || ""}</td>
        <td>${item.image_path ? `<img src="${API_BASE_URL}/${item.image_path}" class="thumbnail" data-full="${API_BASE_URL}/${item.image_path}" alt="inspection image">` : "-"}</td>
        <td>${statusBadge}</td>
        <td>${sapStatusBadge}</td>
        <td>${notificationNo}</td>
        <td>${postedDate}</td>
        <td class="text-nowrap">
          <div class="d-flex align-items-center">
            ${actionButtons}
          </div>
        </td>
      </tr>
    `;
      },
    )
    .join("");

  document.querySelectorAll(".view-btn").forEach((button) => {
    button.addEventListener("click", () => viewException(button.dataset.id));
  });

  document.querySelectorAll(".sap-post-btn").forEach((button) => {
    button.addEventListener("click", () => confirmSapPost(button.dataset.id));
  });

  document.querySelectorAll(".thumbnail").forEach((img) => {
    img.addEventListener("click", () =>
      window.open(img.dataset.full, "_blank"),
    );
  });
}

function getExceptionStatusBadge(status) {
  const normalized = (status || "Pending").trim();
  if (normalized === "Closed") {
    return '<span class="badge bg-success">Closed</span>';
  }
  if (normalized === "Posted To SAP") {
    return '<span class="badge bg-info">Posted To SAP</span>';
  }
  if (normalized === "Assigned") {
    return '<span class="badge bg-warning text-dark">Assigned</span>';
  }
  return '<span class="badge bg-secondary">Pending</span>';
}

async function viewException(id) {
  try {
    const item = exceptionData.find((entry) => Number(entry.id) === Number(id));
    if (!item) {
      showToast("Exception not found", "danger");
      return;
    }

    document.getElementById("modalInspectionNo").textContent =
      item.inspection_no || "";
    document.getElementById("modalInspectionDate").textContent =
      item.inspection_date || "";
    document.getElementById("modalPlant").textContent = item.plant || "";
    document.getElementById("modalDepartment").textContent =
      item.department || "";
    document.getElementById("modalEquipment").textContent =
      item.equipment || "";
    document.getElementById("modalSubEquipment").textContent =
      item.sub_equipment || "";
    document.getElementById("modalCheckedBy").textContent =
      item.checked_by || "";
    document.getElementById("modalShift").textContent = item.shift || "";
    document.getElementById("modalStatus").textContent =
      item.status || "Pending";
    document.getElementById("modalObservation").textContent =
      item.observation || "";
    document.getElementById("modalIdealCondition").textContent =
      item.ideal_condition || "";
    document.getElementById("modalParameterValue").textContent =
      item.parameter_value || "";
    document.getElementById("modalResult").textContent = item.result || "";
    document.getElementById("modalRemark").textContent = item.remark || "";

    const imageContainer = document.getElementById("modalImage");
    if (item.image_path) {
      imageContainer.innerHTML = `<img src="${API_BASE_URL}/${item.image_path}" class="thumbnail" alt="exception image">`;
      imageContainer
        .querySelector(".thumbnail")
        .addEventListener("click", () =>
          window.open(`${API_BASE_URL}/${item.image_path}`, "_blank"),
        );
    } else {
      imageContainer.innerHTML = "No image uploaded";
    }

    new bootstrap.Modal(document.getElementById("viewModal")).show();
  } catch (error) {
    console.error(error);
    showToast("Unable to open exception details", "danger");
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
  toastEl.classList.remove("text-bg-success", "text-bg-danger");
  toastEl.classList.add(
    type === "success" ? "text-bg-success" : "text-bg-danger",
  );
  new bootstrap.Toast(toastEl).show();
}

function confirmSapPost(detailId) {
  document.getElementById("sapDetailId").value = detailId;
  new bootstrap.Modal(document.getElementById("sapConfirmModal")).show();
}

async function submitSapPost() {
  const detailId = document.getElementById("sapDetailId").value;
  if (!detailId) return;

  const item = exceptionData.find((entry) => Number(entry.id) === Number(detailId));
  if (!item) return;

  const payload = {
    detail_id: item.id,
    equipment: item.equipment || "",
    plant: item.plant || "",
    department: item.department || "",
    observation: item.observation || "",
    parameter_value: item.parameter_value || "",
    assigned_to: item.assigned_to
  };

  const btn = document.getElementById("btnConfirmSapPost");
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Posting...`;

  showSpinner();
  try {
    const response = await fetch(`${API_BASE_URL}/api/sap/post`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (response.ok && result.success) {
      showToast(`Notification Posted Successfully<br>Notification Number: <strong>${result.notification_no}</strong>`, "success");
      const modalInstance = bootstrap.Modal.getInstance(document.getElementById("sapConfirmModal"));
      if (modalInstance) {
          modalInstance.hide();
      }
      loadExceptionReport();
    } else {
      showToast(result.detail || "Failed to Post to SAP", "danger");
    }
  } catch (error) {
    console.error("Error posting to SAP:", error);
    showToast("Failed to Post to SAP", "danger");
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
    hideSpinner();
  }
}
