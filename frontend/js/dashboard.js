const API_BASE_URL = "http://127.0.0.1:8000";

let currentCategory = "";
let currentDetails = [];

if (document.readyState === "complete" || document.readyState === "interactive") {
    initializeDashboard();
} else {
    document.addEventListener("DOMContentLoaded", () => {
        initializeDashboard();
    });
}

function initializeDashboard() {
    loadStats();
    registerDashboardEvents();
}

// 1. Load KPI Counts on Load
async function loadStats() {
    showSpinner();
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard-stats`);
        if (!response.ok) {
            throw new Error("Failed to load statistics");
        }
        const stats = await response.json();
        
        // Update HTML counters
        document.getElementById("count-total").textContent = stats.total_entry ?? 0;
        document.getElementById("count-exception").textContent = stats.exception_report ?? 0;
        document.getElementById("count-successful").textContent = stats.successful ?? 0;
        document.getElementById("count-assigned").textContent = stats.assigned ?? 0;
        document.getElementById("count-open").textContent = stats.exception_open ?? 0;
        document.getElementById("count-closed").textContent = stats.exception_closed ?? 0;
        document.getElementById("count-sap").textContent = stats.exception_posted_to_sap ?? 0;
        
    } catch (error) {
        console.error("Dashboard stats error:", error);
    } finally {
        hideSpinner();
    }
}

function registerDashboardEvents() {
    // Search filter input
    const searchInput = document.getElementById("details-search");
    if (searchInput) {
        searchInput.addEventListener("input", filterDetails);
    }
}

// 2. Select KPI Card Action
async function selectKpi(category) {
    if (currentCategory === category) {
        // If clicked again, close/toggle the detail panel
        closeDetails();
        return;
    }
    
    currentCategory = category;
    
    // Clear active class from all cards
    document.querySelectorAll(".kpi-card").forEach(card => {
        card.classList.remove("active-kpi");
    });
    
    // Highlight selected card
    const selectedCard = document.getElementById(`card-${category}`);
    if (selectedCard) {
        selectedCard.classList.add("active-kpi");
    }
    
    // Update Title text
    const titleElement = document.getElementById("details-title");
    const subtitleElement = document.getElementById("details-subtitle");
    
    const titles = {
        total: "Total Entry List",
        exception: "Exception Report (Failed Checkpoints)",
        successful: "Successful Checklist (Passed Checkpoints)",
        assigned: "Assigned Exceptions list",
        open: "Open Exception Details (Pending Resolution)",
        closed: "Closed Exception Details (Resolved)",
        sap: "Exceptions Posted to SAP"
    };
    
    const subtitles = {
        total: "Detailed overview of all checklists recorded in the system.",
        exception: "Breakdown of inspections with result FAIL requiring assignment or review.",
        successful: "Breakdown of inspections that passed successfully.",
        assigned: "Exceptions that are currently assigned to a maintenance operator.",
        open: "Pending exceptions awaiting troubleshooting, closure, or SAP posting.",
        closed: "Closed exceptions indicating completed work.",
        sap: "Exceptions successfully posted to SAP with notification numbers."
    };
    
    if (titleElement) titleElement.textContent = titles[category] || "Detail List";
    if (subtitleElement) subtitleElement.textContent = subtitles[category] || "";
    
    // Fetch details
    await fetchDetails();
}

function closeDetails() {
    currentCategory = "";
    currentDetails = [];
    document.querySelectorAll(".kpi-card").forEach(card => {
        card.classList.remove("active-kpi");
    });
    document.getElementById("details-section").classList.add("d-none");
}

async function fetchDetails() {
    if (!currentCategory) return;
    
    showSpinner();
    try {
        const response = await fetch(`${API_BASE_URL}/dashboard-details?category=${currentCategory}`);
        if (!response.ok) {
            throw new Error("Failed to load details");
        }
        
        currentDetails = await response.json();
        
        // Show details container
        document.getElementById("details-section").classList.remove("d-none");
        
        // Clear search text
        document.getElementById("details-search").value = "";
        
        // Render headers and records
        renderHeaders();
        renderRows(currentDetails);
        
        // Scroll to details section smoothly
        document.getElementById("details-section").scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
    } catch (error) {
        console.error("Dashboard details error:", error);
    } finally {
        hideSpinner();
    }
}

function refreshDetails() {
    fetchDetails();
    loadStats();
}

// 3. Render Table Headers dynamically
function renderHeaders() {
    const theadRow = document.getElementById("details-thead-row");
    if (!theadRow) return;
    
    const defaultHeaders = [
        '<th width="60">S.No</th>',
        '<th>Inspection No</th>',
        '<th>Date</th>',
        '<th>Equipment (Dept)</th>',
        '<th>Observation</th>',
        '<th>Target / Ideal</th>',
        '<th>Actual Value</th>',
        '<th>Result</th>',
        '<th>Remark</th>',
        '<th>Image</th>',
        '<th>Status</th>',
        '<th>Operator</th>'
    ];
    
    theadRow.innerHTML = defaultHeaders.join("");
}

// 4. Render Table Rows
function renderRows(data) {
    const tbody = document.getElementById("details-tbody");
    const emptyMsg = document.getElementById("details-empty");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    if (data.length === 0) {
        emptyMsg.classList.remove("d-none");
        return;
    }
    
    emptyMsg.classList.add("d-none");
    
    data.forEach((item, index) => {
        const dateStr = item.inspection_date ? new Date(item.inspection_date).toLocaleDateString('en-GB') : "-";
        
        // Result Badge
        const normalizedResult = (item.result || "").trim().toUpperCase();
        let resultBadge = '<span class="text-muted small">-</span>';
        if (normalizedResult === "PASS") {
            resultBadge = '<span class="badge-pass"><i class="fa-solid fa-circle-check me-1"></i>PASS</span>';
        } else if (normalizedResult === "FAIL") {
            resultBadge = '<span class="badge-fail"><i class="fa-solid fa-circle-xmark me-1"></i>FAIL</span>';
        }
            
        // Status Badge
        let statusBadge = '<span class="badge-pending">Pending</span>';
        if (item.status === "Closed") {
            statusBadge = '<span class="badge-closed">Closed</span>';
        } else if (item.status === "Completed") {
            statusBadge = '<span class="badge-pass">Completed</span>';
        } else if (item.status === "Posted To SAP") {
            statusBadge = '<span class="badge-pass">Posted To SAP</span>';
        }
            
        // Image Thumbnail
        const imageHtml = item.image_path 
            ? `<img src="${API_BASE_URL}/${item.image_path}" class="thumbnail" onclick="window.open('${API_BASE_URL}/${item.image_path}', '_blank')" alt="remark image">` 
            : "-";
            
        const operatorStr = item.assigned_operator_name || '<span class="text-muted small">Not Assigned</span>';
        const remarkStr = item.remark || '<span class="text-muted small">-</span>';
        const shiftStr = item.shift ? ` (Shift ${item.shift})` : "";
        
        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>
                    <div class="fw-bold">${item.inspection_no || "-"}</div>
                    <small class="text-muted">Checked by: ${item.checked_by || "Admin"}</small>
                </td>
                <td>
                    <div>${dateStr}</div>
                    <small class="text-muted">${shiftStr}</small>
                </td>
                <td>
                    <div class="fw-bold">${item.equipment || "-"}</div>
                    <small class="text-muted">${item.department || "-"} | ${item.plant || "-"}</small>
                </td>
                <td>${item.observation || "-"}</td>
                <td>${item.ideal_condition || "-"}</td>
                <td>${item.parameter_value || "-"}</td>
                <td>${resultBadge}</td>
                <td>${remarkStr}</td>
                <td class="text-center">${imageHtml}</td>
                <td>${statusBadge}</td>
                <td>${operatorStr}</td>
            </tr>
        `;
    });
}

