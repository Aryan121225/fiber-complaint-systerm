// Seed data for the Fiber Cable Complaint Management System

const defaultCategories = [
    { id: "cat_1", name: "Total Connection Loss", description: "No internet access, red optical light on router.", priority: "High" },
    { id: "cat_2", name: "Slow Speed & Latency", description: "Speed is significantly lower than the subscribed plan.", priority: "Medium" },
    { id: "cat_3", name: "Frequent Disconnections", description: "Internet drops frequently and reconnects.", priority: "Medium" },
    { id: "cat_4", name: "Physical Cable Damage", description: "Fiber cable is cut, broken, or hanging loose outside.", priority: "High" },
    { id: "cat_5", name: "Wi-Fi Router Issues", description: "Router configuration issues or weak Wi-Fi signal.", priority: "Low" },
    { id: "cat_6", name: "Billing or Account Inquiry", description: "Queries regarding invoices, plan changes, or payments.", priority: "Low" }
];

const defaultUsers = [
    // Admins
    {
        id: "admin_1",
        username: "admin",
        password: "admin123",
        role: "admin",
        name: "Sarah Jenkins",
        email: "sarah.j@fiberflow.net",
        phone: "+1 (555) 019-2834",
        joinedDate: "2025-01-10"
    },
    // Technicians
    {
        id: "tech_1",
        username: "tech_alex",
        password: "tech123",
        role: "technician",
        name: "Alex Carter",
        email: "alex.c@fiberflow.net",
        phone: "+1 (555) 014-9988",
        specialty: "Fiber Splicing & Outdoor Lines",
        status: "Active",
        joinedDate: "2025-03-15"
    },
    {
        id: "tech_2",
        username: "tech_marcus",
        password: "tech123",
        role: "technician",
        name: "Marcus Vance",
        email: "marcus.v@fiberflow.net",
        phone: "+1 (555) 016-7733",
        specialty: "Router Config & Indoor Troubleshooting",
        status: "Active",
        joinedDate: "2025-04-20"
    },
    {
        id: "tech_3",
        username: "tech_elena",
        password: "tech123",
        role: "technician",
        name: "Elena Rostova",
        email: "elena.r@fiberflow.net",
        phone: "+1 (555) 018-4422",
        specialty: "General Fiber Support & ONT Config",
        status: "Active",
        joinedDate: "2025-06-01"
    },
    // Customers
    {
        id: "cust_1",
        username: "john_doe",
        password: "customer123",
        role: "customer",
        name: "John Doe",
        email: "john.doe@gmail.com",
        phone: "+1 (555) 013-1122",
        address: "Apartment 4B, 128 Pine Street, Metro City",
        joinedDate: "2025-05-12"
    },
    {
        id: "cust_2",
        username: "emily_smith",
        password: "customer123",
        role: "customer",
        name: "Emily Smith",
        email: "emily.s@yahoo.com",
        phone: "+1 (555) 015-3344",
        address: "742 Evergreen Terrace, Springfield",
        joinedDate: "2025-05-30"
    }
];

const defaultComplaints = [
    {
        id: "CMP-001",
        customerId: "cust_1",
        customerName: "John Doe",
        categoryId: "cat_1",
        categoryName: "Total Connection Loss",` `
        description: "Red PON light is blinking on the router since this morning. Cannot connect to the internet at all.",
        status: "Assigned",
        technicianId: "tech_1",
        technicianName: "Alex Carter",
        lodgedDate: "2026-07-05T09:15:00Z",
        updatedDate: "2026-07-05T11:30:00Z",
        resolutionNotes: "",
        timeline: [
            { status: "Pending", note: "Complaint registered successfully.", timestamp: "2026-07-05T09:15:00Z", actor: "Customer (John Doe)" },
            { status: "Assigned", note: "Assigned to technician Alex Carter for resolution.", timestamp: "2026-07-05T11:30:00Z", actor: "Admin (Sarah Jenkins)" }
        ]
    },
    {
        id: "CMP-002",
        customerId: "cust_2",
        customerName: "Emily Smith",
        categoryId: "cat_2",
        categoryName: "Slow Speed & Latency",
        description: "I am paying for 500Mbps but running speed tests only yields 15-20Mbps down. Upload seems fine around 100Mbps.",
        status: "In Progress",
        technicianId: "tech_2",
        technicianName: "Marcus Vance",
        lodgedDate: "2026-07-04T14:20:00Z",
        updatedDate: "2026-07-05T10:00:00Z",
        resolutionNotes: "",
        timeline: [
            { status: "Pending", note: "Complaint registered successfully.", timestamp: "2026-07-04T14:20:00Z", actor: "Customer (Emily Smith)" },
            { status: "Assigned", note: "Assigned to technician Marcus Vance.", timestamp: "2026-07-04T17:00:00Z", actor: "Admin (Sarah Jenkins)" },
            { status: "In Progress", note: "Arrived at customer site. Testing signal power from the terminal box. Power level seems slightly low (-28 dBm).", timestamp: "2026-07-05T10:00:00Z", actor: "Technician (Marcus Vance)" }
        ]
    },
    {
        id: "CMP-003",
        customerId: "cust_1",
        customerName: "John Doe",
        categoryId: "cat_5",
        categoryName: "Wi-Fi Router Issues",
        description: "Router is rebooting on its own every 10 minutes. The device gets extremely hot to the touch.",
        status: "Resolved",
        technicianId: "tech_2",
        technicianName: "Marcus Vance",
        lodgedDate: "2026-07-02T10:00:00Z",
        updatedDate: "2026-07-03T15:30:00Z",
        resolutionNotes: "Replaced the faulty power adapter and repositioned the router to allow better ventilation. Device temp normalized and connection remains stable.",
        timeline: [
            { status: "Pending", note: "Complaint registered successfully.", timestamp: "2026-07-02T10:00:00Z", actor: "Customer (John Doe)" },
            { status: "Assigned", note: "Assigned to technician Marcus Vance.", timestamp: "2026-07-02T13:45:00Z", actor: "Admin (Sarah Jenkins)" },
            { status: "In Progress", note: "Investigating power delivery and ventilation. Testing replacement unit.", timestamp: "2026-07-03T11:00:00Z", actor: "Technician (Marcus Vance)" },
            { status: "Resolved", note: "Replaced adapter and repositioned router. Tested stable for 2 hours.", timestamp: "2026-07-03T15:30:00Z", actor: "Technician (Marcus Vance)" }
        ]
    },
    {
        id: "CMP-004",
        customerId: "cust_2",
        customerName: "Emily Smith",
        categoryId: "cat_4",
        categoryName: "Physical Cable Damage",
        description: "A large truck passed by and snagged the fiber cable hanging across the driveway. It is now torn and lying on the ground.",
        status: "Pending",
        technicianId: "",
        technicianName: "",
        lodgedDate: "2026-07-06T16:00:00Z",
        updatedDate: "2026-07-06T16:00:00Z",
        resolutionNotes: "",
        timeline: [
            { status: "Pending", note: "Cable torn down by vehicle. Safety hazard warning - wire in driveway.", timestamp: "2026-07-06T16:00:00Z", actor: "Customer (Emily Smith)" }
        ]
    }
];

// Export to window object for access in app.js
window.defaultCategories = defaultCategories;
window.defaultUsers = defaultUsers;
window.defaultComplaints = defaultComplaints;
