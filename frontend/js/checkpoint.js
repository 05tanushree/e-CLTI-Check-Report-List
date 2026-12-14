/* ===========================================
   API
=========================================== */

const API_BASE_URL = "http://127.0.0.1:8000";

/* ===========================================
   Global Variables
=========================================== */

let equipmentData = [];

let checklistData = [];

let selectedFiles = {};

/* ===========================================
   Page Load
=========================================== */

document.addEventListener("DOMContentLoaded", () => {

    initializePage();

});

/* ===========================================
   Initialize
=========================================== */

function initializePage() {

    registerEvents();

    setCurrentDate();

    loadPlants();

    loadDepartments();

    loadEquipments();

}

/* ===========================================
   Register Events
=========================================== */

function registerEvents() {
    document.getElementById("plant").addEventListener("change", () => {
        onMasterContextChange();
        onFilterChange();
    });

    document.getElementById("department").addEventListener("change", () => {
        onMasterContextChange();
        onFilterChange();
    });

    document.getElementById("equipment").addEventListener("change", () => {
        onEquipmentChange();
        onFilterChange();
    });

    document.getElementById("subEquipment").addEventListener("change", onFilterChange);
    document.getElementById("date").addEventListener("change", onFilterChange);
    document.getElementById("shift").addEventListener("change", onFilterChange);

    document
        .getElementById("saveInspectionBtn")
        .addEventListener("click", submitChecklist);
}

function onFilterChange() {
    const plant = document.getElementById("plant").value;
    const department = document.getElementById("department").value;
    const equipment = document.getElementById("equipment").value;
    const subEquipment = document.getElementById("subEquipment").value;

    if (plant && department && equipment && subEquipment) {
        loadChecklist();
    } else {
        clearChecklist();
    }
}

function onMasterContextChange() {
    loadFilteredEquipments();
    clearChecklist();
}

function onEquipmentChange() {
    loadSubEquipments();
    clearChecklist();
}

function clearChecklist() {
    checklistData = [];
    document.getElementById("checkpointTableBody").innerHTML = "";
}

/* ===========================================
   Current Date
=========================================== */

function setCurrentDate() {

    const today = new Date();

    document.getElementById("date").value =
        today.toISOString().split("T")[0];

}

/* ===========================================
   Load Plants
=========================================== */

async function loadPlants() {

    const dropdown = document.getElementById("plant");

    dropdown.innerHTML = `
        <option value="">Select Plant</option>
    `;

    try {

        const response = await fetch(
            `${API_BASE_URL}/plants`
        );

        const plants = await response.json();

        plants.forEach(plant => {

            dropdown.innerHTML += `
                <option value="${plant.plant_name}">
                    ${plant.plant_name}
                </option>
            `;

        });

    }

    catch (error) {

        console.error(error);

    }

}

/* ===========================================
   Load Departments
=========================================== */

async function loadDepartments() {

    const dropdown = document.getElementById("department");

    dropdown.innerHTML = `
        <option value="">Select Department</option>
    `;

    try {

        const response = await fetch(
            `${API_BASE_URL}/departments`
        );

        const departments = await response.json();

        departments.forEach(item => {

            dropdown.innerHTML += `
                <option value="${item.department_name}">
                    ${item.department_name}
                </option>
            `;

        });

    }

    catch (error) {

        console.error(error);

    }

}

/* ===========================================
   Load Equipments
=========================================== */

async function loadEquipments() {

    const dropdown = document.getElementById("equipment");

    dropdown.innerHTML = `
        <option value="">Select Equipment</option>
    `;

    try {

        const response = await fetch(
            `${API_BASE_URL}/equipment`
        );

        equipmentData = await response.json();
        const uniqueEquipments = [...new Set(equipmentData.map(item => item.equipment).filter(Boolean))];
        uniqueEquipments.forEach(name => {
            dropdown.innerHTML += `
                <option value="${name}">
                    ${name}
                </option>
            `;
        });

    }

    catch (error) {

        console.error("Equipment Error:", error);

    }

}

/* ===========================================
   Load Filtered Equipments
=========================================== */

