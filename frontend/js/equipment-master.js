const API_BASE_URL = "http://127.0.0.1:8000";

let editingEquipmentId = null;
let deleteEquipmentId = null;
document.addEventListener("DOMContentLoaded", () => {
  initializePage();
});

function initializePage() {
  registerEvents();

  loadPlants();

  loadDepartments();

  loadEquipmentOptions();

  loadEquipments();
}

function registerEvents() {
  document
    .getElementById("equipmentForm")
    .addEventListener("submit", saveEquipment);

  document.getElementById("plant").addEventListener("change", function () {
    const selectedOption = this.options[this.selectedIndex];

    document.getElementById("plantCode").value =
      selectedOption.dataset.code || "";
  });

  document
    .getElementById("confirmDeleteBtn")
    .addEventListener("click", confirmDeleteEquipment);

  document
    .getElementById("searchInput")
    .addEventListener("keyup", filterEquipment);

  document.getElementById("cancelBtn").addEventListener("click", cancelEdit);
}

function getFormData() {
  return {
    plant: document.getElementById("plant").value,

    plant_code: document.getElementById("plantCode").value,

    department: document.getElementById("department").value,

    equipment: document.getElementById("equipment").value,

    sub_equipment: document.getElementById("subEquipment").value.trim(),

    sap_department: document.getElementById("sapDepartment").value.trim(),

    sap_equipment: document.getElementById("sapEquipment").value.trim(),

    planner_group: document.getElementById("plannerGroup").value,
  };
}