// 5. Filter Details (Search bar input)
function filterDetails() {
    const query = document.getElementById("details-search").value.toLowerCase().trim();
    if (!query) {
        renderRows(currentDetails);
        return;
    }
    
    const filtered = currentDetails.filter(item => {
        const inspectionNo = (item.inspection_no || "").toLowerCase();
        const equipment = (item.equipment || "").toLowerCase();
        const department = (item.department || "").toLowerCase();
        const observation = (item.observation || "").toLowerCase();
        const remark = (item.remark || "").toLowerCase();
        const checkedBy = (item.checked_by || "").toLowerCase();
        const operator = (item.assigned_operator_name || "").toLowerCase();
        const result = (item.result || "").toLowerCase();
        const plant = (item.plant || "").toLowerCase();
        
        return inspectionNo.includes(query) ||
               equipment.includes(query) ||
               department.includes(query) ||
               observation.includes(query) ||
               remark.includes(query) ||
               checkedBy.includes(query) ||
               operator.includes(query) ||
               result.includes(query) ||
               plant.includes(query);
    });
    
    renderRows(filtered);
}

// Loading Spinner Helpers
function showSpinner() {
    const spinner = document.getElementById("loadingSpinner");
    if (spinner) spinner.classList.remove("d-none");
}

function hideSpinner() {
    const spinner = document.getElementById("loadingSpinner");
    if (spinner) spinner.classList.add("d-none");
}
