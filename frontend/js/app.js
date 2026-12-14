// Immediate check for authentication and authorization (RBAC)
(function () {
    const currentUserStr = localStorage.getItem("currentUser");
    const isLoginPage = window.location.pathname.endsWith("login.html");

    if (!currentUserStr) {
        if (!isLoginPage) {
            // Hide document element to avoid flashing restricted content
            document.documentElement.style.display = "none";
            
            // Resolve relative path to login page
            const pathParts = window.location.pathname.split("/");
            if (pathParts.includes("pages")) {
                window.location.href = "login.html";
            } else {
                window.location.href = "pages/login.html";
            }
        }
    } else {
        if (isLoginPage) {
            window.location.href = "dashboard.html";
        } else {
            const user = JSON.parse(currentUserStr);
            const role = user.role ? user.role.toLowerCase() : "";
            const isAdmin = role === "administrator" || role === "admin";

            const restrictedPages = [
                "checkpoint-master.html",
                "equipment-master.html",
                "user-master.html",
                "exception-report.html",
                "exception-assignment.html"
            ];

            const currentPage = window.location.pathname.split("/").pop();

            if (restrictedPages.includes(currentPage) && !isAdmin) {
                document.documentElement.style.display = "none";
                window.location.href = "dashboard.html";
            }
        }
    }
})();

// Load HTML component
async function loadComponent(id, file) {
    try {
        // Resolve correct path for component based on current directory
        const prefix = window.location.pathname.includes("/pages/") ? "../components/" : "components/";
        const response = await fetch(prefix + file);

        if (!response.ok) {
            throw new Error("Cannot load " + file);
        }

        const html = await response.text();
        document.getElementById(id).innerHTML = html;

    } catch (err) {
        console.error(err);
    }
}

async function initApp() {
    const currentUserStr = localStorage.getItem("currentUser");
    const user = currentUserStr ? JSON.parse(currentUserStr) : null;
    const isLoginPage = window.location.pathname.endsWith("login.html");

    if (isLoginPage) {
        return; // No need to load sidebar/navbar on login page
    }

    // Load Sidebar
    if (document.getElementById("sidebar-container")) {
        await loadComponent("sidebar-container", "sidebar.html");
        
        // Hide Master menu for non-admins
        if (user) {
            const role = user.role ? user.role.toLowerCase() : "";
            const isAdmin = role === "administrator" || role === "admin";
            if (!isAdmin) {
                const masterMenu = document.getElementById("master-menu");
                if (masterMenu) {
                    masterMenu.remove();
                }
                const exceptionReportItem = document.getElementById("exception-report-item");
                if (exceptionReportItem) {
                    exceptionReportItem.remove();
                }
                const exceptionAssignItem = document.getElementById("exception-assign-item");
                if (exceptionAssignItem) {
                    exceptionAssignItem.remove();
                }
            }
        }
    }

    // Load Navbar
    if (document.getElementById("header-container") || document.getElementById("navbar-container")) {
        const containerId = document.getElementById("header-container") ? "header-container" : "navbar-container";
        await loadComponent(containerId, "navbar.html");
        
        // Dynamicize Navbar profile & Logout handler
        if (user) {
            const navUsername = document.getElementById("nav-username");
            const navFullname = document.getElementById("nav-fullname");
            const navRole = document.getElementById("nav-role");
            const logoutBtn = document.getElementById("logout-btn");
            
            if (navUsername) navUsername.textContent = user.username;
            if (navFullname) navFullname.textContent = user.username;
            if (navRole) navRole.textContent = user.role;
            
            if (logoutBtn) {
                logoutBtn.addEventListener("click", (e) => {
                    e.preventDefault();
                    localStorage.removeItem("currentUser");
                    localStorage.removeItem("user");
                    
                    const pathParts = window.location.pathname.split("/");
                    if (pathParts.includes("pages")) {
                        window.location.href = "login.html";
                    } else {
                        window.location.href = "pages/login.html";
                    }
                });
            }
        }
    }

    // ===========================
    // Sidebar Toggle
    // ===========================
    const menuBtn = document.getElementById("menu-btn");
    const sidebar = document.getElementById("sidebar");
    const sidebarContainer = document.getElementById("sidebar-container");

    if (menuBtn && sidebar) {
        menuBtn.addEventListener("click", function () {
            sidebar.classList.toggle("collapsed");
            if (sidebarContainer) {
                sidebarContainer.classList.toggle("collapsed");
            }
        });
    }

    // ===========================
    // Mobile Sidebar Toggle
    // ===========================
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
    const sidebarOverlay = document.getElementById("sidebar-overlay");

    function openMobileSidebar() {
        if (sidebar) sidebar.classList.add("mobile-open");
        if (sidebarOverlay) sidebarOverlay.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeMobileSidebar() {
        if (sidebar) sidebar.classList.remove("mobile-open");
        if (sidebarOverlay) sidebarOverlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener("click", openMobileSidebar);
    }

    if (sidebarCloseBtn) {
        sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener("click", closeMobileSidebar);
    }

    // Close sidebar when a menu item is clicked on mobile
    document.querySelectorAll(".menu-item > a").forEach(function (link) {
        link.addEventListener("click", function () {
            if (window.innerWidth <= 768) {
                closeMobileSidebar();
            }
        });
    });

    // ===========================
    // Submenu Open / Close
    // ===========================
    const submenus = document.querySelectorAll(".has-submenu");

    submenus.forEach(function (menu) {
        const menuLink = menu.querySelector(".menu-link");
        if (menuLink) {
            menuLink.addEventListener("click", function (e) {
                e.preventDefault();
                menu.classList.toggle("open");
            });
        }
    });
}

if (document.readyState === "complete" || document.readyState === "interactive") {
    initApp();
} else {
    window.addEventListener("DOMContentLoaded", initApp);
}