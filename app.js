// Fiber Cable Complaint Management System App Logic

// Global Session Variables
let currentUser = null;
let currentActivePanel = "";

// Database Initializer
function initDatabase() {
    if (!localStorage.getItem("fccms_users")) {
        localStorage.setItem("fccms_users", JSON.stringify(window.defaultUsers));
    }
    if (!localStorage.getItem("fccms_categories")) {
        localStorage.setItem("fccms_categories", JSON.stringify(window.defaultCategories));
    }
    if (!localStorage.getItem("fccms_complaints")) {
        localStorage.setItem("fccms_complaints", JSON.stringify(window.defaultComplaints));
    }
    
    // Set Theme
    const storedTheme = localStorage.getItem("fccms_theme") || "light";
    if (storedTheme === "dark") {
        document.body.classList.add("dark-theme");
        updateThemeToggles(true);
    } else {
        document.body.classList.remove("dark-theme");
        updateThemeToggles(false);
    }
}

// Database Getters & Setters
function getUsers() {
    return JSON.parse(localStorage.getItem("fccms_users")) || [];
}
function saveUsers(users) {
    localStorage.setItem("fccms_users", JSON.stringify(users));
}
function getCategories() {
    return JSON.parse(localStorage.getItem("fccms_categories")) || [];
}
function saveCategories(cats) {
    localStorage.setItem("fccms_categories", JSON.stringify(cats));
}
function getComplaints() {
    return JSON.parse(localStorage.getItem("fccms_complaints")) || [];
}
function saveComplaints(complaints) {
    localStorage.setItem("fccms_complaints", JSON.stringify(complaints));
}

// -----------------------------------------------------------------
//                         UI UTILITIES
// -----------------------------------------------------------------

