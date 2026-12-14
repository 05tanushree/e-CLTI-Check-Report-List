const API_BASE_URL = "http://127.0.0.1:8000";

document.addEventListener("DOMContentLoaded", () => {
    initializeLoginPage();
});

function initializeLoginPage() {
    const loginForm = document.getElementById("loginForm");
    const togglePasswordBtn = document.getElementById("togglePasswordBtn");
    const passwordInput = document.getElementById("password");
    
    // Toggle Password Visibility
    if (togglePasswordBtn && passwordInput) {
        togglePasswordBtn.addEventListener("click", () => {
            const isPassword = passwordInput.type === "password";
            passwordInput.type = isPassword ? "text" : "password";
            
            // Toggle icon
            const icon = togglePasswordBtn.querySelector("i");
            if (icon) {
                if (isPassword) {
                    icon.classList.remove("fa-eye");
                    icon.classList.add("fa-eye-slash");
                } else {
                    icon.classList.remove("fa-eye-slash");
                    icon.classList.add("fa-eye");
                }
            }
        });
    }

    // Form Submission
    if (loginForm) {
        loginForm.addEventListener("submit", handleLogin);
    }
}

async function handleLogin(event) {
    event.preventDefault();
    
    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");
    const submitBtn = document.getElementById("submitBtn");
    const errorAlert = document.getElementById("errorAlert");
    const errorMessage = document.getElementById("errorMessage");
    
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    
    if (!username || !password) {
        showError("Please fill in all fields.");
        return;
    }
    
    // Set loading state
    setLoading(true);
    hideError();
    
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Store user info in localStorage
            localStorage.setItem("currentUser", JSON.stringify(data));
            localStorage.setItem("user", JSON.stringify(data));
            
            // Redirect to Dashboard
            window.location.href = "dashboard.html";
        } else {
            // Authentication failed
            showError(data.detail || "Incorrect username or password.");
        }
    } catch (error) {
        console.error("Login connection error:", error);
        showError("Unable to connect to the server. Please check if the backend is running.");
    } finally {
        setLoading(false);
    }
}

function setLoading(isLoading) {
    const submitBtn = document.getElementById("submitBtn");
    if (!submitBtn) return;
    
    const btnText = submitBtn.querySelector(".btn-text");
    const btnSpinner = submitBtn.querySelector(".btn-spinner");
    
    if (isLoading) {
        submitBtn.disabled = true;
        if (btnText) btnText.style.opacity = "0.5";
        if (btnSpinner) btnSpinner.classList.remove("d-none");
    } else {
        submitBtn.disabled = false;
        if (btnText) btnText.style.opacity = "1";
        if (btnSpinner) btnSpinner.classList.add("d-none");
    }
}

function showError(message) {
    const errorAlert = document.getElementById("errorAlert");
    const errorMessage = document.getElementById("errorMessage");
    
    if (errorAlert && errorMessage) {
        errorMessage.textContent = message;
        errorAlert.classList.remove("d-none");
        
        // Dynamic wiggle animation on error
        errorAlert.style.animation = 'none';
        errorAlert.offsetHeight; // trigger reflow
        errorAlert.style.animation = 'wiggle 0.4s ease-in-out';
    }
}

function hideError() {
    const errorAlert = document.getElementById("errorAlert");
    if (errorAlert) {
        errorAlert.classList.add("d-none");
    }
}

// Inline animation helper stylesheet
const style = document.createElement('style');
style.textContent = `
@keyframes wiggle {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-8px); }
    75% { transform: translateX(8px); }
}
`;
document.head.appendChild(style);
