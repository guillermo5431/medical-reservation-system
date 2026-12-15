const express = require('express');
const cors = require('cors');
const pool = require('./db');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const rateLimit = require('express-rate-limit'); // Rate limiting middleware
const helmet = require('helmet'); // Security middleware

const app = express();
const port = process.env.PORT || 3001;

// Secret key for JWT
const jwtSecret = process.env.JWT_SECRET || 'your_jwt_secret_key';

//Middleware
app.use(cors());
app.use(express.json());
app.use(helmet()); // adds security headers to all responses

// Rate limiter for login routes
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Limit each IP to 10 login requests per windowMs
    message: 'Too many login attempts from this IP, please try again after 15 minutes.'
});

// JWT Verification Middleware
const verifyJWT = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access Denied' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const verified = jwt.verify(token, jwtSecret);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

app.post('/partner/login', async (req, res) => {
    const {email, password } = req.body;

    try {
        // Check for the partner in the user table (admin or doctor)
        const [userResult] = await pool.query('SELECT * FROM user WHERE email = ?', [email]);


        if (userResult.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password'});
        }

        const user = userResult[0];

        //Verify the password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }

        // Create JWT token
        const token = jwt.sign({ id: user.id, role: user.role }, jwtSecret, { expiresIn: '1h'});
        res.json({ message: 'Login successful', token, userRole: user.role });
    } catch (err) {
        console.error('Error during partner login', err);
        res.status(500).send('Error during login');
    }
});

// Partner Sign-Up
app.post('/partner/signup', async (req, res) => {
    const {name, email, phone, desiredLocation, specialty, password, role } = req.body;

    // Input validation
    if (!name || !email || !password || !desiredLocation || !role) {
        return res.status(400).json({ message: 'Please provide all required fields.'});
    }

    // Start a transaction
    const connection = await pool.getConnection(); 

    try {
        await connection.beginTransaction(); // Begin the transaction

        // Hash the password 
        const hashedPassword = await bcrypt.hash(password, 10);

        // SQL query to insert a new user
        const [userResult] = await connection.query(
            'INSERT INTO user (email, password, phone_number, role) VALUES (?, ?, ?, ?)',
            [email, hashedPassword, phone, role]
        );
        const user_id = userResult.insertId;

        // Insert into role-specific table 
        if (role === 'admin') {
            await connection.query(
                'INSERT INTO admin (user_id, office_id, name) VALUES (?, ?, ?)',
                [user_id, desiredLocation, name]
            )
        } else if (role === 'doctor') {
            await connection.query(
                'INSERT INTO doctor (user_id, office_id, specialty, name) VALUES (?, ?, ?, ?)',
                [user_id, desiredLocation, specialty, name]
            );
        }

        await connection.commit(); // Commit the transaction if everything is successful

        res.status(201).json({ message: 'Partner registered successfully' });
    } catch (err) {
        await connection.rollback(); // Rollback the transaction in case of any error
        console.error('Error during partneer sign-up', err);
        res.status(500).json({ error: 'Database error while registering partner' })
    } finally {
        connection.release(); // 
    }
});

//Patient Login
app.post('/patient/login', async (req,res) => {
    const { email, password } = req.body;

    try {
        // Check for the patient in the user table
        const [userResult] = await pool.query('SELECT * FROM user WHERE email = ?', [email]);

        if (userResult.length === 0) {
            return res.status(401).json({ message: 'Invalid email or password'});
        }

        const user = userResult[0];

        // Verify the password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: 'Invalid email or password' });
        }


        // Directly access the role
        const role = user.role;

        if (role !== 'patient') {
            return res.status(401).json({ message: 'Unauthorized login attempt' });
        }

        // Create JWT token 
        const token = jwt.sign({ id: user.user_id, role }, jwtSecret, {expiresIn: '1h'});
        res.json({ message: 'Login successful', token, userRole: role});
    } catch (err) {
        console.error('Error during patient login', err);
        res.status(500).send('Error during login');
    }
});

// Patient signup
app.post('/patient/signup', async (req, res) => {
    const {name, birthDate, gender, address, phone, email, password} = req.body;

    // Input validation
    if (!name || !birthDate || !gender || !address || !phone || !email || !password) {
        return res.status(400).json({ message: 'Please provide all required fields.'});
    }

    // Start a transaction
    const connection = await pool.getConnection(); // Get a connection from the pool
    
    try {
        await connection.beginTransaction(); // Begin the transaction
        
        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);
        // SQL query to insert a new user
        const [userResult] = await connection.query(
            'INSERT INTO user (email, password, phone_number, role) VALUES (?, ?, ?, ?)', 
            [email, hashedPassword, phone, 'patient']
        );
        const user_id = userResult.insertId;

        // Insert into patient-specific table
        await connection.query(
            'INSERT INTO patient (user_id, name, birth_date, gender, address) VALUES (?, ?, ?, ?, ?)',
            [user_id, name, birthDate, gender, address]
        );

        await connection.commit(); // Commit the transaction if everything is successful

        res.status(201).json({ message: 'Patient registered successfully' });
    } catch (err) {
        await connection.rollback(); // Rollback the transaction in case of any error
        console.error('Error during patient sign-up', err);
        res.status(500).json({ error: 'Database error while registering patient'});
    } finally {
        connection.release(); // Release the connection back to the pool
    }

});

// fetching office data
app.get('/offices', async (req, res) => {
    try {
        const [offices] = await pool.query('SELECT office_id, address, city, state from office');
        res.json(offices);
    } catch (err) {
        console.error('Error fetching offices:', err);
        res.status(500).json({ message: 'Error fetching offices' });
    }
});

