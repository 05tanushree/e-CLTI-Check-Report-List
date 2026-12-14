// alert("checkpoint js loaded");
const API_BASE_URL = "http://127.0.0.1:8000";

let editingCheckpointId = null;
let deleteCheckpointId = null;

let equipmentData = [];

document.addEventListener("DOMContentLoaded", () => {
  initializePage();
});

function initializePage() {
  console.log("initializePage called");

  registerEvents();

  loadPlants();

  loadDepartments();

  loadEquipmentOptions();

  loadCheckpoints();

  toggleConditionFields();
}

function registerEvents() {
  document
    .getElementById("checkpointForm")
    .addEventListener("submit", saveCheckpoint);

  document.getElementById("plant").addEventListener("change", loadPlantCode);

  document.getElementById("cancelBtn").addEventListener("click", cancelEdit);

  document
    .getElementById("confirmDeleteBtn")
    .addEventListener("click", confirmDeleteCheckpoint);

  document
    .getElementById("searchInput")
    .addEventListener("keyup", filterCheckpoint);

  document
    .getElementById("equipment")
    .addEventListener("change", loadSubEquipmentOptions);

  document.querySelectorAll('input[name="idealCondition"]').forEach((radio) => {
    radio.addEventListener("change", toggleConditionFields);
  });
}

function loadPlantCode() {
  const plant = document.getElementById("plant");
  const plantCode = document.getElementById("plantCode");

  if (!plant || !plantCode) {
    return;
  }

  const selected = plant.options[plant.selectedIndex];

  plantCode.value = selected.dataset.code || "";
}

async function loadPlants() {
  console.log("Loading plants...");

  const plantDropdown = document.getElementById("plant");

  plantDropdown.innerHTML = `
        <option value="">--Select Plant--</option>
    `;

  try {
    console.log("Calling API:", `${API_BASE_URL}/plants`);

    const response = await fetch(`${API_BASE_URL}/plants`);

    console.log("Response Status:", response.status);

    const plants = await response.json();

    console.log("Plants Data:", plants);

    plants.forEach((plant) => {
      plantDropdown.innerHTML += `
                <option value="${plant.plant_name}"
                        data-code="${plant.plant_code}">
                    ${plant.plant_name}
                </option>
            `;
    });
  } catch (error) {
    console.error("loadPlants Error:", error);
  }
}

