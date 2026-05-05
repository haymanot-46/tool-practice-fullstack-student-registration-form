const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MySQL Database Configuration - Read from .env
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'haymanot',
    password: process.env.DB_PASSWORD || 'haymanot',
    database: process.env.DB_NAME || 'student_db',
    port: process.env.DB_PORT || 3306
};

console.log('📊 Attempting to connect with config:');
console.log(`   Host: ${dbConfig.host}`);
console.log(`   User: ${dbConfig.user}`);
console.log(`   Password: ${dbConfig.password === '' ? '(empty)' : '*****'}`);
console.log(`   Database: ${dbConfig.database}`);
console.log(`   Port: ${dbConfig.port}`);

// Create MySQL connection
const db = mysql.createConnection(dbConfig);

// Connect to MySQL
db.connect((err) => {
    if (err) {
        console.error('❌ Database connection failed:', err);
        console.log('\n💡 Troubleshooting tips:');
        console.log('1. Make sure MAMP MySQL is running');
        console.log('2. Check if database "student_db" exists');
        console.log('3. Verify credentials in .env file');
        return;
    }
    console.log('✅ Connected to MySQL database successfully!');
});

// ========== API ROUTES ==========

// 1. TEST ROUTE
app.get('/api/test', (req, res) => {
    res.json({ message: 'Server is running with MAMP MySQL!' });
});

// 2. REGISTER NEW STUDENT (POST)
app.post('/api/students', (req, res) => {
    const { student_name, father_name, age, student_id, gender, department } = req.body;
    
    // Validation
    if (!student_name || !father_name || !age || !student_id || !gender || !department) {
        return res.status(400).json({ 
            success: false, 
            message: 'All fields are required!' 
        });
    }
    
    // SQL query to insert student
    const sql = `INSERT INTO students (student_name, father_name, age, student_id, gender, department) 
                 VALUES (?, ?, ?, ?, ?, ?)`;
    
    db.query(sql, [student_name, father_name, age, student_id, gender, department], (err, result) => {
        if (err) {
            // Check for duplicate student_id
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Student ID already exists!' 
                });
            }
            console.error('Database Error:', err);
            return res.status(500).json({ 
                success: false, 
                message: 'Database error: ' + err.message
            });
        }
        
        res.status(201).json({
            success: true,
            message: 'Student registered successfully!',
            studentId: result.insertId
        });
    });
});

// 3. GET ALL STUDENTS (GET)
app.get('/api/students', (req, res) => {
    const sql = 'SELECT * FROM students ORDER BY created_at DESC';
    
    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ 
                success: false, 
                message: 'Database error' 
            });
        }
        
        res.json({
            success: true,
            students: results
        });
    });
});

// 4. DELETE STUDENT (DELETE)
app.delete('/api/students/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'DELETE FROM students WHERE id = ?';
    
    db.query(sql, [studentId], (err, result) => {
        if (err) {
            console.error('Error:', err);
            return res.status(500).json({ 
                success: false, 
                message: 'Database error' 
            });
        }
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Student not found' 
            });
        }
        
        res.json({
            success: true,
            message: 'Student deleted successfully!'
        });
    });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API endpoints ready:`);
    console.log(`   POST   http://localhost:${PORT}/api/students`);
    console.log(`   GET    http://localhost:${PORT}/api/students`);
    console.log(`   DELETE http://localhost:${PORT}/api/students/:id\n`);
});