// Helper to return current user's profile + role-specific ID (patient_id / doctor_id / admin_id)
app.get('/me', verifyJWT, async (req, res) => {
  try {
    const { id: userId, role } = req.user;
    let profile = { id: userId, role };

    if (role === 'patient') {
      const [rows] = await pool.query(
        'SELECT patient_id, name FROM patient WHERE user_id = ?',
        [userId]
      );
      if (rows[0]) profile = { ...profile, patientId: rows[0].patient_id, name: rows[0].name };
    } else if (role === 'doctor') {
      const [rows] = await pool.query(
        'SELECT doctor_id, name, office_id, specialty FROM doctor WHERE user_id = ?',
        [userId]
      );
      if (rows[0]) {
        profile = {
          ...profile,
          doctorId: rows[0].doctor_id,
          name: rows[0].name,
          officeId: rows[0].office_id,
        };
      }
    } else if (role === 'admin') {
      const [rows] = await pool.query(
        'SELECT admin_id, name, office_id FROM admin WHERE user_id = ?',
        [userId]
      );
      if (rows[0]) {
        profile = {
          ...profile,
          adminId: rows[0].admin_id,
          name: rows[0].name,
          officeId: rows[0].office_id,
        };
      }
    }

    res.json({ user: profile });
  } catch (err) {
    console.error('Error fetching current user:', err);
    res.status(500).json({ message: 'Error fetching user profile' });
  }
});


// Role-scoped appointments with office, stattus, patient, and doctor filters
app.get('/appointments', verifyJWT, async (req, res) => {
    try {
        const { id: userId, role } = req.user;
        const {officeId, doctorId, statusId, date, search } = req.query;

        let sql = `
        SELECT
            appt.appointment_id
            appt.patient_id,
            appt.doctor_id,
            appt.office_id,
            appt.appointment_status_id,
            appt.date,
            appt.slotted_time,
            appt.specialist_status,
            pat.name AS patient_name,
            doc.name AS doctor_name,
            doc.specialty,
            off.address AS office_address,
            off.city AS office_city,
            off.state AS office_state,
            COALESCE(s.status_name, 'Scheduled') AS status_name
        FROM appointment appt
        JOIN patient pat ON appt.patient_id = pat.patient_id
        JOIN doctor doc ON appt.doctor_id = doc.doctor_id
        JOIN office off ON appt.office_id = off.office_id
        LEFT JOIN appointment_status s ON appt.appointment_status_id = s.idappointment_status
        WHERE 1=1
        `;
    const params = [];

    // Enforce ownership/role scoe on the backend
    if (role === 'patient') {
        sql += ' AND pat.user_id = ?';
        params.push(userId);
    } else if (role === 'doctor') {
        sql += ' AND doc.user_id = ?'
        params.push(userId);
    } else if (role !== 'admin') {
        return res.status(403).json({ message: 'Forbidden'});
    }

    // Location (office) filter available to all roles
    if (officeId) {
        sql += ' AND appt.office_id = ?'
        params.push(officeId)
    }

    // Doctor filter for admin ( and patients)
    if (doctorId) {
        sql += ' AND appt.office_id = ?'
        params.push(doctorId)
    }

    if (statusId) {
        sql += ' AND appt.appointment_status_id = ?';
        params.push(statusId)
    }

    if (date) {
        sql += ' AND appt.date = ?'
        params.push(date)
    }

    if (search && search.trim()) {
        sql == ' AND (pat.name LIKE ? OR doc.name LIKE ? OR doc.speciality LIKE ? OR off.city LIKE ?)';
        const TERM = `%${search.trim()}%`;
        params.push(term, term, term, term);
    }

    sql += ' ORDER BY appt.date ASC, appt.slotted_time ASC';

    const [appointments] = await pool.query(sql, params);
    res.json({ appointments });
    } catch (err) {
        console.error("Error fetching appointments", err);
        res.status(500).json({ message: 'Error fetching appointments' });
    }
});

// Update appointment status by status_name (e.g 'Completed', 'Cancelled', 'No-Show')
app.patch('/appoinments/:id/status', verifyJWT, async (req, res) => {
    try {
        const { id } = req.params;
        const { statusName } = req.body;
        const { role } = req.user;

        if (!statusName) {
            return res.status(400).json({ message: 'statusName is required' });
        }

        // Basic role action guard
        if (role === 'patient' && statusName !== 'Cancelled') {
            return res.status(403).json({ message: 'Patients can only cancel appointments'});
        }
        if (role === 'doctor' && !['Completed', 'No-Show', 'Cancelled'].includes(statusName)) {
            return res.status(403).json({ message: 'Invalid status transition for doctor' });
        }

        const [statusRows] = await pool.query(
            'SELECT idappointment_status FROM appointment_status WHERE LOWER(status_name) = LOWER(?)',
            [statusName]
        );

        if (statusRows.length === 0) {
            return res.status(400).json({ message : `Unknown status: ${statusName}` });
        }

        const statusId = statusRows[0].idappointment_status;

        const [result] = await pool.query( 
            'UPDATE appointment SET appointment_status_id = ? WHERE appointment_id = ?',
            [statusId, id]
        )

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        res.json({
            message: 'Appointment updated',
            appointment_id: Number(id),
            appointment_status_id: statusId,
            status_name: statusName,
        });
    } catch (err) {
        console.error('Error updating appointment status:', err);
        res.status(500).json({ message: 'Error updating appointment status '});
    }
})

app.get('/doctors', verifyJWT, async (req, res) => {
    try {
        const [doctors] = await pool.query('SELECT * FROM doctor');
        res.json(doctors);
    } catch (err) {
        console.error('Error fetching doctors:', err);
        res.status(500).json({ message: 'Error fetching doctors' });
    }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