function loadFilteredEquipments() {

    const plant =
        document.getElementById("plant").value;

    const department =
        document.getElementById("department").value;

    const dropdown =
        document.getElementById("equipment");

    dropdown.innerHTML = `
        <option value="">
            Select Equipment
        </option>
    `;

    document.getElementById("subEquipment").innerHTML = `
        <option value="">
            Select Sub Equipment
        </option>
    `;

    if (!plant || !department) {

        return;

    }

    const equipments = [

        ...new Set(

            equipmentData

                .filter(item =>

                    item.plant === plant &&

                    item.department === department

                )

                .map(item => item.equipment)

        )

    ];

    equipments.forEach(item => {

        dropdown.innerHTML += `

            <option value="${item}">

                ${item}

            </option>

        `;

    });

}

/* ===========================================
   Load Sub Equipment
=========================================== */

function loadSubEquipments() {

    const plant =
        document.getElementById("plant").value;

    const department =
        document.getElementById("department").value;

    const equipment =
        document.getElementById("equipment").value;

    const dropdown =
        document.getElementById("subEquipment");

    dropdown.innerHTML = `
        <option value="">
            Select Sub Equipment
        </option>
    `;

    if (!plant || !department || !equipment) {
        return;
    }

    const subEquipments = equipmentData.filter(

        item =>
            item.plant === plant &&
            item.department === department &&
            item.equipment === equipment

    );

    const unique = [

    ...new Set(

        subEquipments.map(

            item => item.sub_equipment

        )

    )

];

unique.forEach(name=>{

    dropdown.innerHTML += `

        <option value="${name}">

            ${name}

        </option>

    `;

});

}

/* ===========================================
   Load Checklist
=========================================== */

async function loadChecklist() {

    const plant =
        document.getElementById("plant").value;

    const department =
        document.getElementById("department").value;

    const equipment =
        document.getElementById("equipment").value;

    const subEquipment =
        document.getElementById("subEquipment").value;

    console.log({
        plant,
        department,
        equipment,
        subEquipment
    });

    if (
        !plant ||
        !department ||
        !equipment ||
        !subEquipment
    ) {

        return;

    }

    showSpinner();

    try {

        const response = await fetch(

`${API_BASE_URL}/checkpoint?plant=${encodeURIComponent(plant)}&department=${encodeURIComponent(department)}&equipment=${encodeURIComponent(equipment)}&sub_equipment=${encodeURIComponent(subEquipment)}`

);

const data = await response.json();

console.log("API returned", data.length, "records");
console.log(data);

checklistData = data;

renderChecklist();

    }

    catch(error){

        console.error(error);

        showToast(
            "Failed to load checklist",
            "danger"
        );

    }

    finally{

        hideSpinner();

    }

}

function getHeaderFormValues() {
    return {
        inspection_date: document.getElementById("date").value,
        shift: document.getElementById("shift").value,
        plant: document.getElementById("plant").value,
        department: document.getElementById("department").value,
        equipment: document.getElementById("equipment").value,
        sub_equipment: document.getElementById("subEquipment").value
    };
}

function validateHeaderForm() {
    const form = getHeaderFormValues();
    if (
        !form.inspection_date ||
        !form.shift ||
        !form.plant ||
        !form.department ||
        !form.equipment ||
        !form.sub_equipment
    ) {
        showToast("Please select date, shift, plant, department, equipment and sub equipment.", "danger");
        return false;
    }
    return true;
}

/* ===========================================
   Render Checklist
=========================================== */

function renderChecklist(){

    const tbody =
        document.getElementById("checkpointTableBody");

    tbody.innerHTML = "";

    if(checklistData.length===0){

        tbody.innerHTML=`

            <tr>

                <td
                    colspan="6"
                    class="text-center">

                    No Checkpoints Found

                </td>

            </tr>

        `;

        return;

    }

    checklistData.forEach((item,index)=>{

        tbody.innerHTML += `

        <tr>

            <td>

                ${index+1}

            </td>

            <td>

                ${item.observation}

            </td>

            <td>

                ${
                    item.ideal_condition.toUpperCase() === "VALUE"

                    ? `${item.min_value} - ${item.max_value} ${item.uom}`

                    : item.ideal_condition
                }

            </td>

            <td>

                ${renderParameterField(item,index)}

            </td>

            <td>
                <div class="input-group">
                    <input
                        type="text"
                        class="form-control remark-input"
                        id="remark${index}"
                        placeholder="Write a remark...">
                    <button 
                        type="button" 
                        class="btn btn-outline-secondary mic-btn" 
                        id="mic-btn-${index}" 
                        onclick="toggleVoiceInput(${index})"
                        title="Record voice remark"
                        style="min-width: unset; width: 36px; height: 34px;">
                        <i class="fa-solid fa-microphone"></i>
                    </button>
                </div>
            </td>

            <td>

                <input
                    type="file"
                    class="form-control"
                    accept="image/*"
                    id="image${index}">

            </td>

        </tr>

        `;

    });

}

