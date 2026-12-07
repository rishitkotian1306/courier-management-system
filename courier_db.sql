-- ============================================================================
-- COURIER MANAGEMENT SYSTEM — MySQL Database Script (courier_db)
-- Extracted from Courier_Management_System_Documentation_Revised
-- Members: Atharva Kadam, Aaryan Kochale, Rishit Kotian,
--          Aryan Lad, Naveen Yadav, Mohit Yeole
-- ============================================================================

CREATE DATABASE IF NOT EXISTS courier_db;
USE courier_db;

-- ----------------------------------------------------------------------------
-- 4. TABLE CREATION (14 Tables)
-- ----------------------------------------------------------------------------

CREATE TABLE Customers (
    customer_id INT,
    customer_name VARCHAR(50),
    phone VARCHAR(15),
    email VARCHAR(100),
    address VARCHAR(100)
);

CREATE TABLE Employees (
    employee_id INT,
    employee_name VARCHAR(50),
    designation VARCHAR(50),
    salary DECIMAL(10,2),
    joining_date DATE
);

CREATE TABLE Branches (
    branch_id INT,
    branch_name VARCHAR(50),
    city VARCHAR(50),
    state VARCHAR(50),
    pincode INT
);

CREATE TABLE Couriers (
    courier_id INT,
    sender_id INT,
    receiver_id INT,
    booking_date DATE,
    weight FLOAT
);

CREATE TABLE Shipments (
    shipment_id INT,
    courier_id INT,
    source_city VARCHAR(50),
    destination_city VARCHAR(50),
    delivery_date DATE
);

CREATE TABLE Payments (
    payment_id INT,
    courier_id INT,
    amount DECIMAL(10,2),
    payment_date DATE,
    payment_mode VARCHAR(30)
);

CREATE TABLE Vehicles (
    vehicle_id INT,
    vehicle_number VARCHAR(20),
    vehicle_type VARCHAR(50),
    capacity FLOAT,
    fuel_type VARCHAR(30)
);

CREATE TABLE Delivery_Staff (
    staff_id INT,
    staff_name VARCHAR(50),
    phone VARCHAR(15),
    branch_id INT,
    availability VARCHAR(20)
);

CREATE TABLE Tracking (
    tracking_id INT,
    courier_id INT,
    current_location VARCHAR(50),
    status VARCHAR(50),
    update_time DATETIME
);

CREATE TABLE Delivery (
    delivery_id INT,
    courier_id INT,
    staff_id INT,
    delivery_status VARCHAR(50),
    delivery_date DATE
);

CREATE TABLE Complaints (
    complaint_id INT,
    customer_id INT,
    courier_id INT,
    complaint VARCHAR(200),
    complaint_date DATE
);

CREATE TABLE Feedback (
    feedback_id INT,
    customer_id INT,
    courier_id INT,
    rating INT,
    comments VARCHAR(200)
);

CREATE TABLE Routes (
    route_id INT,
    courier_id INT,
    source_city VARCHAR(50),
    destination_city VARCHAR(50),
    distance FLOAT
);

CREATE TABLE Insurance (
    insurance_id INT,
    courier_id INT,
    insurance_company VARCHAR(50),
    insurance_amount DECIMAL(10,2),
    insurance_status VARCHAR(30)
);

-- ----------------------------------------------------------------------------
-- 5. INSERTING DATA INTO TABLES
-- ----------------------------------------------------------------------------

INSERT INTO Customers VALUES
(101, 'Rahul Sharma', '9876543210', 'rahul@gmail.com', 'Mumbai'),
(102, 'Priya Patil', '9876543211', 'priya@gmail.com', 'Pune'),
(103, 'Amit Shah', '9876543212', 'amit@gmail.com', 'Nashik'),
(104, 'Sneha Joshi', '9876543213', 'sneha@gmail.com', 'Thane'),
(105, 'Rohan Mehta', '9876543214', 'rohan@gmail.com', 'Panvel');

INSERT INTO Employees VALUES
(1, 'Aaryan', 'Manager', 50000, '2024-01-10'),
(2, 'Aryan', 'Developer', 35000, '2024-02-15'),
(3, 'Atharva', 'Accountant', 30000, '2024-03-20'),
(4, 'Rishit', 'Delivery Manager', 40000, '2024-04-05'),
(5, 'Naveen', 'HR', 32000, '2024-05-12'),
(6, 'Mohit', 'Delivery Executive', 25000, '2024-06-18'),
(7, 'Yashraj', 'Supervisor', 38000, '2024-07-22');

INSERT INTO Branches VALUES
(201, 'Main Branch', 'Mumbai', 'Maharashtra', 400001),
(202, 'Pune Branch', 'Pune', 'Maharashtra', 411001),
(203, 'Nashik Branch', 'Nashik', 'Maharashtra', 422001),
(204, 'Thane Branch', 'Thane', 'Maharashtra', 400601),
(205, 'Panvel Branch', 'Panvel', 'Maharashtra', 410206);

INSERT INTO Couriers VALUES
(301, 101, 102, '2026-01-10', 2.5),
(302, 102, 103, '2026-01-11', 5.0),
(303, 103, 104, '2026-01-12', 1.5),
(304, 104, 105, '2026-01-13', 3.0),
(305, 105, 101, '2026-01-14', 4.5);

