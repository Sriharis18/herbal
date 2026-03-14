-- Create Database
CREATE DATABASE IF NOT EXISTS herbal_db;
USE herbal_db;

-- Create Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    serviceType VARCHAR(50) NOT NULL,
    date DATE NOT NULL,
    address TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    bookingTime DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Create Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

-- Insert Default Admin User 
-- (Note: In a true production environment, passwords should be hashed. Using plain text here for simplicity as per original flow)
INSERT IGNORE INTO admins (username, password) VALUES ('Vinayak', 'vinayak@123');
