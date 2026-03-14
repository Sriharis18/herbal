require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'herbal_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test DB Connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to MySQL:', err.message);
        console.error('Make sure MySQL is running, the database exists, and credentials are correct in .env');
    } else {
        console.log('Successfully connected to MySQL Database "herbal_db"');
        connection.release();
    }
});

// --- API ENDPOINTS ---

// 1. Get Booked Dates
app.get('/api/appointments/booked-dates', (req, res) => {
    const query = 'SELECT DISTINCT DATE_FORMAT(date, "%Y-%m-%d") as date FROM appointments';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching booked dates:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        const dates = results.map(row => row.date);
        res.json(dates);
    });
});

// 2. Book an Appointment
app.post('/api/appointments', (req, res) => {
    const { name, phone, serviceType, date, address } = req.body;

    // Validation
    if (!name || !phone || !serviceType || !date || !address) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    // Check if date is already booked
    const checkQuery = 'SELECT id FROM appointments WHERE date = ?';
    db.query(checkQuery, [date], (err, results) => {
        if (err) {
            console.error('Error checking date:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (results.length > 0) {
            return res.status(400).json({ success: false, message: 'This date is already booked. Please choose another.' });
        }

        // Insert new appointment
        const insertQuery = 'INSERT INTO appointments (name, phone, serviceType, date, address) VALUES (?, ?, ?, ?, ?)';
        db.query(insertQuery, [name, phone, serviceType, date, address], (insertErr, result) => {
            if (insertErr) {
                console.error('Error booking appointment:', insertErr);
                return res.status(500).json({ success: false, message: 'Database error while booking' });
            }
            res.json({ success: true, message: 'Appointment booked successfully!' });
        });
    });
});

// 3. Get All Appointments (for Admin Dashboard)
app.get('/api/appointments', (req, res) => {
    const query = 'SELECT *, DATE_FORMAT(date, "%Y-%m-%d") as formattedDate FROM appointments ORDER BY bookingTime DESC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching appointments:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }
        res.json(results);
    });
});

// 4. Admin Login
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    const query = 'SELECT id FROM admins WHERE username = ? AND password = ?';
    db.query(query, [username, password], (err, results) => {
        if (err) {
            console.error('Error during login:', err);
            return res.status(500).json({ success: false, message: 'Database error' });
        }

        if (results.length > 0) {
            res.json({ success: true, message: 'Login successful' });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials. (Note: Username is Case-Sensitive)' });
        }
    });
});

// Start server
app.listen(port, () => {
    console.log(`Backend server running on http://localhost:${port}`);
});