/* ===========================================
   Parameter Control
=========================================== */

function renderParameterField(item,index){

    if(item.ideal_condition.toUpperCase()==="VALUE"){

        return `

            <input

                type="number"

                class="form-control parameter-input"

                id="parameter${index}">

        `;

    }

    return `

        <select

            class="form-select parameter-select"

            id="parameter${index}">

            <option value="">Select</option>

            <option value="Yes">

                Yes

            </option>

            <option value="No">

                No

            </option>

        </select>

    `;

}

/* ===========================================
   Submit Checklist
=========================================== */

async function submitChecklist() {

    if (!validateHeaderForm()) {
        return;
    }

    if (checklistData.length === 0) {

        showToast(
            "No checklist found.",
            "danger"
        );

        return;

    }

    const selectedHeader = getHeaderFormValues();
    const header = {

        inspection_date: selectedHeader.inspection_date,

        shift: selectedHeader.shift,

        plant: selectedHeader.plant,

        department: selectedHeader.department,

        equipment: selectedHeader.equipment,

        sub_equipment: selectedHeader.sub_equipment,

        checked_by: (() => {
            try {
                const u = JSON.parse(localStorage.getItem("currentUser"));
                return u ? u.username : "Admin";
            } catch(e) {
                return "Admin";
            }
        })(),

        details: []

    };

    for (let i = 0; i < checklistData.length; i++) {

        const checkpoint = checklistData[i];

        const parameter =
            document.getElementById(
                `parameter${i}`
            ).value;

        console.log(
            `Row ${i}`,
            checkpoint.observation,
            checkpoint.ideal_condition,
            parameter
        );

            if (parameter === "") {

    showToast(

        "Please fill all inspection values.",

        "danger"

    );

    return;

}

        const remark =
    document.getElementById(
        `remark${i}`
    ).value.trim();

        const imageInput = document.getElementById(`image${i}`);
        const image = imageInput && imageInput.files && imageInput.files.length > 0 ? imageInput.files[0] : null;

let imagePath = "";

try {

    imagePath = await uploadImage(image);

}

catch (error) {

    console.error("Image Upload Error:", error);

    showToast(
        "Image upload failed.",
        "danger"
    );

    return;

}

const result =
    calculateResult(
        checkpoint,
        parameter
    );

        header.details.push({

            checkpoint_id:
                checkpoint.id,

            observation:
                checkpoint.observation,

            inspection_method:
                checkpoint.inspection_method,

            ideal_condition:
                checkpoint.ideal_condition,

            min_value:
                checkpoint.min_value,

            max_value:
                checkpoint.max_value,

            uom:
                checkpoint.uom,

            parameter_value:
                parameter,

            result:
                result,

            remark:
                remark,

            image_path:
                imagePath

        });

    }

    console.log("HEADER PAYLOAD");
console.log(header);
console.log("DETAILS COUNT =", header.details.length);
console.log(header.details);

    await saveInspection(header);

}

/* ===========================================
   PASS / FAIL
=========================================== */

function calculateResult(checkpoint, parameter) {

    const ideal = (checkpoint.ideal_condition || "").trim().toLowerCase();
    const actual = (parameter || "").trim().toLowerCase();

    if (ideal === "yes") {

        return actual === "yes"
            ? "PASS"
            : "FAIL";

    }

    if (ideal === "no") {

        return actual === "no"
            ? "PASS"
            : "FAIL";

    }

    if (ideal === "value") {

        const value = Number(parameter);

        return (
            value >= checkpoint.min_value &&
            value <= checkpoint.max_value
        )
            ? "PASS"
            : "FAIL";

    }

    return "FAIL";

}

/* ===========================================
   Reset
=========================================== */