// Show Toast Alert Notification
function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "&#8505;"; // Info
    if (type === "success") icon = "&#10004;";
    if (type === "error") icon = "&#9888;";
    if (type === "warning") icon = "&#9993;";
    
    toast.innerHTML = `<span style="font-size:18px;">${icon}</span><span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(50px)";
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Switch between Visitor Landing Page and Inner Portal
function setView(view) {
    const visitorView = document.getElementById("view-visitor");
    const dashboardView = document.getElementById("view-dashboard");
    
    if (view === "visitor") {
        visitorView.classList.remove("hidden");
        dashboardView.classList.add("hidden");
        document.getElementById("dev-btn-visitor").classList.add("active");
        // Remove active class from other dev switcher buttons
        document.querySelectorAll(".dev-switcher .dev-btn").forEach(btn => {
            if (btn.id !== "dev-btn-visitor") btn.classList.remove("active");
        });
    } else {
        visitorView.classList.add("hidden");
        dashboardView.classList.remove("hidden");
    }
}

// Navigate to sub panels in the portal
function navigateToPanel(panelId) {
    // Hide all panel sections
    document.querySelectorAll(".panel-section").forEach(p => p.classList.add("hidden"));
    
    // Show active panel
    const target = document.getElementById(`panel-${panelId}`);
    if (target) {
        target.classList.remove("hidden");
        currentActivePanel = panelId;
    }
    
    // Update menu highlight
    document.querySelectorAll(".sidebar-menu .menu-item").forEach(item => {
        if (item.getAttribute("data-target") === panelId) {
            item.classList.add("active");
        } else {
            item.classList.remove("active");
        }
    });

    // Populate panel-specific contents dynamically on entry
    triggerPanelDataLoad(panelId);
}

// Handle dynamic view data loading
function triggerPanelDataLoad(panelId) {
    // Set titles
    const headerTitle = document.getElementById("content-header-title");
    const headerSubtitle = document.getElementById("content-header-subtitle");
    
    if (currentUser.role === "customer") {
        if (panelId === "customer-home") {
            headerTitle.innerText = "Welcome, " + currentUser.name;
            headerSubtitle.innerText = "Check connection health and pending tickets.";
            renderCustomerHome();
        } else if (panelId === "customer-lodge") {
            headerTitle.innerText = "Submit Service Ticket";
            headerSubtitle.innerText = "Briefly explain the issue for our technicians.";
            populateComplaintCategoriesDropdown();
        } else if (panelId === "customer-profile") {
            headerTitle.innerText = "Account Settings";
            headerSubtitle.innerText = "Keep your installation info and phone contact updated.";
            populateProfileForm();
        }
    } else if (currentUser.role === "admin") {
        if (panelId === "admin-home") {
            headerTitle.innerText = "Operations Dashboard";
            headerSubtitle.innerText = "System metrics, category counts, and urgent requests.";
            renderAdminDashboard();
        } else if (panelId === "admin-complaints") {
            headerTitle.innerText = "Service Complaints Directory";
            headerSubtitle.innerText = "Filter, search, or assign technical jobs to local crew.";
            renderAdminComplaintsTable();
        } else if (panelId === "admin-customers") {
            headerTitle.innerText = "Customer Accounts List";
            headerSubtitle.innerText = "Overview of registered users and service counts.";
            renderAdminCustomersTable();
        } else if (panelId === "admin-categories") {
            headerTitle.innerText = "Complaint Category Configuration";
            headerSubtitle.innerText = "Define diagnostic issue codes and priorities.";
            renderAdminCategoriesPanel();
        }
    } else if (currentUser.role === "technician") {
        if (panelId === "technician-home") {
            headerTitle.innerText = "Technician Job Dispatch";
            headerSubtitle.innerText = `Logged in: ${currentUser.name} (${currentUser.specialty || 'Line Support'})`;
            renderTechnicianHome();
        }
    }
}

// Switch between Dark/Light Theme
function toggleTheme() {
    const isDark = document.body.classList.toggle("dark-theme");
    localStorage.setItem("fccms_theme", isDark ? "dark" : "light");
    updateThemeToggles(isDark);
    showToast(`Switched to ${isDark ? 'Dark' : 'Light'} Mode`, "info");
}

function updateThemeToggles(isDark) {
    const toggleVisitor = document.getElementById("theme-toggle-visitor");
    const toggleDashboard = document.getElementById("theme-toggle-dashboard");
    const themeIcon = document.getElementById("theme-icon");
    const themeText = document.getElementById("theme-text");
    
    const icon = isDark ? "&#9790;" : "&#9788;";
    const text = isDark ? "Dark Theme" : "Light Theme";
    
    if (toggleVisitor) toggleVisitor.innerHTML = icon;
    if (themeIcon) themeIcon.innerHTML = icon;
    if (themeText) themeText.innerText = text;
}

// -----------------------------------------------------------------
//                    AUTHENTICATION & REGISTRATION
// -----------------------------------------------------------------

let activeAuthTab = "login";

function setAuthTab(tab) {
    activeAuthTab = tab;
    
    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const fgName = document.getElementById("fg-name");
    const fgEmail = document.getElementById("fg-email");
    const fgPhone = document.getElementById("fg-phone");
    const fgAddress = document.getElementById("fg-address");
    
    const title = document.getElementById("auth-title");
    const subtitle = document.getElementById("auth-subtitle");
    const submitBtn = document.getElementById("auth-submit-btn");
    const toggleMsg = document.getElementById("auth-toggle-msg");
    
    // Clear inputs
    document.getElementById("auth-form").reset();
    
    if (tab === "login") {
        tabLogin.classList.add("active");
        tabRegister.classList.remove("active");
        
        fgName.classList.add("hidden");
        fgEmail.classList.add("hidden");
        fgPhone.classList.add("hidden");
        fgAddress.classList.add("hidden");
        
        // Remove HTML5 constraints on registration fields during login
        document.getElementById("auth-name").required = false;
        document.getElementById("auth-email").required = false;
        document.getElementById("auth-phone").required = false;
        document.getElementById("auth-address").required = false;
        
        title.innerText = "Portal Sign In";
        subtitle.innerText = "Log in as Customer, Admin, or Technician.";
        submitBtn.innerText = "Authenticate";
        toggleMsg.innerHTML = 'Need a service account? <span class="auth-toggle-link" onclick="setAuthTab(\'register\')">Register customer profile</span>';
    } else {
        tabLogin.classList.remove("active");
        tabRegister.classList.add("active");
        
        fgName.classList.remove("hidden");
        fgEmail.classList.remove("hidden");
        fgPhone.classList.remove("hidden");
        fgAddress.classList.remove("hidden");
        
        // Add HTML5 constraints
        document.getElementById("auth-name").required = true;
        document.getElementById("auth-email").required = true;
        document.getElementById("auth-phone").required = true;
        document.getElementById("auth-address").required = true;
        
        title.innerText = "Register Customer Profile";
        subtitle.innerText = "Create an account to report fiber line connectivity issues.";
        submitBtn.innerText = "Create Profile";
        toggleMsg.innerHTML = 'Already registered? <span class="auth-toggle-link" onclick="setAuthTab(\'login\')">Sign in here</span>';
    }
}

function handleAuthSubmit(e) {
    e.preventDefault();
    
    const username = document.getElementById("auth-username").value.trim().toLowerCase();
    const password = document.getElementById("auth-password").value;
    
    const users = getUsers();
    
    if (activeAuthTab === "login") {
        // Login Flow
        const user = users.find(u => u.username === username && u.password === password);
        if (user) {
            loginUser(user);
        } else {
            showToast("Invalid credentials. Try demo logins shown in the footer.", "error");
        }
    } else {
        // Customer Registration Flow
        const name = document.getElementById("auth-name").value.trim();
        const email = document.getElementById("auth-email").value.trim();
        const phone = document.getElementById("auth-phone").value.trim();
        const address = document.getElementById("auth-address").value.trim();
        
        // Username collision check
        if (users.some(u => u.username === username)) {
            showToast("Username already exists. Choose another.", "error");
            return;
        }
        
        const newCustomer = {
            id: "cust_" + (Date.now()),
            username: username,
            password: password,
            role: "customer",
            name: name,
            email: email,
            phone: phone,
            address: address,
            joinedDate: new Date().toISOString().split('T')[0]
        };
        
        users.push(newCustomer);
        saveUsers(users);
        showToast("Registration successful! You can now log in.", "success");
        setAuthTab("login");
    }
}

function loginUser(user) {
    currentUser = user;
    setView("dashboard");
    showToast(`Access granted. Authenticated as ${user.name}`, "success");
    
    // Set Sidebar User Details
    document.getElementById("nav-avatar").innerText = user.name.charAt(0).toUpperCase();
    document.getElementById("nav-username").innerText = user.name;
    document.getElementById("nav-userrole").innerText = user.role;
    
    // Configure Dev Switcher active state highlight
    document.querySelectorAll(".dev-switcher .dev-btn").forEach(btn => {
        if (btn.getAttribute("data-username") === user.username) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });
    
    // Render dynamic sidebar items
    buildSidebarMenu(user.role);
    
    // Route to default view based on Role
    if (user.role === "customer") {
        navigateToPanel("customer-home");
    } else if (user.role === "admin") {
        navigateToPanel("admin-home");
    } else if (user.role === "technician") {
        navigateToPanel("technician-home");
    }
}

function handleLogout() {
    currentUser = null;
    setView("visitor");
    setAuthTab("login");
    showToast("Logged out successfully.", "info");
}

// Generate Role-based Navigation Menu Items
function buildSidebarMenu(role) {
    const list = document.getElementById("sidebar-menu-list");
    list.innerHTML = "";
    
    let items = [];
    if (role === "customer") {
        items = [
            { id: "customer-home", label: "My Dashboard", icon: "&#128202;" },
            { id: "customer-lodge", label: "Lodge Complaint", icon: "&#9997;" },
            { id: "customer-profile", label: "Edit Profile", icon: "&#128100;" }
        ];
    } else if (role === "admin") {
        items = [
            { id: "admin-home", label: "Dashboard Metrics", icon: "&#128187;" },
            { id: "admin-complaints", label: "All Complaints", icon: "&#128195;" },
            { id: "admin-customers", label: "Manage Customers", icon: "&#128101;" },
            { id: "admin-categories", label: "Issue Categories", icon: "&#128392;" }
        ];
    } else if (role === "technician") {
        items = [
            { id: "technician-home", label: "My Assigned Jobs", icon: "&#128295;" }
        ];
    }
    
    items.forEach(it => {
        const li = document.createElement("li");
        li.className = "menu-item";
        li.setAttribute("data-target", it.id);
        li.innerHTML = `<span style="font-size: 16px;">${it.icon}</span> <span>${it.label}</span>`;
        li.addEventListener("click", () => navigateToPanel(it.id));
        list.appendChild(li);
    });
}

// -----------------------------------------------------------------
//                     CUSTOMER MODULE FUNCTIONS
// -----------------------------------------------------------------

function renderCustomerHome() {
    const complaints = getComplaints().filter(c => c.customerId === currentUser.id);
    
    const activeCount = complaints.filter(c => c.status !== "Resolved").length;
    const resolvedCount = complaints.filter(c => c.status === "Resolved").length;
    
    document.getElementById("cust-metric-active").innerText = activeCount;
    document.getElementById("cust-metric-resolved").innerText = resolvedCount;
    document.getElementById("cust-metric-address").innerText = currentUser.address;
    
    const tbody = document.getElementById("customer-complaints-tbody");
    tbody.innerHTML = "";
    
    if (complaints.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">No complaints registered. Click 'Lodge Complaint' to register one.</td></tr>`;
        return;
    }
    
    // Sort reverse chronological
    complaints.sort((a,b) => new Date(b.lodgedDate) - new Date(a.lodgedDate));
    
    complaints.forEach(c => {
        const tr = document.createElement("tr");
        const badgeClass = `badge badge-${c.status.toLowerCase().replace(" ", "")}`;
        
        tr.innerHTML = `
            <td><strong>${c.id}</strong></td>
            <td>${c.categoryName}</td>
            <td>${formatDateTime(c.lodgedDate)}</td>
            <td><span class="${badgeClass}">${c.status}</span></td>
            <td>${c.technicianName || '<span style="color:var(--text-muted);">Not Assigned</span>'}</td>
            <td>
                <button class="btn btn-secondary btn-icon btn-icon-blue" onclick="viewComplaintDetails('${c.id}')" title="View Logs & Timeline">
                    &#128065;
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function populateComplaintCategoriesDropdown() {
    const select = document.getElementById("complaint-category");
    select.innerHTML = "";
    
    const cats = getCategories();
    cats.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat.id;
        opt.innerText = `${cat.name} (${cat.priority} Priority)`;
        select.appendChild(opt);
    });
}

function handleLodgeSubmit(e) {
    e.preventDefault();
    
    const categoryId = document.getElementById("complaint-category").value;
    const desc = document.getElementById("complaint-desc").value.trim();
    
    const cats = getCategories();
    const cat = cats.find(c => c.id === categoryId);
    const complaints = getComplaints();
    
    // Calculate new ID (CMP-005, CMP-006...)
    const lastNum = complaints.reduce((max, c) => {
        const num = parseInt(c.id.split("-")[1]);
        return num > max ? num : max;
    }, 0);
    const newId = `CMP-${String(lastNum + 1).padStart(3, '0')}`;
    
    const newComplaint = {
        id: newId,
        customerId: currentUser.id,
        customerName: currentUser.name,
        categoryId: categoryId,
        categoryName: cat.name,
        description: desc,
        status: "Pending",
        technicianId: "",
        technicianName: "",
        lodgedDate: new Date().toISOString(),
        updatedDate: new Date().toISOString(),
        resolutionNotes: "",
        timeline: [
            {
                status: "Pending",
                note: "Complaint submitted successfully and queued for review.",
                timestamp: new Date().toISOString(),
                actor: `Customer (${currentUser.name})`
            }
        ]
    };
    
    complaints.push(newComplaint);
    saveComplaints(complaints);
    
    showToast(`Complaint registered successfully under reference ID: ${newId}`, "success");
    document.getElementById("lodge-complaint-form").reset();
    navigateToPanel("customer-home");
}

function populateProfileForm() {
    document.getElementById("profile-name").value = currentUser.name;
    document.getElementById("profile-email").value = currentUser.email;
    document.getElementById("profile-phone").value = currentUser.phone;
    document.getElementById("profile-address").value = currentUser.address;
}

function handleProfileSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById("profile-name").value.trim();
    const email = document.getElementById("profile-email").value.trim();
    const phone = document.getElementById("profile-phone").value.trim();
    const address = document.getElementById("profile-address").value.trim();
    
    const users = getUsers();
    const index = users.findIndex(u => u.id === currentUser.id);
    
    if (index !== -1) {
        users[index].name = name;
        users[index].email = email;
        users[index].phone = phone;
        users[index].address = address;
        
        // Update local memory
        currentUser = users[index];
        saveUsers(users);
        
        // Update nav bar name
        document.getElementById("nav-username").innerText = name;
        document.getElementById("nav-avatar").innerText = name.charAt(0).toUpperCase();
        
        showToast("Profile settings saved.", "success");
        navigateToPanel("customer-home");
    }
}

// -----------------------------------------------------------------
//                      ADMIN MODULE FUNCTIONS
// -----------------------------------------------------------------

function renderAdminDashboard() {
    const complaints = getComplaints();
    
    const total = complaints.length;
    const pending = complaints.filter(c => c.status === "Pending").length;
    const progress = complaints.filter(c => c.status === "In Progress" || c.status === "Assigned").length;
    const resolved = complaints.filter(c => c.status === "Resolved").length;
    
    document.getElementById("admin-metric-total").innerText = total;
    document.getElementById("admin-metric-pending").innerText = pending;
    document.getElementById("admin-metric-progress").innerText = progress;
    document.getElementById("admin-metric-resolved").innerText = resolved;
    
    // RENDER CATEGORY BAR CHART
    const cats = getCategories();
    const chartBarsContainer = document.getElementById("admin-chart-categories");
    chartBarsContainer.innerHTML = "";
    
    // Find frequencies
    let maxCount = 0;
    const catCounts = cats.map(cat => {
        const count = complaints.filter(c => c.categoryId === cat.id).length;
        if (count > maxCount) maxCount = count;
        return { name: cat.name, count: count };
    });
    
    catCounts.forEach(cc => {
        const barHeightPercent = maxCount > 0 ? (cc.count / maxCount) * 80 : 0; // Scale to max 80%
        
        const wrapper = document.createElement("div");
        wrapper.className = "chart-bar-wrapper";
        wrapper.innerHTML = `
            <div class="chart-bar" style="height: ${Math.max(5, barHeightPercent)}%;" title="${cc.name}: ${cc.count} complaints">
                <span class="chart-bar-val">${cc.count}</span>
            </div>
            <span class="chart-label" title="${cc.name}">${truncateString(cc.name, 12)}</span>
        `;
        chartBarsContainer.appendChild(wrapper);
    });
    
    // RENDER STATUS DONUT/LEGEND
    const legendContainer = document.getElementById("admin-chart-legend");
    legendContainer.innerHTML = "";
    
    const statuses = [
        { label: "Pending Review", color: "var(--accent-orange)", count: pending },
        { label: "Assigned & In Progress", color: "var(--accent-blue)", count: progress },
        { label: "Resolved Ticket", color: "var(--accent-green)", count: resolved }
    ];
    
    statuses.forEach(s => {
        const percentage = total > 0 ? Math.round((s.count / total) * 100) : 0;
        const item = document.createElement("div");
        item.className = "legend-item";
        item.innerHTML = `
            <div class="legend-color" style="background: ${s.color};"></div>
            <span><strong>${percentage}%</strong> ${s.label} (${s.count})</span>
        `;
        legendContainer.appendChild(item);
    });
    
    // RENDER URGENT COMPLAINTS TABLE (Pending & High Priority or most recent)
    const recentTbody = document.getElementById("admin-recent-complaints-tbody");
    recentTbody.innerHTML = "";
    
    const urgentComplaints = complaints
        .filter(c => c.status !== "Resolved")
        .sort((a,b) => {
            // Priority ordering: High first, then Lodged Date
            const aPriority = getPriorityWeight(a.categoryId);
            const bPriority = getPriorityWeight(b.categoryId);
            if (aPriority !== bPriority) return bPriority - aPriority;
            return new Date(b.lodgedDate) - new Date(a.lodgedDate);
        })
        .slice(0, 5); // top 5
        
    if (urgentComplaints.length === 0) {
        recentTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">No pending tasks. Everything resolved!</td></tr>`;
        return;
    }
    
    urgentComplaints.forEach(c => {
        const tr = document.createElement("tr");
        const badgeClass = `badge badge-${c.status.toLowerCase().replace(" ", "")}`;
        
        tr.innerHTML = `
            <td><strong>${c.id}</strong></td>
            <td>${c.customerName}</td>
            <td>${c.categoryName}</td>
            <td>${formatDateTime(c.lodgedDate)}</td>
            <td><span class="${badgeClass}">${c.status}</span></td>
            <td>
                <div class="action-btn-group">
                    <button class="btn btn-secondary btn-icon btn-icon-blue" onclick="viewComplaintDetails('${c.id}')" title="Detail File">&#128065;</button>
                    ${c.status === "Pending" ? `<button class="btn btn-primary btn-icon btn-icon-green" onclick="openAssignModal('${c.id}')" title="Assign Technician">&#128100;</button>` : ''}
                </div>
            </td>
        `;
        recentTbody.appendChild(tr);
    });
}

function getPriorityWeight(catId) {
    const cats = getCategories();
    const cat = cats.find(c => c.id === catId);
    if (!cat) return 0;
    if (cat.priority === "High") return 3;
    if (cat.priority === "Medium") return 2;
    return 1;
}

// Admin Complaints Directory Screen
function renderAdminComplaintsTable() {
    const complaints = getComplaints();
    const searchVal = document.getElementById("admin-complaints-search").value.toLowerCase();
    const filterStatus = document.getElementById("admin-complaints-filter-status").value;
    const filterPriority = document.getElementById("admin-complaints-filter-priority").value;
    
    const tbody = document.getElementById("admin-all-complaints-tbody");
    tbody.innerHTML = "";
    
    // Bind search event listener once
    const searchInput = document.getElementById("admin-complaints-search");
    if (!searchInput.dataset.listenerSet) {
        searchInput.addEventListener("input", renderAdminComplaintsTable);
        searchInput.dataset.listenerSet = "true";
    }
    
    let filtered = complaints.filter(c => {
        // Search filter
        const matchSearch = c.id.toLowerCase().includes(searchVal) || 
                            c.customerName.toLowerCase().includes(searchVal) || 
                            c.categoryName.toLowerCase().includes(searchVal) || 
                            c.description.toLowerCase().includes(searchVal);
        
        // Status filter
        const matchStatus = filterStatus === "All" || c.status === filterStatus;
        
        // Priority filter
        const cats = getCategories();
        const cat = cats.find(ct => ct.id === c.categoryId);
        const matchPriority = filterPriority === "All" || (cat && cat.priority === filterPriority);
        
        return matchSearch && matchStatus && matchPriority;
    });
    
    // Sort reverse chronological
    filtered.sort((a,b) => new Date(b.lodgedDate) - new Date(a.lodgedDate));
    
    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: var(--text-muted);">No matching complaint files found.</td></tr>`;
        return;
    }
    
    filtered.forEach(c => {
        const tr = document.createElement("tr");
        const cats = getCategories();
        const cat = cats.find(ct => ct.id === c.categoryId);
        const priority = cat ? cat.priority : "Low";
        
        const statusBadge = `badge badge-${c.status.toLowerCase().replace(" ", "")}`;
        const prioBadge = `badge badge-${priority.toLowerCase()}`;
        
        tr.innerHTML = `
            <td><strong>${c.id}</strong></td>
            <td>${c.customerName}</td>
            <td>${c.categoryName}</td>
            <td><span class="${prioBadge}">${priority}</span></td>
            <td>${formatDateTime(c.lodgedDate)}</td>
            <td><span class="${statusBadge}">${c.status}</span></td>
            <td>${c.technicianName || '<span style="color:var(--text-muted);">Unassigned</span>'}</td>
            <td>
                <div class="action-btn-group">
                    <button class="btn btn-secondary btn-icon btn-icon-blue" onclick="viewComplaintDetails('${c.id}')" title="View Case File">&#128065;</button>
                    ${c.status === "Pending" ? `<button class="btn btn-secondary btn-icon btn-icon-green" onclick="openAssignModal('${c.id}')" title="Assign Technician">&#128100;</button>` : ''}
                    <button class="btn btn-secondary btn-icon btn-icon-red" onclick="handleDeleteComplaint('${c.id}')" title="Delete Complaint Log">&#128465;</button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function handleDeleteComplaint(id) {
    if (confirm(`Are you sure you want to permanently delete complaint document ${id}?`)) {
        const complaints = getComplaints().filter(c => c.id !== id);
        saveComplaints(complaints);
        showToast(`Document ${id} deleted successfully.`, "success");
        renderAdminComplaintsTable();
    }
}

// Customers List Screen
function renderAdminCustomersTable() {
    const users = getUsers().filter(u => u.role === "customer");
    const complaints = getComplaints();
    const tbody = document.getElementById("admin-customers-tbody");
    tbody.innerHTML = "";
    
    if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">No registered customer profiles.</td></tr>`;
        return;
    }
    
    users.forEach(u => {
        const userComplaints = complaints.filter(c => c.customerId === u.id).length;
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>
                <div class="table-avatar-cell">
                    <div class="avatar" style="width:32px; height:32px; font-size:12px;">${u.name.charAt(0).toUpperCase()}</div>
                    <div>
                        <strong style="display:block;">${u.name}</strong>
                        <span style="font-size:11px; color:var(--text-muted);">Username: ${u.username}</span>
                    </div>
                </div>
            </td>
            <td>
                <span style="display:block;">&#9993; ${u.email}</span>
                <span style="display:block; font-size:12px;">&#128222; ${u.phone}</span>
            </td>
            <td style="max-width:250px; font-size:13px;">${u.address}</td>
            <td>${u.joinedDate}</td>
            <td><span class="badge badge-assigned" style="font-size:12px; padding: 2px 8px;">${userComplaints} Complaints</span></td>
        `;
        tbody.appendChild(tr);
    });
}

// Categories Settings Screen
function renderAdminCategoriesPanel() {
    const cats = getCategories();
    const grid = document.getElementById("admin-categories-grid");
    grid.innerHTML = "";
    
    cats.forEach(cat => {
        const prioBadge = `badge badge-${cat.priority.toLowerCase()}`;
        const card = document.createElement("div");
        card.className = "category-card";
        card.innerHTML = `
            <div class="category-card-header">
                <span class="category-card-title">${cat.name}</span>
                <span class="${prioBadge}">${cat.priority}</span>
            </div>
            <p class="category-card-desc">${cat.description}</p>
            <button class="btn-icon btn-icon-red" onclick="handleDeleteCategory('${cat.id}')" style="position:absolute; bottom:12px; right:12px; width:24px; height:24px; font-size:11px;" title="Delete Diagnostic Code">
                &times;
            </button>
        `;
        grid.appendChild(card);
    });
}

function handleCategorySubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById("new-cat-name").value.trim();
    const priority = document.getElementById("new-cat-priority").value;
    const desc = document.getElementById("new-cat-desc").value.trim();
    
    const cats = getCategories();
    
    // Check duplication
    if (cats.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        showToast("Category name already exists.", "error");
        return;
    }
    
    const newCat = {
        id: "cat_" + (Date.now()),
        name: name,
        priority: priority,
        description: desc
    };
    
    cats.push(newCat);
    saveCategories(cats);
    
    showToast(`Registered diagnostic code: ${name}`, "success");
    document.getElementById("add-category-form").reset();
    renderAdminCategoriesPanel();
}

function handleDeleteCategory(id) {
    // Check if category is used in active complaints
    const complaints = getComplaints();
    const isUsed = complaints.some(c => c.categoryId === id);
    
    if (isUsed) {
        showToast("Cannot delete this category. It is referenced in existing complaint files.", "error");
        return;
    }
    
    if (confirm("Are you sure you want to delete this issue type category?")) {
        const cats = getCategories().filter(c => c.id !== id);
        saveCategories(cats);
        showToast("Category deleted.", "success");
        renderAdminCategoriesPanel();
    }
}

// Dispatch / Assign Modal controllers
function openAssignModal(complaintId) {
    const complaints = getComplaints();
    const c = complaints.find(item => item.id === complaintId);
    if (!c) return;
    
    document.getElementById("assign-complaint-id").value = c.id;
    document.getElementById("assign-display-id").value = `${c.id} - ${c.categoryName}`;
    document.getElementById("assign-note").value = "";
    
    // Populate technicians dropdown
    const select = document.getElementById("assign-tech-select");
    select.innerHTML = "";
    
    const techs = getUsers().filter(u => u.role === "technician");
    techs.forEach(t => {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.innerText = `${t.name} (${t.specialty || 'General Line Support'})`;
        select.appendChild(opt);
    });
    
    openModal("modal-assign-tech");
}

function handleAssignSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById("assign-complaint-id").value;
    const techId = document.getElementById("assign-tech-select").value;
    const memo = document.getElementById("assign-note").value.trim();
    
    const techs = getUsers();
    const tech = techs.find(t => t.id === techId);
    
    const complaints = getComplaints();
    const index = complaints.findIndex(c => c.id === id);
    
    if (index !== -1 && tech) {
        complaints[index].status = "Assigned";
        complaints[index].technicianId = tech.id;
        complaints[index].technicianName = tech.name;
        complaints[index].updatedDate = new Date().toISOString();
        
        complaints[index].timeline.push({
            status: "Assigned",
            note: `Dispatched job to technician ${tech.name}. Memo: ${memo || "No special instructions."}`,
            timestamp: new Date().toISOString(),
            actor: `Admin (${currentUser.name})`
        });
        
        saveComplaints(complaints);
        closeModal("modal-assign-tech");
        showToast(`Job ${id} assigned to ${tech.name}.`, "success");
        
        // Re-render
        if (currentActivePanel === "admin-home") {
            renderAdminDashboard();
        } else if (currentActivePanel === "admin-complaints") {
            renderAdminComplaintsTable();
        }
    }
}

// -----------------------------------------------------------------
//                    TECHNICIAN MODULE FUNCTIONS
// -----------------------------------------------------------------

function renderTechnicianHome() {
    const complaints = getComplaints().filter(c => c.technicianId === currentUser.id);
    
    const assignedCount = complaints.filter(c => c.status === "Assigned").length;
    const progressCount = complaints.filter(c => c.status === "In Progress").length;
    const resolvedCount = complaints.filter(c => c.status === "Resolved").length;
    
    document.getElementById("tech-metric-assigned").innerText = assignedCount;
    document.getElementById("tech-metric-progress").innerText = progressCount;
    document.getElementById("tech-metric-resolved").innerText = resolvedCount;
    
    const tbody = document.getElementById("technician-jobs-tbody");
    tbody.innerHTML = "";
    
    if (complaints.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--text-muted);">No field jobs assigned currently.</td></tr>`;
        return;
    }
    
    // Sort reverse chronological
    complaints.sort((a,b) => new Date(b.lodgedDate) - new Date(a.lodgedDate));
    
    complaints.forEach(c => {
        const tr = document.createElement("tr");
        const statusBadge = `badge badge-${c.status.toLowerCase().replace(" ", "")}`;
        
        // Look up customer address
        const customers = getUsers();
        const cust = customers.find(u => u.id === c.customerId);
        const address = cust ? cust.address : "Not Available";
        
        tr.innerHTML = `
            <td><strong>${c.id}</strong></td>
            <td>
                <span style="font-weight:600; display:block;">${c.customerName}</span>
                <span style="font-size:11px; color:var(--text-muted);">&#128222; ${cust ? cust.phone : ''}</span>
            </td>
            <td style="max-width:250px; font-size:13px;">${address}</td>
            <td>${c.categoryName}</td>
            <td><span class="${statusBadge}">${c.status}</span></td>
            <td>
                <div class="action-btn-group">
                    <button class="btn btn-secondary btn-icon btn-icon-blue" onclick="viewComplaintDetails('${c.id}')" title="Timeline Logs">&#128065;</button>
                    ${c.status !== "Resolved" ? `<button class="btn btn-primary btn-icon btn-icon-green" onclick="openTechUpdateModal('${c.id}')" title="Update Status">&#9998;</button>` : ''}
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function openTechUpdateModal(complaintId) {
    const complaints = getComplaints();
    const c = complaints.find(item => item.id === complaintId);
    if (!c) return;
    
    document.getElementById("tech-update-complaint-id").value = c.id;
    document.getElementById("tech-update-display-id").value = `${c.id} - ${c.categoryName}`;
    document.getElementById("tech-update-status").value = c.status === "Assigned" ? "In Progress" : c.status;
    document.getElementById("tech-update-note").value = "";
    
    openModal("modal-tech-update");
}

function handleTechUpdateSubmit(e) {
    e.preventDefault();
    
    const id = document.getElementById("tech-update-complaint-id").value;
    const status = document.getElementById("tech-update-status").value;
    const note = document.getElementById("tech-update-note").value.trim();
    
    const complaints = getComplaints();
    const index = complaints.findIndex(c => c.id === id);
    
    if (index !== -1) {
        complaints[index].status = status;
        complaints[index].updatedDate = new Date().toISOString();
        
        if (status === "Resolved") {
            complaints[index].resolutionNotes = note;
        }
        
        complaints[index].timeline.push({
            status: status,
            note: note,
            timestamp: new Date().toISOString(),
            actor: `Technician (${currentUser.name})`
        });
        
        saveComplaints(complaints);
        closeModal("modal-tech-update");
        showToast(`Job ${id} updated to ${status}.`, "success");
        
        renderTechnicianHome();
    }
}

// -----------------------------------------------------------------
//                      SHARED COMPLAINT DETAILS VIEW
// -----------------------------------------------------------------

function viewComplaintDetails(id) {
    const complaints = getComplaints();
    const c = complaints.find(item => item.id === id);
    if (!c) return;
    
    document.getElementById("detail-id").innerText = c.id;
    document.getElementById("detail-category").innerText = c.categoryName;
    document.getElementById("detail-customer-name").innerText = c.customerName;
    document.getElementById("detail-tech-name").innerText = c.technicianName || "Not Assigned Yet";
    document.getElementById("detail-description").innerText = c.description;
    
    // Priority badge
    const cats = getCategories();
    const cat = cats.find(ct => ct.id === c.categoryId);
    const priority = cat ? cat.priority : "Low";
    
    const prioBadge = document.getElementById("detail-priority-badge");
    prioBadge.className = `badge badge-${priority.toLowerCase()}`;
    prioBadge.innerText = priority;
    
    // Timeline list
    const list = document.getElementById("detail-timeline-list");
    list.innerHTML = "";
    
    c.timeline.forEach((item, index) => {
        const isActive = index === c.timeline.length - 1; // latest active
        const dotClass = `timeline-dot ${isActive ? 'active' : ''}`;
        
        const timelineItem = document.createElement("div");
        timelineItem.className = "timeline-item";
        timelineItem.innerHTML = `
            <div class="${dotClass}"></div>
            <div class="timeline-meta">${formatDateTime(item.timestamp)} | By ${item.actor}</div>
            <div class="timeline-content">
                <strong style="color:var(--text-primary); font-size:12px; display:block; margin-bottom: 2px;">Status Change: ${item.status}</strong>
                ${item.note}
            </div>
        `;
        list.appendChild(timelineItem);
    });
    
    // Resolution Block
    const resBlock = document.getElementById("detail-resolution-block");
    if (c.status === "Resolved" && c.resolutionNotes) {
        resBlock.classList.remove("hidden");
        document.getElementById("detail-resolution-notes").innerText = c.resolutionNotes;
    } else {
        resBlock.classList.add("hidden");
    }
    
    openModal("modal-complaint-detail");
}

// -----------------------------------------------------------------
//                         GLOBAL EVENT HANDLERS
// -----------------------------------------------------------------

// Modal overlay triggers
function openModal(id) {
    document.getElementById(id).style.display = "flex";
}
function closeModal(id) {
    document.getElementById(id).style.display = "none";
}

// Formatting utilities
function formatDateTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        hour12: true 
    });
}
function truncateString(str, length) {
    if (str.length <= length) return str;
    return str.substring(0, length) + "...";
}

// Demo Bypass Logins Handler
function initDevSwitcher() {
    const btns = document.querySelectorAll(".dev-switcher .dev-btn");
    
    btns.forEach(btn => {
        btn.addEventListener("click", () => {
            const role = btn.getAttribute("data-role");
            
            if (role === "visitor") {
                handleLogout();
                return;
            }
            
            const username = btn.getAttribute("data-username");
            const users = getUsers();
            const user = users.find(u => u.username === username);
            
            if (user) {
                loginUser(user);
            }
        });
    });
    
    // Reset Database Button
    document.getElementById("dev-btn-reset").addEventListener("click", () => {
        if (confirm("Reset local database to initial seed data? All custom complaints and accounts will be deleted.")) {
            localStorage.removeItem("fccms_users");
            localStorage.removeItem("fccms_categories");
            localStorage.removeItem("fccms_complaints");
            initDatabase();
            showToast("Database restored to defaults.", "warning");
            
            // Log out and reload views
            handleLogout();
        }
    });
}

// Window Navigation Anchors
function scrollToAuth() {
    document.getElementById("auth-card").scrollIntoView({ behavior: 'smooth' });
}
function focusAuth(mode) {
    setAuthTab(mode);
    scrollToAuth();
}

// Initialize on Load
window.addEventListener("DOMContentLoaded", () => {
    initDatabase();
    initDevSwitcher();
    
    // Theme triggers
    const toggleV = document.getElementById("theme-toggle-visitor");
    const toggleD = document.getElementById("theme-toggle-dashboard");
    if (toggleV) toggleV.addEventListener("click", toggleTheme);
    if (toggleD) toggleD.addEventListener("click", toggleTheme);
    
    // Form binds
    setAuthTab("login");
});
