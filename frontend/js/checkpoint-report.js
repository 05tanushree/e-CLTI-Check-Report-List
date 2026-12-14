const API_BASE_URL = "http://127.0.0.1:8000";

let reportData = [];
let equipmentData = [];

document.addEventListener("DOMContentLoaded", () => {
    initializePage();
});

function initializePage() {
    registerEvents();
    loadPlants();
    loadDepartments();
    loadEquipments();
    loadCheckpointReports();
}

function registerEvents() {

    // Live search on date filters, shift, and sub-equipment
    document.getElementById("dateFrom").addEventListener("change", searchReports);
    document.getElementById("dateTo").addEventListener("change", searchReports);
    document.getElementById("shift").addEventListener("change", searchReports);
    document.getElementById("subEquipment").addEventListener("change", searchReports);

    // Cascading dropdowns + search trigger
    document.getElementById("plant").addEventListener("change", () => {
        filterEquipments();
        searchReports();
    });
    document.getElementById("department").addEventListener("change", () => {
        filterEquipments();
        searchReports();
    });
    document.getElementById("equipment").addEventListener("change", () => {
        loadSubEquipments();
        searchReports();
    });

    // Real-time search as user types inspection number
    document.getElementById("inspectionNo").addEventListener("input", searchReports);
}

// ─── Dropdowns ──────────────────────────────────────────────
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
        console.error("Error loading plants:", error);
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
        console.error("Error loading departments:", error);
    }
}

async function loadEquipments() {
    try {
        const response = await fetch(`${API_BASE_URL}/equipment`);
        equipmentData = await response.json();
        filterEquipments();
    } catch (error) {
        console.error("Error loading equipment:", error);
    }
}

function filterEquipments() {
    const plant = document.getElementById("plant").value;
    const department = document.getElementById("department").value;
    const select = document.getElementById("equipment");
    select.innerHTML = '<option value="">--Select Equipment--</option>';
    document.getElementById("subEquipment").innerHTML = '<option value="">--Select Sub Equipment--</option>';

    let filtered = equipmentData;
    if (plant) {
        filtered = filtered.filter(e => e.plant === plant);
    }
    if (department) {
        filtered = filtered.filter(e => e.department === department);
    }

    const uniqueEquipments = [...new Set(filtered.map(item => item.equipment).filter(Boolean))];
    uniqueEquipments.forEach((item) => {
        select.innerHTML += `<option value="${item}">${item}</option>`;
    });
}

function loadSubEquipments() {
    const plant = document.getElementById("plant").value;
    const department = document.getElementById("department").value;
    const equipment = document.getElementById("equipment").value;
    const select = document.getElementById("subEquipment");
    select.innerHTML = '<option value="">--Select Sub Equipment--</option>';

    let filtered = equipmentData;
    if (plant) filtered = filtered.filter(e => e.plant === plant);
    if (department) filtered = filtered.filter(e => e.department === department);
    if (equipment) filtered = filtered.filter(e => e.equipment === equipment);

    const uniqueSub = [...new Set(filtered.map(item => item.sub_equipment).filter(Boolean))];
    uniqueSub.forEach((item) => {
        select.innerHTML += `<option value="${item}">${item}</option>`;
    });
}

// ─── Search and Filters ─────────────────────────────────────
async function loadCheckpointReports() {
    showSpinner();
    try {
        const response = await fetch(`${API_BASE_URL}/checkpoint-report`);
        const data = await response.json();
        reportData = Array.isArray(data) ? data : [];
        renderReportTable();
    } catch (error) {
        console.error("Error loading checkpoint reports:", error);
        showToast("Failed to load report history", "danger");
    } finally {
        hideSpinner();
    }
}

async function searchReports() {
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
            inspection_no: document.getElementById("inspectionNo").value || null,
        };

        const query = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) {
                query.append(key, value);
            }
        });

        const response = await fetch(`${API_BASE_URL}/checkpoint-report?${query.toString()}`);
        const data = await response.json();
        reportData = Array.isArray(data) ? data : [];
        renderReportTable();
        showToast("Reports search finished");
    } catch (error) {
        console.error("Search failed:", error);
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
    document.getElementById("inspectionNo").value = "";
    
    filterEquipments();
    loadCheckpointReports();
}