function resetForm() {

    document
        .getElementById("checkpointTableBody")
        .innerHTML = "";

    // Reset today's date
    setCurrentDate();

    document
        .getElementById("shift")
        .selectedIndex = 0;

    document
        .getElementById("plant")
        .selectedIndex = 0;

    document
        .getElementById("department")
        .selectedIndex = 0;

    document
        .getElementById("equipment")
        .selectedIndex = 0;

    document
        .getElementById("subEquipment")
        .innerHTML = `
            <option value="">
                Select Sub Equipment
            </option>
        `;

    checklistData = [];

    document
        .getElementById("equipment")
        .innerHTML = `
            <option value="">
                Select Equipment
            </option>
        `;

    loadFilteredEquipments();
    clearChecklist();

}

/* ===========================================
   Spinner
=========================================== */

function showSpinner(){

    document
        .getElementById("loadingSpinner")
        .classList
        .remove("d-none");

}

function hideSpinner(){

    document
        .getElementById("loadingSpinner")
        .classList
        .add("d-none");

}

/* ===========================================
   Toast
=========================================== */

function showToast(

    message,

    type="success"

){

    const toastEl =
        document.getElementById(
            "liveToast"
        );

    const toastBody =
        document.getElementById(
            "toastMessage"
        );

    toastBody.innerHTML =
        message;

    toastEl.classList.remove(

        "text-bg-success",

        "text-bg-danger"

    );

    toastEl.classList.add(

        type==="success"

        ? "text-bg-success"

        : "text-bg-danger"

    );

    const toast =
        new bootstrap.Toast(
            toastEl
        );

    toast.show();

}

/* ===========================================
   Save Inspection
=========================================== */

async function saveInspection(header) {

    showSpinner();

    try {

        const response = await fetch(

            `${API_BASE_URL}/checkpoint-header`,

            {

                method: "POST",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(header)

            }

        );

        const data = await response.json();

        if (response.ok) {

            const inspectionNo = data?.inspection_no
                ? ` (Inspection No: ${data.inspection_no})`
                : "";

            showToast(
                `Inspection Saved Successfully${inspectionNo}`
            );

            console.log(data);

            resetForm();

        }

        else {

            if (Array.isArray(data.detail)) {

                showToast(

                    data.detail
                        .map(e => e.msg)
                        .join(", "),

                    "danger"

                );

            }

            else {

                showToast(
                    data.detail,
                    "danger"
                );

            }

        }

    }

    catch (error) {

        console.error(error);

        showToast(
            "Server Error",
            "danger"
        );

    }

    finally {

        hideSpinner();

    }

}

async function uploadImage(file) {

    if (!file) return "";

    const formData = new FormData();

    formData.append(
        "file",
        file
    );

    const response = await fetch(

        `${API_BASE_URL}/upload-image`,

        {

            method: "POST",

            body: formData

        }

    );

    if (!response.ok) {

        throw new Error(
            "Image upload failed"
        );

    }

    const data = await response.json();

    return data.image_path;

}

/* ===========================================
   Voice / Speech Input for Remarks
   =========================================== */
let activeRecognition = null;
let activeIndex = null;

function toggleVoiceInput(index) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        showToast("Speech recognition is not supported in this browser. Please use Chrome or Edge.", "danger");
        return;
    }

    const micBtn = document.getElementById(`mic-btn-${index}`);
    const remarkInput = document.getElementById(`remark${index}`);
    const icon = micBtn.querySelector("i");

    if (activeRecognition && activeIndex === index) {
        activeRecognition.stop();
        return;
    }

    if (activeRecognition) {
        activeRecognition.stop();
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'en-IN'; // Default to Indian English / English
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        activeRecognition = recognition;
        activeIndex = index;
        micBtn.classList.remove("btn-outline-secondary");
        micBtn.classList.add("btn-danger", "mic-active");
        icon.classList.remove("fa-microphone");
        icon.classList.add("fa-microphone-slash");
        remarkInput.placeholder = "Listening... Speak now...";
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        remarkInput.value = transcript;
        showToast("Speech captured successfully!");
    };

    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
            showToast("Microphone permission denied. Please allow mic access in your browser settings.", "danger");
        } else {
            showToast("Voice capture error: " + event.error, "danger");
        }
    };

    recognition.onend = () => {
        activeRecognition = null;
        activeIndex = null;
        micBtn.classList.remove("btn-danger", "mic-active");
        micBtn.classList.add("btn-outline-secondary");
        icon.classList.remove("fa-microphone-slash");
        icon.classList.add("fa-microphone");
        remarkInput.placeholder = "Write a remark...";
    };

    recognition.start();
}