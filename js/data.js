/**
 * Courier Management System — Exact Dataset & Schema Metadata
 * Extracted directly from Courier_Management_System_Documentation_Revised.docx
 */
window.CMS_DATA = {
  project: {
    title: "Courier Management System",
    database: "courier_db",
    engine: "MySQL",
    summary:
      "A relational MySQL database system designed to manage and maintain courier company operations across customer details, employee information, courier bookings, shipments, payments, delivery tracking, vehicles, complaints, feedback, routes, and insurance details.",
    members: [
      { id: 1, name: "Atharva Kadam", role: "Accountant & Database Design" },
      { id: 2, name: "Aaryan Kochale", role: "Operations Manager & Schema Lead" },
      { id: 3, name: "Rishit Kotian", role: "Delivery Manager & System Architecture" },
      { id: 4, name: "Aryan Lad", role: "Developer & SQL Implementation" },
      { id: 5, name: "Naveen Yadav", role: "HR & Data Modeling" },
      { id: 6, name: "Mohit Yeole", role: "Delivery Executive & QA" }
    ]
  },

  constraints: [
    {
      id: "4.1 / 6.1",
      title: "Primary Key Constraint",
      table: "Customers",
      column: "customer_id",
      sql: "ALTER TABLE Customers\nADD PRIMARY KEY (customer_id);",
      description:
        "Adds a Primary Key constraint to the customer_id column in the Customers table. A primary key uniquely identifies every customer and does not allow duplicate or NULL values."
    },
    {
      id: "6.2",
      title: "Unique Constraint",
      table: "Employees",
      column: "employee_name",
      sql: "ALTER TABLE Employees\nADD CONSTRAINT unique_employee_name UNIQUE (employee_name);",
      description:
        "Adds a Unique constraint to the employee_name column, ensuring no two employees share the same name in the Employees table."
    },
    {
      id: "6.3",
      title: "NOT NULL Constraint",
      table: "Couriers",
      column: "weight",
      sql: "ALTER TABLE Couriers\nMODIFY weight FLOAT NOT NULL;",
      description:
        "Modifies the weight column in the Couriers table by adding a NOT NULL constraint so every courier record must specify a weight value."
    },
    {
      id: "6.4",
      title: "DEFAULT Constraint",
      table: "Payments",
      column: "payment_mode",
      sql: "ALTER TABLE Payments\nALTER payment_mode SET DEFAULT 'Cash';",
      description:
        "Sets the default value of the payment_mode column to 'Cash'. If a payment record is inserted without specifying a mode, MySQL automatically uses Cash."
    }
  ],

  tables: {
    Customers: {
      section: "4.1",
      category: "Core Entities",
      description:
        "Stores personal and contact details of customers including customer ID, name, phone number, email address, and residential city.",
      columns: [
        { key: "customer_id", label: "Customer ID", type: "INT", badge: "PK" },
        { key: "customer_name", label: "Customer Name", type: "VARCHAR(50)" },
        { key: "phone", label: "Phone", type: "VARCHAR(15)" },
        { key: "email", label: "Email", type: "VARCHAR(100)" },
        { key: "address", label: "Address", type: "VARCHAR(100)" }
      ],
      createSql:
        "CREATE TABLE Customers (\n    customer_id INT,\n    customer_name VARCHAR(50),\n    phone VARCHAR(15),\n    email VARCHAR(100),\n    address VARCHAR(100)\n);",
      insertSql:
        "INSERT INTO Customers VALUES\n(101, 'Rahul Sharma', '9876543210', 'rahul@gmail.com', 'Mumbai'),\n(102, 'Priya Patil', '9876543211', 'priya@gmail.com', 'Pune'),\n(103, 'Amit Shah', '9876543212', 'amit@gmail.com', 'Nashik'),\n(104, 'Sneha Joshi', '9876543213', 'sneha@gmail.com', 'Thane'),\n(105, 'Rohan Mehta', '9876543214', 'rohan@gmail.com', 'Panvel');",
      rows: [
        { customer_id: 101, customer_name: "Rahul Sharma", phone: "9876543210", email: "rahul@gmail.com", address: "Mumbai" },
        { customer_id: 102, customer_name: "Priya Patil", phone: "9876543211", email: "priya@gmail.com", address: "Pune" },
        { customer_id: 103, customer_name: "Amit Shah", phone: "9876543212", email: "amit@gmail.com", address: "Nashik" },
        { customer_id: 104, customer_name: "Sneha Joshi", phone: "9876543213", email: "sneha@gmail.com", address: "Thane" },
        { customer_id: 105, customer_name: "Rohan Mehta", phone: "9876543214", email: "rohan@gmail.com", address: "Panvel" }
      ]
    },

    Employees: {
      section: "4.2",
      category: "Organization",
      description:
        "Stores information about employees working in the courier company including designation, monthly salary, and joining date.",
      columns: [
        { key: "employee_id", label: "Employee ID", type: "INT" },
        { key: "employee_name", label: "Employee Name", type: "VARCHAR(50)", badge: "UNIQUE" },
        { key: "designation", label: "Designation", type: "VARCHAR(50)" },
        { key: "salary", label: "Salary (INR)", type: "DECIMAL(10,2)" },
        { key: "joining_date", label: "Joining Date", type: "DATE" }
      ],
      createSql:
        "CREATE TABLE Employees (\n    employee_id INT,\n    employee_name VARCHAR(50),\n    designation VARCHAR(50),\n    salary DECIMAL(10,2),\n    joining_date DATE\n);",
      insertSql:
        "INSERT INTO Employees VALUES\n(1, 'Aaryan', 'Manager', 50000, '2024-01-10'),\n(2, 'Aryan', 'Developer', 35000, '2024-02-15'),\n(3, 'Atharva', 'Accountant', 30000, '2024-03-20'),\n(4, 'Rishit', 'Delivery Manager', 40000, '2024-04-05'),\n(5, 'Naveen', 'HR', 32000, '2024-05-12'),\n(6, 'Mohit', 'Delivery Executive', 25000, '2024-06-18'),\n(7, 'Yashraj', 'Supervisor', 38000, '2024-07-22');",
      rows: [
        { employee_id: 1, employee_name: "Aaryan", designation: "Manager", salary: 50000, joining_date: "2024-01-10" },
        { employee_id: 2, employee_name: "Aryan", designation: "Developer", salary: 35000, joining_date: "2024-02-15" },
        { employee_id: 3, employee_name: "Atharva", designation: "Accountant", salary: 30000, joining_date: "2024-03-20" },
        { employee_id: 4, employee_name: "Rishit", designation: "Delivery Manager", salary: 40000, joining_date: "2024-04-05" },
        { employee_id: 5, employee_name: "Naveen", designation: "HR", salary: 32000, joining_date: "2024-05-12" },
        { employee_id: 6, employee_name: "Mohit", designation: "Delivery Executive", salary: 25000, joining_date: "2024-06-18" },
        { employee_id: 7, employee_name: "Yashraj", designation: "Supervisor", salary: 38000, joining_date: "2024-07-22" }
      ]
    },

    Branches: {
      section: "4.3",
      category: "Organization",
      description:
        "Stores regional courier hub details across Maharashtra including branch name, city, state, and postal pincode.",
      columns: [
        { key: "branch_id", label: "Branch ID", type: "INT" },
        { key: "branch_name", label: "Branch Name", type: "VARCHAR(50)" },
        { key: "city", label: "City", type: "VARCHAR(50)" },
        { key: "state", label: "State", type: "VARCHAR(50)" },
        { key: "pincode", label: "Pincode", type: "INT" }
      ],
      createSql:
        "CREATE TABLE Branches (\n    branch_id INT,\n    branch_name VARCHAR(50),\n    city VARCHAR(50),\n    state VARCHAR(50),\n    pincode INT\n);",
      insertSql:
        "INSERT INTO Branches VALUES\n(201, 'Main Branch', 'Mumbai', 'Maharashtra', 400001),\n(202, 'Pune Branch', 'Pune', 'Maharashtra', 411001),\n(203, 'Nashik Branch', 'Nashik', 'Maharashtra', 422001),\n(204, 'Thane Branch', 'Thane', 'Maharashtra', 400601),\n(205, 'Panvel Branch', 'Panvel', 'Maharashtra', 410206);",
      rows: [
        { branch_id: 201, branch_name: "Main Branch", city: "Mumbai", state: "Maharashtra", pincode: 400001 },
        { branch_id: 202, branch_name: "Pune Branch", city: "Pune", state: "Maharashtra", pincode: 411001 },
        { branch_id: 203, branch_name: "Nashik Branch", city: "Nashik", state: "Maharashtra", pincode: 422001 },
        { branch_id: 204, branch_name: "Thane Branch", city: "Thane", state: "Maharashtra", pincode: 400601 },
        { branch_id: 205, branch_name: "Panvel Branch", city: "Panvel", state: "Maharashtra", pincode: 410206 }
      ]
    },

    Couriers: {
      section: "4.4",
      category: "Core Entities",
      description:
        "Central booking ledger storing courier ID, sender ID, receiver ID, booking date, and parcel weight in kilograms.",
      columns: [
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "sender_id", label: "Sender ID", type: "INT" },
        { key: "receiver_id", label: "Receiver ID", type: "INT" },
        { key: "booking_date", label: "Booking Date", type: "DATE" },
        { key: "weight", label: "Weight (kg)", type: "FLOAT", badge: "NOT NULL" }
      ],
      createSql:
        "CREATE TABLE Couriers (\n    courier_id INT,\n    sender_id INT,\n    receiver_id INT,\n    booking_date DATE,\n    weight FLOAT\n);",
      insertSql:
        "INSERT INTO Couriers VALUES\n(301, 101, 102, '2026-01-10', 2.5),\n(302, 102, 103, '2026-01-11', 5.0),\n(303, 103, 104, '2026-01-12', 1.5),\n(304, 104, 105, '2026-01-13', 3.0),\n(305, 105, 101, '2026-01-14', 4.5);",
      rows: [
        { courier_id: 301, sender_id: 101, receiver_id: 102, booking_date: "2026-01-10", weight: 2.5 },
        { courier_id: 302, sender_id: 102, receiver_id: 103, booking_date: "2026-01-11", weight: 5.0 },
        { courier_id: 303, sender_id: 103, receiver_id: 104, booking_date: "2026-01-12", weight: 1.5 },
        { courier_id: 304, sender_id: 104, receiver_id: 105, booking_date: "2026-01-13", weight: 3.0 },
        { courier_id: 305, sender_id: 105, receiver_id: 101, booking_date: "2026-01-14", weight: 4.5 }
      ]
    },

    Shipments: {
      section: "4.5",
      category: "Logistics & Transit",
      description:
        "Tracks inter-city transportation schedules including source city, destination city, and expected delivery date.",
      columns: [
        { key: "shipment_id", label: "Shipment ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "source_city", label: "Source City", type: "VARCHAR(50)" },
        { key: "destination_city", label: "Destination City", type: "VARCHAR(50)" },
        { key: "delivery_date", label: "Expected Delivery", type: "DATE" }
      ],
      createSql:
        "CREATE TABLE Shipments (\n    shipment_id INT,\n    courier_id INT,\n    source_city VARCHAR(50),\n    destination_city VARCHAR(50),\n    delivery_date DATE\n);",
      insertSql:
        "INSERT INTO Shipments VALUES\n(401, 301, 'Mumbai', 'Pune', '2026-01-12'),\n(402, 302, 'Pune', 'Nashik', '2026-01-14'),\n(403, 303, 'Nashik', 'Thane', '2026-01-15'),\n(404, 304, 'Thane', 'Panvel', '2026-01-16'),\n(405, 305, 'Panvel', 'Mumbai', '2026-01-17');",
      rows: [
        { shipment_id: 401, courier_id: 301, source_city: "Mumbai", destination_city: "Pune", delivery_date: "2026-01-12" },
        { shipment_id: 402, courier_id: 302, source_city: "Pune", destination_city: "Nashik", delivery_date: "2026-01-14" },
        { shipment_id: 403, courier_id: 303, source_city: "Nashik", destination_city: "Thane", delivery_date: "2026-01-15" },
        { shipment_id: 404, courier_id: 304, source_city: "Thane", destination_city: "Panvel", delivery_date: "2026-01-16" },
        { shipment_id: 405, courier_id: 305, source_city: "Panvel", destination_city: "Mumbai", delivery_date: "2026-01-17" }
      ]
    },

    Payments: {
      section: "4.6",
      category: "Finance & Protection",
      description:
        "Maintains billing records for courier services including amount paid, transaction date, and payment mode (UPI, Cash, or Card).",
      columns: [
        { key: "payment_id", label: "Payment ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "amount", label: "Amount (INR)", type: "DECIMAL(10,2)" },
        { key: "payment_date", label: "Payment Date", type: "DATE" },
        { key: "payment_mode", label: "Mode", type: "VARCHAR(30)", badge: "DEFAULT 'Cash'" }
      ],
      createSql:
        "CREATE TABLE Payments (\n    payment_id INT,\n    courier_id INT,\n    amount DECIMAL(10,2),\n    payment_date DATE,\n    payment_mode VARCHAR(30)\n);",
      insertSql:
        "INSERT INTO Payments VALUES\n(501, 301, 500, '2026-01-10', 'UPI'),\n(502, 302, 750, '2026-01-11', 'Cash'),\n(503, 303, 300, '2026-01-12', 'Card'),\n(504, 304, 600, '2026-01-13', 'UPI'),\n(505, 305, 900, '2026-01-14', 'Cash');",
      rows: [
        { payment_id: 501, courier_id: 301, amount: 500, payment_date: "2026-01-10", payment_mode: "UPI" },
        { payment_id: 502, courier_id: 302, amount: 750, payment_date: "2026-01-11", payment_mode: "Cash" },
        { payment_id: 503, courier_id: 303, amount: 300, payment_date: "2026-01-12", payment_mode: "Card" },
        { payment_id: 504, courier_id: 304, amount: 600, payment_date: "2026-01-13", payment_mode: "UPI" },
        { payment_id: 505, courier_id: 305, amount: 900, payment_date: "2026-01-14", payment_mode: "Cash" }
      ]
    },

    Vehicles: {
      section: "4.7",
      category: "Fleet & Personnel",
      description:
        "Catalogs transport fleet assets with registration number, vehicle class (Truck, Van, Bike), carrying capacity, and fuel type.",
      columns: [
        { key: "vehicle_id", label: "Vehicle ID", type: "INT" },
        { key: "vehicle_number", label: "Registration No.", type: "VARCHAR(20)" },
        { key: "vehicle_type", label: "Type", type: "VARCHAR(50)" },
        { key: "capacity", label: "Capacity (kg)", type: "FLOAT" },
        { key: "fuel_type", label: "Fuel Type", type: "VARCHAR(30)" }
      ],
      createSql:
        "CREATE TABLE Vehicles (\n    vehicle_id INT,\n    vehicle_number VARCHAR(20),\n    vehicle_type VARCHAR(50),\n    capacity FLOAT,\n    fuel_type VARCHAR(30)\n);",
      insertSql:
        "INSERT INTO Vehicles VALUES\n(601, 'MH01AB1234', 'Truck', 1000, 'Diesel'),\n(602, 'MH12CD5678', 'Van', 500, 'Petrol'),\n(603, 'MH15EF9012', 'Bike', 50, 'Petrol'),\n(604, 'MH04GH3456', 'Truck', 1500, 'Diesel'),\n(605, 'MH46IJ7890', 'Van', 700, 'CNG');",
      rows: [
        { vehicle_id: 601, vehicle_number: "MH01AB1234", vehicle_type: "Truck", capacity: 1000, fuel_type: "Diesel" },
        { vehicle_id: 602, vehicle_number: "MH12CD5678", vehicle_type: "Van", capacity: 500, fuel_type: "Petrol" },
        { vehicle_id: 603, vehicle_number: "MH15EF9012", vehicle_type: "Bike", capacity: 50, fuel_type: "Petrol" },
        { vehicle_id: 604, vehicle_number: "MH04GH3456", vehicle_type: "Truck", capacity: 1500, fuel_type: "Diesel" },
        { vehicle_id: 605, vehicle_number: "MH46IJ7890", vehicle_type: "Van", capacity: 700, fuel_type: "CNG" }
      ]
    },

    Delivery_Staff: {
      section: "4.8",
      category: "Fleet & Personnel",
      description:
        "Stores courier field agents, contact phone numbers, assigned regional branch ID, and live availability status.",
      columns: [
        { key: "staff_id", label: "Staff ID", type: "INT" },
        { key: "staff_name", label: "Staff Name", type: "VARCHAR(50)" },
        { key: "phone", label: "Phone", type: "VARCHAR(15)" },
        { key: "branch_id", label: "Branch ID", type: "INT" },
        { key: "availability", label: "Availability", type: "VARCHAR(20)" }
      ],
      createSql:
        "CREATE TABLE Delivery_Staff (\n    staff_id INT,\n    staff_name VARCHAR(50),\n    phone VARCHAR(15),\n    branch_id INT,\n    availability VARCHAR(20)\n);",
      insertSql:
        "INSERT INTO Delivery_Staff VALUES\n(701, 'Vikas', '9876500001', 201, 'Available'),\n(702, 'Suresh', '9876500002', 202, 'Busy'),\n(703, 'Karan', '9876500003', 203, 'Available'),\n(704, 'Manish', '9876500004', 204, 'Busy'),\n(705, 'Akash', '9876500005', 205, 'Available');",
      rows: [
        { staff_id: 701, staff_name: "Vikas", phone: "9876500001", branch_id: 201, availability: "Available" },
        { staff_id: 702, staff_name: "Suresh", phone: "9876500002", branch_id: 202, availability: "Busy" },
        { staff_id: 703, staff_name: "Karan", phone: "9876500003", branch_id: 203, availability: "Available" },
        { staff_id: 704, staff_name: "Manish", phone: "9876500004", branch_id: 204, availability: "Busy" },
        { staff_id: 705, staff_name: "Akash", phone: "9876500005", branch_id: 205, availability: "Available" }
      ]
    },

    Tracking: {
      section: "4.9",
      category: "Logistics & Transit",
      description:
        "Logs real-time location checkpoints, parcel status (Dispatched, In Transit, Out for Delivery, Delivered), and update timestamps.",
      columns: [
        { key: "tracking_id", label: "Tracking ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "current_location", label: "Current Location", type: "VARCHAR(50)" },
        { key: "status", label: "Status", type: "VARCHAR(50)" },
        { key: "update_time", label: "Update Time", type: "DATETIME" }
      ],
      createSql:
        "CREATE TABLE Tracking (\n    tracking_id INT,\n    courier_id INT,\n    current_location VARCHAR(50),\n    status VARCHAR(50),\n    update_time DATETIME\n);",
      insertSql:
        "INSERT INTO Tracking VALUES\n(801, 301, 'Mumbai', 'Dispatched', '2026-01-10 10:30:00'),\n(802, 302, 'Pune', 'In Transit', '2026-01-11 11:00:00'),\n(803, 303, 'Nashik', 'In Transit', '2026-01-12 12:00:00'),\n(804, 304, 'Thane', 'Out for Delivery', '2026-01-13 13:00:00'),\n(805, 305, 'Panvel', 'Delivered', '2026-01-14 14:00:00');",
      rows: [
        { tracking_id: 801, courier_id: 301, current_location: "Mumbai", status: "Dispatched", update_time: "2026-01-10 10:30:00" },
        { tracking_id: 802, courier_id: 302, current_location: "Pune", status: "In Transit", update_time: "2026-01-11 11:00:00" },
        { tracking_id: 803, courier_id: 303, current_location: "Nashik", status: "In Transit", update_time: "2026-01-12 12:00:00" },
        { tracking_id: 804, courier_id: 304, current_location: "Thane", status: "Out for Delivery", update_time: "2026-01-13 13:00:00" },
        { tracking_id: 805, courier_id: 305, current_location: "Panvel", status: "Delivered", update_time: "2026-01-14 14:00:00" }
      ]
    },

    Delivery: {
      section: "4.10",
      category: "Logistics & Transit",
      description:
        "Tracks final-mile handoff assignments linking each courier with its assigned delivery staff member, status, and delivery date.",
      columns: [
        { key: "delivery_id", label: "Delivery ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "staff_id", label: "Staff ID", type: "INT" },
        { key: "delivery_status", label: "Delivery Status", type: "VARCHAR(50)" },
        { key: "delivery_date", label: "Delivery Date", type: "DATE" }
      ],
      createSql:
        "CREATE TABLE Delivery (\n    delivery_id INT,\n    courier_id INT,\n    staff_id INT,\n    delivery_status VARCHAR(50),\n    delivery_date DATE\n);",
      insertSql:
        "INSERT INTO Delivery VALUES\n(901, 301, 701, 'Delivered', '2026-01-12'),\n(902, 302, 702, 'Pending', '2026-01-14'),\n(903, 303, 703, 'In Transit', '2026-01-15'),\n(904, 304, 704, 'Delivered', '2026-01-16'),\n(905, 305, 705, 'Pending', '2026-01-17');",
      rows: [
        { delivery_id: 901, courier_id: 301, staff_id: 701, delivery_status: "Delivered", delivery_date: "2026-01-12" },
        { delivery_id: 902, courier_id: 302, staff_id: 702, delivery_status: "Pending", delivery_date: "2026-01-14" },
        { delivery_id: 903, courier_id: 303, staff_id: 703, delivery_status: "In Transit", delivery_date: "2026-01-15" },
        { delivery_id: 904, courier_id: 304, staff_id: 704, delivery_status: "Delivered", delivery_date: "2026-01-16" },
        { delivery_id: 905, courier_id: 305, staff_id: 705, delivery_status: "Pending", delivery_date: "2026-01-17" }
      ]
    },

    Complaints: {
      section: "4.11",
      category: "Customer Experience",
      description:
        "Registers customer service tickets tied to specific customers and couriers with issue descriptions and filing dates.",
      columns: [
        { key: "complaint_id", label: "Complaint ID", type: "INT" },
        { key: "customer_id", label: "Customer ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "complaint", label: "Complaint", type: "VARCHAR(200)" },
        { key: "complaint_date", label: "Complaint Date", type: "DATE" }
      ],
      createSql:
        "CREATE TABLE Complaints (\n    complaint_id INT,\n    customer_id INT,\n    courier_id INT,\n    complaint VARCHAR(200),\n    complaint_date DATE\n);",
      insertSql:
        "INSERT INTO Complaints VALUES\n(1001, 101, 301, 'Late delivery', '2026-01-13'),\n(1002, 102, 302, 'Damaged package', '2026-01-14'),\n(1003, 103, 303, 'Wrong address', '2026-01-15'),\n(1004, 104, 304, 'Package delay', '2026-01-16'),\n(1005, 105, 305, 'Missing item', '2026-01-17');",
      rows: [
        { complaint_id: 1001, customer_id: 101, courier_id: 301, complaint: "Late delivery", complaint_date: "2026-01-13" },
        { complaint_id: 1002, customer_id: 102, courier_id: 302, complaint: "Damaged package", complaint_date: "2026-01-14" },
        { complaint_id: 1003, customer_id: 103, courier_id: 303, complaint: "Wrong address", complaint_date: "2026-01-15" },
        { complaint_id: 1004, customer_id: 104, courier_id: 304, complaint: "Package delay", complaint_date: "2026-01-16" },
        { complaint_id: 1005, customer_id: 105, courier_id: 305, complaint: "Missing item", complaint_date: "2026-01-17" }
      ]
    },

    Feedback: {
      section: "4.12",
      category: "Customer Experience",
      description:
        "Records customer ratings (1–5) and service comments to measure satisfaction across completed deliveries.",
      columns: [
        { key: "feedback_id", label: "Feedback ID", type: "INT" },
        { key: "customer_id", label: "Customer ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "rating", label: "Rating", type: "INT" },
        { key: "comments", label: "Comments", type: "VARCHAR(200)" }
      ],
      createSql:
        "CREATE TABLE Feedback (\n    feedback_id INT,\n    customer_id INT,\n    courier_id INT,\n    rating INT,\n    comments VARCHAR(200)\n);",
      insertSql:
        "INSERT INTO Feedback VALUES\n(1101, 101, 301, 5, 'Excellent service'),\n(1102, 102, 302, 4, 'Good service'),\n(1103, 103, 303, 3, 'Average service'),\n(1104, 104, 304, 5, 'Very good service'),\n(1105, 105, 305, 4, 'Satisfied');",
      rows: [
        { feedback_id: 1101, customer_id: 101, courier_id: 301, rating: 5, comments: "Excellent service" },
        { feedback_id: 1102, customer_id: 102, courier_id: 302, rating: 4, comments: "Good service" },
        { feedback_id: 1103, customer_id: 103, courier_id: 303, rating: 3, comments: "Average service" },
        { feedback_id: 1104, customer_id: 104, courier_id: 304, rating: 5, comments: "Very good service" },
        { feedback_id: 1105, customer_id: 105, courier_id: 305, rating: 4, comments: "Satisfied" }
      ]
    },

    Routes: {
      section: "4.13",
      category: "Logistics & Transit",
      description:
        "Stores transit route corridors connecting Maharashtra hubs along with exact road distance in kilometers.",
      columns: [
        { key: "route_id", label: "Route ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "source_city", label: "Source City", type: "VARCHAR(50)" },
        { key: "destination_city", label: "Destination City", type: "VARCHAR(50)" },
        { key: "distance", label: "Distance (km)", type: "FLOAT" }
      ],
      createSql:
        "CREATE TABLE Routes (\n    route_id INT,\n    courier_id INT,\n    source_city VARCHAR(50),\n    destination_city VARCHAR(50),\n    distance FLOAT\n);",
      insertSql:
        "INSERT INTO Routes VALUES\n(1201, 301, 'Mumbai', 'Pune', 150.5),\n(1202, 302, 'Pune', 'Nashik', 210.0),\n(1203, 303, 'Nashik', 'Thane', 175.5),\n(1204, 304, 'Thane', 'Panvel', 45.0),\n(1205, 305, 'Panvel', 'Mumbai', 55.0);",
      rows: [
        { route_id: 1201, courier_id: 301, source_city: "Mumbai", destination_city: "Pune", distance: 150.5 },
        { route_id: 1202, courier_id: 302, source_city: "Pune", destination_city: "Nashik", distance: 210.0 },
        { route_id: 1203, courier_id: 303, source_city: "Nashik", destination_city: "Thane", distance: 175.5 },
        { route_id: 1204, courier_id: 304, source_city: "Thane", destination_city: "Panvel", distance: 45.0 },
        { route_id: 1205, courier_id: 305, source_city: "Panvel", destination_city: "Mumbai", distance: 55.0 }
      ]
    },

    Insurance: {
      section: "4.14",
      category: "Finance & Protection",
      description:
        "Tracks parcel insurance policies including underwriting insurer, coverage amount in INR, and policy activation status.",
      columns: [
        { key: "insurance_id", label: "Insurance ID", type: "INT" },
        { key: "courier_id", label: "Courier ID", type: "INT" },
        { key: "insurance_company", label: "Insurance Company", type: "VARCHAR(50)" },
        { key: "insurance_amount", label: "Coverage (INR)", type: "DECIMAL(10,2)" },
        { key: "insurance_status", label: "Policy Status", type: "VARCHAR(30)" }
      ],
      createSql:
        "CREATE TABLE Insurance (\n    insurance_id INT,\n    courier_id INT,\n    insurance_company VARCHAR(50),\n    insurance_amount DECIMAL(10,2),\n    insurance_status VARCHAR(30)\n);",
      insertSql:
        "INSERT INTO Insurance VALUES\n(1301, 301, 'LIC', 10000, 'Active'),\n(1302, 302, 'HDFC Ergo', 15000, 'Active'),\n(1303, 303, 'ICICI Lombard', 12000, 'Active'),\n(1304, 304, 'Bajaj Allianz', 20000, 'Pending'),\n(1305, 305, 'Tata AIG', 18000, 'Active');",
      rows: [
        { insurance_id: 1301, courier_id: 301, insurance_company: "LIC", insurance_amount: 10000, insurance_status: "Active" },
        { insurance_id: 1302, courier_id: 302, insurance_company: "HDFC Ergo", insurance_amount: 15000, insurance_status: "Active" },
        { insurance_id: 1303, courier_id: 303, insurance_company: "ICICI Lombard", insurance_amount: 12000, insurance_status: "Active" },
        { insurance_id: 1304, courier_id: 304, insurance_company: "Bajaj Allianz", insurance_amount: 20000, insurance_status: "Pending" },
        { insurance_id: 1305, courier_id: 305, insurance_company: "Tata AIG", insurance_amount: 18000, insurance_status: "Active" }
      ]
    }
  }
};