async function saveEquipment(event) {
  event.preventDefault();

  const equipmentData = getFormData();

  const submitBtn = document.getElementById("submitBtn");

  submitBtn.disabled = true;

  submitBtn.innerHTML = `
    <span class="spinner-border spinner-border-sm me-2"></span>
    ${editingEquipmentId ? "Updating..." : "Saving..."}
`;

  if (!equipmentData.plant) {

    showToast("Please select Plant", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = "Submit";

    return;
}

if (!equipmentData.department) {

    showToast("Please select Department", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = "Submit";

    return;
}

if (!equipmentData.equipment) {

    showToast("Please select Equipment", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = "Submit";

    return;
}


  try {
    const url = editingEquipmentId
      ? `${API_BASE_URL}/equipment/${editingEquipmentId}`
      : `${API_BASE_URL}/equipment`;

    const method = editingEquipmentId ? "PUT" : "POST";

    const response = await fetch(url, {
      method,

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(equipmentData),
    });

    const data = await response.json();

    if (response.ok) {
      showToast(
        editingEquipmentId
          ? "Equipment updated successfully."
          : "Equipment saved successfully.",
      );

      document.getElementById("equipmentForm").reset();

      editingEquipmentId = null;
      submitBtn.innerHTML = "Submit";

      loadEquipments();
    } else {
      showToast(data.detail);
    }
  } catch (error) {
    console.error(error);

    showToast("Server Error", "danger");
  } finally {

    submitBtn.disabled = false;

    if (editingEquipmentId) {

        submitBtn.innerHTML = "Update";

    } else {

        submitBtn.innerHTML = "Submit";

    }

}
}

async function loadEquipments() {
  const table = document.getElementById("equipmentTableBody");

  table.innerHTML = `
        <tr>
            <td colspan="9" class="text-center">Loading...</td>
        </tr>
    `;

  try {
    const response = await fetch(`${API_BASE_URL}/equipment`);
    const equipments = await response.json();

    if (equipments.length === 0) {
      table.innerHTML = `
                <tr>
                    <td colspan="9" class="text-center">
                        No Equipment Found
                    </td>
                </tr>
            `;
      return;
    }

    table.innerHTML = "";

    equipments.forEach((equipment, index) => {
      console.log(equipment);
      console.log("ID =", equipment.id);

      const row = document.createElement("tr");

      row.innerHTML = `
                <td>${index + 1}</td>
                <td>${equipment.plant}</td>
                <td>${equipment.plant_code}</td>
                <td>${equipment.department}</td>
                <td>${equipment.equipment}</td>
                <td>${equipment.sub_equipment}</td>
                <td>${equipment.sap_department}</td>
                <td>${equipment.sap_equipment}</td>
                <td>${equipment.planner_group || "-"}</td>
                <td>
                    <button class="btn btn-warning btn-sm edit-btn">
                        <i class="fa-solid fa-pen"></i>
                    </button>

                    <button class="btn btn-danger btn-sm delete-btn">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </td>
            `;

      row.querySelector(".edit-btn").addEventListener("click", () => {
        editEquipment(equipment.id);
      });

      row.querySelector(".delete-btn").addEventListener("click", () => {
        deleteEquipment(equipment.id);
      });

      table.appendChild(row);
    });
  } catch (error) {
    console.error(error);

    table.innerHTML = `
            <tr>
                <td colspan="9" class="text-danger text-center">
                    Failed to Load Equipment
                </td>
            </tr>
        `;
  }
}

async function loadPlants() {
  const plantDropdown = document.getElementById("plant");

  plantDropdown.innerHTML = `
        <option value="">--Select Plant--</option>
    `;

  try {
    const response = await fetch(`${API_BASE_URL}/plants`);

    const plants = await response.json();

    plants.forEach((plant) => {
      plantDropdown.innerHTML += `
                <option
                    value="${plant.plant_name}"
                    data-code="${plant.plant_code}">
                    ${plant.plant_name}
                </option>
            `;
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadDepartments() {
  const departmentDropdown = document.getElementById("department");

  departmentDropdown.innerHTML = `
        <option value="">--Select Department--</option>
    `;

  try {
    const response = await fetch(`${API_BASE_URL}/departments`);

    const departments = await response.json();

    departments.forEach((department) => {
      departmentDropdown.innerHTML += `
                <option value="${department.department_name}">
                    ${department.department_name}
                </option>
            `;
    });
  } catch (error) {
    console.error(error);
  }
}

async function loadEquipmentOptions() {
  const equipmentDropdown = document.getElementById("equipment");

  equipmentDropdown.innerHTML = `
        <option value="">--Select Equipment--</option>
    `;

  try {
    const response = await fetch(`${API_BASE_URL}/equipment-options`);

    const equipments = await response.json();

    equipments.forEach((equipment) => {
      equipmentDropdown.innerHTML += `
                <option value="${equipment.equipment_name}">
                    ${equipment.equipment_name}
                </option>
            `;
    });
  } catch (error) {
    console.error(error);
  }
}

async function editEquipment(id) {
  console.log("Editing:", id);

  try {
    const response = await fetch(`${API_BASE_URL}/equipment`);

    const equipments = await response.json();

    const equipment = equipments.find((e) => Number(e.id) === Number(id));

    if (!equipment) {

    showToast("Equipment not found", "danger");

    return;

}

    editingEquipmentId = equipment.id;

    document.getElementById("plant").value = equipment.plant;
    document.getElementById("plantCode").value = equipment.plant_code;
    document.getElementById("department").value = equipment.department;
    document.getElementById("equipment").value = equipment.equipment;
    document.getElementById("subEquipment").value = equipment.sub_equipment;
    document.getElementById("sapDepartment").value = equipment.sap_department;
    document.getElementById("sapEquipment").value = equipment.sap_equipment;
    document.getElementById("plannerGroup").value = equipment.planner_group || "";

    document.getElementById("submitBtn").innerHTML = "Update";

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  } catch (error) {
    console.error(error);
  }
}

function deleteEquipment(id) {
  deleteEquipmentId = id;

  const modal = new bootstrap.Modal(document.getElementById("deleteModal"));

  modal.show();
}

function showToast(message, type = "success") {
  const toastEl = document.getElementById("liveToast");

  const toastBody = toastEl.querySelector(".toast-body");

  toastBody.textContent = message;

  toastEl.classList.remove("text-bg-success", "text-bg-danger");

  toastEl.classList.add(
    type === "success" ? "text-bg-success" : "text-bg-danger",
  );

  const toast = new bootstrap.Toast(toastEl);

  toast.show();
}

async function confirmDeleteEquipment() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/equipment/${deleteEquipmentId}`,
      {
        method: "DELETE",
      },
    );

    const data = await response.json();

    if (response.ok) {
      showToast(data.message);

      bootstrap.Modal.getInstance(
        document.getElementById("deleteModal"),
      ).hide();

      loadEquipments();
    } else {
      showToast(data.detail, "danger");
    }
  } catch (error) {
    console.error(error);

    showToast("Server Error", "danger");
  }
}

function filterEquipment() {
  const keyword = document.getElementById("searchInput").value.toLowerCase();

  const rows = document.querySelectorAll("#equipmentTableBody tr");

  rows.forEach((row) => {
    const text = row.innerText.toLowerCase();

    if (text.includes(keyword)) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }
  });
}


function cancelEdit() {

    editingEquipmentId = null;

    document.getElementById("equipmentForm").reset();

    document.getElementById("submitBtn").innerHTML = "Submit";


    showToast("Form cleared");

}