INSERT INTO Shipments VALUES
(401, 301, 'Mumbai', 'Pune', '2026-01-12'),
(402, 302, 'Pune', 'Nashik', '2026-01-14'),
(403, 303, 'Nashik', 'Thane', '2026-01-15'),
(404, 304, 'Thane', 'Panvel', '2026-01-16'),
(405, 305, 'Panvel', 'Mumbai', '2026-01-17');

INSERT INTO Payments VALUES
(501, 301, 500, '2026-01-10', 'UPI'),
(502, 302, 750, '2026-01-11', 'Cash'),
(503, 303, 300, '2026-01-12', 'Card'),
(504, 304, 600, '2026-01-13', 'UPI'),
(505, 305, 900, '2026-01-14', 'Cash');

INSERT INTO Vehicles VALUES
(601, 'MH01AB1234', 'Truck', 1000, 'Diesel'),
(602, 'MH12CD5678', 'Van', 500, 'Petrol'),
(603, 'MH15EF9012', 'Bike', 50, 'Petrol'),
(604, 'MH04GH3456', 'Truck', 1500, 'Diesel'),
(605, 'MH46IJ7890', 'Van', 700, 'CNG');

INSERT INTO Delivery_Staff VALUES
(701, 'Vikas', '9876500001', 201, 'Available'),
(702, 'Suresh', '9876500002', 202, 'Busy'),
(703, 'Karan', '9876500003', 203, 'Available'),
(704, 'Manish', '9876500004', 204, 'Busy'),
(705, 'Akash', '9876500005', 205, 'Available');

INSERT INTO Tracking VALUES
(801, 301, 'Mumbai', 'Dispatched', '2026-01-10 10:30:00'),
(802, 302, 'Pune', 'In Transit', '2026-01-11 11:00:00'),
(803, 303, 'Nashik', 'In Transit', '2026-01-12 12:00:00'),
(804, 304, 'Thane', 'Out for Delivery', '2026-01-13 13:00:00'),
(805, 305, 'Panvel', 'Delivered', '2026-01-14 14:00:00');

INSERT INTO Delivery VALUES
(901, 301, 701, 'Delivered', '2026-01-12'),
(902, 302, 702, 'Pending', '2026-01-14'),
(903, 303, 703, 'In Transit', '2026-01-15'),
(904, 304, 704, 'Delivered', '2026-01-16'),
(905, 305, 705, 'Pending', '2026-01-17');

INSERT INTO Complaints VALUES
(1001, 101, 301, 'Late delivery', '2026-01-13'),
(1002, 102, 302, 'Damaged package', '2026-01-14'),
(1003, 103, 303, 'Wrong address', '2026-01-15'),
(1004, 104, 304, 'Package delay', '2026-01-16'),
(1005, 105, 305, 'Missing item', '2026-01-17');

INSERT INTO Feedback VALUES
(1101, 101, 301, 5, 'Excellent service'),
(1102, 102, 302, 4, 'Good service'),
(1103, 103, 303, 3, 'Average service'),
(1104, 104, 304, 5, 'Very good service'),
(1105, 105, 305, 4, 'Satisfied');

INSERT INTO Routes VALUES
(1201, 301, 'Mumbai', 'Pune', 150.5),
(1202, 302, 'Pune', 'Nashik', 210.0),
(1203, 303, 'Nashik', 'Thane', 175.5),
(1204, 304, 'Thane', 'Panvel', 45.0),
(1205, 305, 'Panvel', 'Mumbai', 55.0);

INSERT INTO Insurance VALUES
(1301, 301, 'LIC', 10000, 'Active'),
(1302, 302, 'HDFC Ergo', 15000, 'Active'),
(1303, 303, 'ICICI Lombard', 12000, 'Active'),
(1304, 304, 'Bajaj Allianz', 20000, 'Pending'),
(1305, 305, 'Tata AIG', 18000, 'Active');

-- ----------------------------------------------------------------------------
-- 6. ADDING CONSTRAINTS USING ALTER TABLE
-- ----------------------------------------------------------------------------

ALTER TABLE Customers
ADD PRIMARY KEY (customer_id);

ALTER TABLE Employees
ADD CONSTRAINT unique_employee_name UNIQUE (employee_name);

ALTER TABLE Couriers
MODIFY weight FLOAT NOT NULL;

ALTER TABLE Payments
ALTER payment_mode SET DEFAULT 'Cash';

-- ----------------------------------------------------------------------------
-- 7. DISPLAYING ALL RECORDS
-- ----------------------------------------------------------------------------

SELECT * FROM Customers;
SELECT * FROM Employees;
SELECT * FROM Branches;
SELECT * FROM Couriers;
SELECT * FROM Shipments;
SELECT * FROM Payments;
SELECT * FROM Vehicles;
SELECT * FROM Delivery_Staff;
SELECT * FROM Tracking;
SELECT * FROM Delivery;
SELECT * FROM Complaints;
SELECT * FROM Feedback;
SELECT * FROM Routes;
SELECT * FROM Insurance;