// ─── Rendering Main Table ──────────────────────────────────
function renderReportTable() {
    const tableBody = document.getElementById("reportTableBody");

    if (!reportData.length) {
        tableBody.innerHTML = '<tr><td colspan="11" class="text-center text-muted">No checkpoint records found</td></tr>';
        return;
    }

    tableBody.innerHTML = reportData.map((item, index) => {
        const dateStr = item.inspection_date ? formatDate(item.inspection_date) : "-";
        return `
            <tr>
                <td>${index + 1}</td>
                <td><span class="fw-bold text-primary">${item.inspection_no || "-"}</span></td>
                <td>${dateStr}</td>
                <td>${item.shift || "-"}</td>
                <td>${item.plant || "-"}</td>
                <td>${item.department || "-"}</td>
                <td>${item.equipment || "-"}</td>
                <td>${item.sub_equipment || "-"}</td>
                <td>${item.checked_by || "-"}</td>
                <td><span class="badge bg-success">${item.status || "Completed"}</span></td>
                <td>
                    <button class="btn btn-primary btn-sm view-btn" data-id="${item.id}">
                        <i class="fa-solid fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `;
    }).join("");

    document.querySelectorAll(".view-btn").forEach((button) => {
        button.addEventListener("click", () => openInspectionDetails(button.dataset.id));
    });
}

// ─── Detail Modal ───────────────────────────────────────────
async function openInspectionDetails(headerId) {
    showSpinner();
    try {
        const headerInfo = reportData.find((entry) => Number(entry.id) === Number(headerId));
        if (!headerInfo) {
            showToast("Inspection header not found", "danger");
            return;
        }

        // Set header info inside modal
        document.getElementById("modalInspectionNo").textContent = headerInfo.inspection_no || "-";
        document.getElementById("modalInspectionDate").textContent = headerInfo.inspection_date ? formatDate(headerInfo.inspection_date) : "-";
        document.getElementById("modalShift").textContent = headerInfo.shift || "-";
        document.getElementById("modalPlant").textContent = headerInfo.plant || "-";
        document.getElementById("modalDepartment").textContent = headerInfo.department || "-";
        document.getElementById("modalEquipment").textContent = headerInfo.equipment || "-";
        document.getElementById("modalSubEquipment").textContent = headerInfo.sub_equipment || "-";
        document.getElementById("modalCheckedBy").textContent = headerInfo.checked_by || "-";
        document.getElementById("modalStatus").textContent = headerInfo.status || "Completed";

        // Fetch details
        const response = await fetch(`${API_BASE_URL}/checkpoint-report/${headerId}`);
        if (!response.ok) throw new Error("Failed to load details");
        
        const details = await response.json();
        renderDetailTable(details);

        new bootstrap.Modal(document.getElementById("viewModal")).show();
    } catch (error) {
        console.error("Failed to open inspection details:", error);
        showToast("Failed to load details", "danger");
    } finally {
        hideSpinner();
    }
}

function renderDetailTable(details) {
    const tableBody = document.getElementById("modalChecklistTableBody");
    if (!details || details.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="text-center text-muted">No checklist observations found</td></tr>';
        return;
    }

    tableBody.innerHTML = details.map((item, index) => {
        const resultClass = item.result === "PASS" ? "bg-success" : "bg-danger";
        const idealDisplay = getIdealDisplay(item);
        
        let imageDisplay = "-";
        if (item.image_path) {
            imageDisplay = `<img src="${API_BASE_URL}/${item.image_path}" class="thumbnail" data-full="${API_BASE_URL}/${item.image_path}" alt="observation image">`;
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${item.observation || "-"}</td>
                <td>${item.inspection_method || "-"}</td>
                <td>${idealDisplay}</td>
                <td>${item.parameter_value || "-"}</td>
                <td><span class="badge ${resultClass}">${item.result || "-"}</span></td>
                <td>${item.remark || "-"}</td>
                <td>${imageDisplay}</td>
            </tr>
        `;
    }).join("");

    // Add image click event
    tableBody.querySelectorAll(".thumbnail").forEach((img) => {
        img.addEventListener("click", () => {
            window.open(img.dataset.full, "_blank");
        });
    });
}

function getIdealDisplay(item) {
    if (!item.ideal_condition) return "-";
    const ideal = item.ideal_condition.toUpperCase();
    if (ideal === "YES") return "YES";
    if (ideal === "NO") return "NO";
    if (ideal === "VALUE") {
        return `${item.min_value} - ${item.max_value} ${item.uom || ""}`;
    }
    return item.ideal_condition;
}

// ─── Helpers ────────────────────────────────────────────────
function formatDate(dateStr) {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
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
    toastEl.classList.add(type === "success" ? "text-bg-success" : "text-bg-danger");
    new bootstrap.Toast(toastEl).show();
}