async function loadDepartments() {
  console.log("Loading Departments...");

  const dropdown = document.getElementById("department");

  dropdown.innerHTML = `
        <option value="">--Select Department--</option>
    `;

  try {
    const response = await fetch(`${API_BASE_URL}/departments`);

    const departments = await response.json();

    departments.forEach((department) => {
      dropdown.innerHTML += `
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
  const dropdown = document.getElementById("equipment");

  dropdown.innerHTML = `
        <option value="">--Select Equipment--</option>
    `;

  try {
    const response = await fetch(`${API_BASE_URL}/equipment`);

    equipmentData = await response.json();

    const equipments = [
      ...new Set(equipmentData.map((item) => item.equipment)),
    ];

    equipments.forEach((item) => {
      dropdown.innerHTML += `
                <option value="${item}">
                    ${item}
                </option>
            `;
    });
  } catch (error) {
    console.error(error);
  }
}

function loadSubEquipmentOptions() {
  const equipment = document.getElementById("equipment").value;

  const dropdown = document.getElementById("subEquipment");

  dropdown.innerHTML = `
        <option value="">--Select Sub Equipment--</option>
    `;

  if (!equipment) return;

  const subEquipments = [
    ...new Set(
      equipmentData
        .filter((item) => item.equipment === equipment)
        .map((item) => item.sub_equipment)
        .filter(Boolean),
    ),
  ];

  subEquipments.forEach((item) => {
    dropdown.innerHTML += `
            <option value="${item}">
                ${item}
            </option>
        `;
  });
}

function getInspectionMethods() {
  return [...document.querySelectorAll(".inspection")]
    .filter((item) => item.checked)
    .map((item) => item.value)
    .join(",");
}

function getInspectionMethodSymbols(methods = "") {
  const symbolMap = {
    Seeing: "👁️",
    Hearing: "👂",
    Touching: "✋",
    Tool: "🔧",
  };

  return methods
    .split(",")
    .map((method) => method.trim())
    .filter(Boolean)
    .map((method) => symbolMap[method] || method)
    .join("");
}

function formatObservationWithMethods(observation = "", methods = "") {
  const text = observation.trim();
  const symbols = getInspectionMethodSymbols(methods);

  if (!text && !symbols) {
    return "";
  }

  return `${text}${text && symbols ? " " : ""}<span class="inspection-symbol-badge" title="${methods}">${symbols}</span>`;
}

function getIdealCondition() {
  return (
    document.querySelector('input[name="idealCondition"]:checked')?.value || ""
  );
}

function getFormData() {
  return {
    plant: document.getElementById("plant").value,

    department: document.getElementById("department").value,

    equipment: document.getElementById("equipment").value,

    sub_equipment: document.getElementById("subEquipment").value,

    sap_notification: document.getElementById("sapNotification").value.trim(),

    observation: document.getElementById("observation").value.trim(),

    inspection_method: getInspectionMethods(),

    sap_equipment: document.getElementById("sapEquipment").value.trim(),

    ideal_condition: getIdealCondition(),

    min_value:
      getIdealCondition() === "Value"
        ? parseFloat(document.getElementById("minValue").value)
        : null,

    max_value:
      getIdealCondition() === "Value"
        ? parseFloat(document.getElementById("maxValue").value)
        : null,

    uom:
      getIdealCondition() === "Value"
        ? document.getElementById("uom").value
        : null,
  };
}

function toggleConditionFields() {
  const idealCondition = getIdealCondition();

  const fields = document.getElementById("conditionFields");

  if (idealCondition === "Value") {
    fields.style.display = "flex";
  } else {
    fields.style.display = "none";

    document.getElementById("minValue").value = "";
    document.getElementById("maxValue").value = "";
    document.getElementById("uom").value = "";
  }
}

async function saveCheckpoint(event) {
  event.preventDefault();

  const checkpointData = getFormData();

  const submitBtn = document.getElementById("submitBtn");

  submitBtn.disabled = true;

  submitBtn.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        ${editingCheckpointId ? "Updating..." : "Saving..."}
    `;

  if (!checkpointData.plant) {
    showToast("Please select Plant", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = editingCheckpointId ? "Update" : "Submit";

    return;
  }

  if (!checkpointData.department) {
    showToast("Please select Department", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = editingCheckpointId ? "Update" : "Submit";

    return;
  }

  if (!checkpointData.equipment) {
    showToast("Please select Equipment", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = editingCheckpointId ? "Update" : "Submit";

    return;
  }

  if (!checkpointData.observation) {
    showToast("Observation is required", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = editingCheckpointId ? "Update" : "Submit";

    return;
  }

  if (!checkpointData.inspection_method) {
    showToast("Please select Inspection Method", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = editingCheckpointId ? "Update" : "Submit";

    return;
  }

  if (!checkpointData.ideal_condition) {
    showToast("Please select Ideal Condition", "danger");

    submitBtn.disabled = false;
    submitBtn.innerHTML = editingCheckpointId ? "Update" : "Submit";

    return;
  }

  if (checkpointData.ideal_condition === "Value") {
    if (!checkpointData.min_value) {
      showToast("Please enter Minimum Value", "danger");
      return false;
    }

    if (!checkpointData.max_value) {
      showToast("Please enter Maximum Value", "danger");
      return false;
    }

    if (!checkpointData.uom) {
      showToast("Please select UOM", "danger");
      return false;
    }
  }

  try {
    const url = editingCheckpointId
      ? `${API_BASE_URL}/checkpoint/${editingCheckpointId}`
      : `${API_BASE_URL}/checkpoint`;

    const method = editingCheckpointId ? "PUT" : "POST";

    const response = await fetch(url, {
      method,

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify(checkpointData),
    });

    const data = await response.json();

    if (response.ok) {
      showToast(
        editingCheckpointId
          ? "Checkpoint updated successfully."
          : "Checkpoint saved successfully.",
      );

      document.getElementById("checkpointForm").reset();

      clearCheckpointForm();

      toggleConditionFields();

      loadCheckpoints();
    } else {
      showToast(data.detail, "danger");
    }
  } catch (error) {
    console.error(error);

    showToast("Server Error", "danger");
  } finally {
    submitBtn.disabled = false;

    submitBtn.innerHTML = editingCheckpointId ? "Update" : "Submit";
  }
}

function clearCheckpointForm() {
  document.getElementById("checkpointForm").reset();

  document
    .querySelectorAll(".inspection")
    .forEach((cb) => (cb.checked = false));

  document
    .querySelectorAll('input[name="idealCondition"]')
    .forEach((radio) => (radio.checked = false));

  editingCheckpointId = null;

  document.getElementById("submitBtn").innerHTML = "Submit";

  toggleConditionFields();
}

async function loadCheckpoints() {
  const table = document.getElementById("checkpointTableBody");

  table.innerHTML = `
        <tr>
            <td colspan="13" class="text-center">
                Loading...
            </td>
        </tr>
    `;

  try {
    const response = await fetch(`${API_BASE_URL}/checkpoint`);

    const checkpoints = await response.json();

    if (checkpoints.length === 0) {
      table.innerHTML = `
                <tr>
                    <td colspan="13" class="text-center">
                        No Checkpoint Found
                    </td>
                </tr>
            `;

      return;
    }

    table.innerHTML = "";

    checkpoints.forEach((checkpoint, index) => {
      const row = document.createElement("tr");

      row.innerHTML = `

                <td>${index + 1}</td>

                <td>${checkpoint.plant}</td>

                <td>${checkpoint.department}</td>

                <td>${checkpoint.equipment}</td>

                <td>${checkpoint.sub_equipment || ""}</td>

                <td>${checkpoint.sap_notification || ""}</td>

                <td>${formatObservationWithMethods(checkpoint.observation, checkpoint.inspection_method)}</td>

                <td>${checkpoint.sap_equipment || ""}</td>

                <td>${checkpoint.ideal_condition}</td>

                <td>${checkpoint.min_value ?? ""}</td>

                <td>${checkpoint.max_value ?? ""}</td>

                <td>${checkpoint.uom ?? ""}</td>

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
        editCheckpoint(checkpoint.id);
      });

      row.querySelector(".delete-btn").addEventListener("click", () => {
        deleteCheckpoint(checkpoint.id);
      });

      table.appendChild(row);
    });
  } catch (error) {
    console.error(error);

    table.innerHTML = `
            <tr>
                <td colspan="13"
                    class="text-danger text-center">

                    Failed to Load Checkpoints

                </td>
            </tr>
        `;
  }
}

function filterCheckpoint() {
  const keyword = document.getElementById("searchInput").value.toLowerCase();

  const rows = document.querySelectorAll("#checkpointTableBody tr");

  rows.forEach((row) => {
    const text = row.innerText.toLowerCase();

    if (text.includes(keyword)) {
      row.style.display = "";
    } else {
      row.style.display = "none";
    }
  });
}

async function editCheckpoint(id) {
  console.log("Editing:", id);

  try {
    const response = await fetch(`${API_BASE_URL}/checkpoint`);

    const checkpoints = await response.json();

    const checkpoint = checkpoints.find((c) => Number(c.id) === Number(id));

    if (!checkpoint) {
      showToast("Checkpoint not found", "danger");

      return;
    }

    editingCheckpointId = checkpoint.id;

    document.getElementById("plant").value = checkpoint.plant;

    loadPlantCode();

    document.getElementById("department").value = checkpoint.department;

    document.getElementById("equipment").value = checkpoint.equipment;

    loadSubEquipmentOptions();

    document.getElementById("subEquipment").value =
      checkpoint.sub_equipment || "";

    document.getElementById("sapNotification").value =
      checkpoint.sap_notification || "";

    document.getElementById("observation").value = checkpoint.observation || "";

    document.getElementById("sapEquipment").value =
      checkpoint.sap_equipment || "";
    document
      .querySelectorAll(".inspection")
      .forEach((cb) => (cb.checked = false));

    if (checkpoint.inspection_method) {
      const methods = checkpoint.inspection_method.split(",");

      methods.forEach((method) => {
        const checkbox = document.querySelector(
          `.inspection[value="${method.trim()}"]`,
        );

        if (checkbox) {
          checkbox.checked = true;
        }
      });
    }

    document
      .querySelectorAll('input[name="idealCondition"]')
      .forEach((radio) => {
        radio.checked = radio.value === checkpoint.ideal_condition;
      });

    toggleConditionFields();

    document.getElementById("minValue").value = checkpoint.min_value ?? "";

    document.getElementById("maxValue").value = checkpoint.max_value ?? "";

    document.getElementById("uom").value = checkpoint.uom ?? "";

    document.getElementById("submitBtn").innerHTML = "Update";

    window.scrollTo({
      top: 0,

      behavior: "smooth",
    });
  } catch (error) {
    console.error(error);

    showToast("Failed to load record", "danger");
  }
}

function deleteCheckpoint(id) {
  deleteCheckpointId = id;

  const modalEl = document.getElementById("deleteModal");
  let modal = bootstrap.Modal.getInstance(modalEl);
  if (!modal) {
    modal = new bootstrap.Modal(modalEl);
  }
  modal.show();
}

async function confirmDeleteCheckpoint() {
  try {
    const response = await fetch(
      `${API_BASE_URL}/checkpoint/${deleteCheckpointId}`,
      { method: "DELETE" },
    );

    const data = await response.json();

    if (response.ok) {
      showToast(data.message || "Checkpoint deleted successfully.");

      const modalEl = document.getElementById("deleteModal");
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();

      loadCheckpoints();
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

  const toastBody = toastEl.querySelector(".toast-body");

  toastBody.textContent = message;

  toastEl.classList.remove(
    "text-bg-success",

    "text-bg-danger",
  );

  toastEl.classList.add(
    type === "success" ? "text-bg-success" : "text-bg-danger",
  );

  const toast = new bootstrap.Toast(toastEl);

  toast.show();
}

function cancelEdit() {
  editingCheckpointId = null;

  document.getElementById("checkpointForm").reset();

  document
    .querySelectorAll(".inspection")
    .forEach((cb) => (cb.checked = false));

  document
    .querySelectorAll('input[name="idealCondition"]')
    .forEach((r) => (r.checked = false));

  toggleConditionFields();

  document.getElementById("submitBtn").innerHTML = "Submit";

  showToast("Form cleared");
}
