// Core dependencies for Express server, MySQL pool, authentication, and security
const express = require('express');
const cors = require('cors');
const pool = require('./db'); // MySQL promise pool (e.g., mysql2/promise)
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

const app = express();
const port = process.env.PORT || 3001;

// Load JWT signing secret from environment in production; use fallback locally
const jwtSecret = process.env.JWT_SECRET || 'your_jwt_secret_key';

// Global middleware
app.use(cors()); // Enable cross-origin requests from your frontend
app.use(express.json()); // Parse incoming JSON request bodies
app.use(helmet()); // Set hardened HTTP security headers

// Limit repeated login attempts per IP to mitigate brute-force guessing
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15-minute window
  max: 10, // Allow up to 10 attempts per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts from this IP, please try again after 15 minutes.' },
});

// Verify Bearer JWT on protected routes and attach decoded payload to req.user
const verifyJWT = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access Denied' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const verified = jwt.verify(token, jwtSecret);
    req.user = verified; // Contains { id, role, iat, exp }
    next();
  } catch (err) {
    // Use 401 for invalid/expired authentication tokens
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// Partner login (admin and doctor accounts)
app.post('/partner/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const [userResult] = await pool.query('SELECT * FROM user WHERE email = ?', [email]);

    if (userResult.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = userResult[0];

    // Verify submitted password against stored bcrypt hash
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Restrict partner login endpoint to admin and doctor roles
    if (!['admin', 'doctor'].includes(user.role)) {
      return res.status(403).json({ message: 'Unauthorized login attempt for partner portal' });
    }

    // Use `user.user_id` (matching the `user` table primary key)
    const token = jwt.sign({ id: user.user_id, role: user.role }, jwtSecret, { expiresIn: '1h' });
    return res.json({ message: 'Login successful', token, userRole: user.role });
  } catch (err) {
    console.error('Error during partner login:', err);
    return res.status(500).json({ message: 'Error during login' });
  }
});

// Partner sign-up: creates `user` and role-specific (`admin` or `doctor`) row automatically
app.post('/partner/signup', async (req, res) => {
  const { name, email, phone, desiredLocation, specialty, password, role } = req.body;

  if (!name || !email || !password || !desiredLocation || !role) {
    return res.status(400).json({ message: 'Please provide all required fields.' });
  }

  if (!['admin', 'doctor'].includes(role)) {
    return res.status(400).json({ message: 'Role must be either admin or doctor.' });
  }

  if (role === 'doctor' && !specialty) {
    return res.status(400).json({ message: 'Specialty is required for doctor accounts.' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Hash password before persisting
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert base credentials into `user`
    const [userResult] = await connection.query(
      'INSERT INTO user (email, password, phone_number, role) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, phone || null, role]
    );
    const userId = userResult.insertId;

    // Insert profile row into the corresponding partner table
    if (role === 'admin') {
      await connection.query(
        'INSERT INTO admin (user_id, office_id, name) VALUES (?, ?, ?)',
        [userId, desiredLocation, name]
      );
    } else {
      await connection.query(
        'INSERT INTO doctor (user_id, office_id, specialty, name) VALUES (?, ?, ?, ?)',
        [userId, desiredLocation, specialty, name]
      );
    }

    await connection.commit();
    return res.status(201).json({ message: 'Partner registered successfully' });
  } catch (err) {
    await connection.rollback();
    console.error('Error during partner sign-up:', err);

    // Handle duplicate email cleanly if unique constraint triggers
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return res.status(500).json({ error: 'Database error while registering partner' });
  } finally {
    connection.release();
  }
});

// Patient login
app.post('/patient/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const [userResult] = await pool.query('SELECT * FROM user WHERE email = ?', [email]);

    if (userResult.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const user = userResult[0];

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    if (user.role !== 'patient') {
      return res.status(403).json({ message: 'Unauthorized login attempt' });
    }

    const token = jwt.sign({ id: user.user_id, role: user.role }, jwtSecret, { expiresIn: '1h' });
    return res.json({ message: 'Login successful', token, userRole: user.role });
  } catch (err) {
    console.error('Error during patient login:', err);
    return res.status(500).json({ message: 'Error during login' });
  }
});

// Patient sign-up: creates `user` and `patient` records inside a single transaction
app.post('/patient/signup', async (req, res) => {
  const { name, birthDate, gender, address, phone, email, password } = req.body;

  if (!name || !birthDate || !gender || !address || !phone || !email || !password) {
    return res.status(400).json({ message: 'Please provide all required fields.' });
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const hashedPassword = await bcrypt.hash(password, 10);

    // Force role to 'patient' for self-registration
    const [userResult] = await connection.query(
      'INSERT INTO user (email, password, phone_number, role) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, phone, 'patient']
    );
    const userId = userResult.insertId;

    await connection.query(
      'INSERT INTO patient (user_id, name, birth_date, gender, address) VALUES (?, ?, ?, ?, ?)',
      [userId, name, birthDate, gender, address]
    );

    await connection.commit();
    return res.status(201).json({ message: 'Patient registered successfully' });
  } catch (err) {
    await connection.rollback();
    console.error('Error during patient sign-up:', err);

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    return res.status(500).json({ error: 'Database error while registering patient' });
  } finally {
    connection.release();
  }
});

// List available clinic offices
app.get('/offices', async (req, res) => {
  try {
    const [offices] = await pool.query('SELECT office_id, address, city, state FROM office');
    return res.json(offices);
  } catch (err) {
    console.error('Error fetching offices:', err);
    return res.status(500).json({ message: 'Error fetching offices' });
  }
});

// Return current authenticated user's base info and role-specific profile fields
app.get('/me', verifyJWT, async (req, res) => {
  try {
    const { id: userId, role } = req.user;
    let profile = { id: userId, role };

    if (role === 'patient') {
      const [rows] = await pool.query(
        'SELECT patient_id, name FROM patient WHERE user_id = ?',
        [userId]
      );
      if (rows[0]) {
        profile = { ...profile, patientId: rows[0].patient_id, name: rows[0].name };
      }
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
          specialty: rows[0].specialty,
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

    return res.json({ user: profile });
  } catch (err) {
    console.error('Error fetching current user:', err);
    return res.status(500).json({ message: 'Error fetching user profile' });
  }
});

// Fetch appointments scoped by user role, with optional office, doctor, status, date, and search filters
app.get('/appointments', verifyJWT, async (req, res) => {
  try {
    const { id: userId, role } = req.user;
    const { officeId, doctorId, statusId, date, search } = req.query;

    let sql = `
      SELECT
        appt.appointment_id,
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

    // Enforce row-level access based on authenticated role
    if (role === 'patient') {
      sql += ' AND pat.user_id = ?';
      params.push(userId);
    } else if (role === 'doctor') {
      sql += ' AND doc.user_id = ?';
      params.push(userId);
    } else if (role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Filter by clinic office
    if (officeId) {
      sql += ' AND appt.office_id = ?';
      params.push(officeId);
    }

    // Filter by assigned doctor
    if (doctorId) {
      sql += ' AND appt.doctor_id = ?';
      params.push(doctorId);
    }

    // Filter by appointment status ID
    if (statusId) {
      sql += ' AND appt.appointment_status_id = ?';
      params.push(statusId);
    }

    // Filter by appointment date (YYYY-MM-DD)
    if (date) {
      sql += ' AND appt.date = ?';
      params.push(date);
    }

    // Search across patient name, doctor name, specialty, and office city
    if (search && search.trim()) {
      sql += ' AND (pat.name LIKE ? OR doc.name LIKE ? OR doc.specialty LIKE ? OR off.city LIKE ?)';
      const term = `%${search.trim()}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY appt.date ASC, appt.slotted_time ASC';

    const [appointments] = await pool.query(sql, params);
    return res.json({ appointments });
  } catch (err) {
    console.error('Error fetching appointments:', err);
    return res.status(500).json({ message: 'Error fetching appointments' });
  }
});

// Update appointment status by status name (canonical `/appointments/:id/status` route)
app.patch('/appointments/:id/status', verifyJWT, async (req, res) => {
  try {
    const { id } = req.params;
    const { statusName } = req.body;
    const { role } = req.user;

    if (!statusName) {
      return res.status(400).json({ message: 'statusName is required' });
    }

    // Enforce role-specific status transitions
    if (role === 'patient' && statusName !== 'Cancelled') {
      return res.status(403).json({ message: 'Patients can only cancel appointments' });
    }
    if (role === 'doctor' && !['Completed', 'No-Show', 'Cancelled'].includes(statusName)) {
      return res.status(403).json({ message: 'Invalid status transition for doctor' });
    }
    if (!['patient', 'doctor', 'admin'].includes(role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    // Resolve status name to its `appointment_status` primary key
    const [statusRows] = await pool.query(
      'SELECT idappointment_status, status_name FROM appointment_status WHERE LOWER(status_name) = LOWER(?)',
      [statusName]
    );

    if (statusRows.length === 0) {
      return res.status(400).json({ message: `Unknown status: ${statusName}` });
    }

    const statusId = statusRows[0].idappointment_status;
    const canonicalStatusName = statusRows[0].status_name;

    const [result] = await pool.query(
      'UPDATE appointment SET appointment_status_id = ? WHERE appointment_id = ?',
      [statusId, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    return res.json({
      message: 'Appointment updated',
      appointment_id: Number(id),
      appointment_status_id: statusId,
      status_name: canonicalStatusName,
    });
  } catch (err) {
    console.error('Error updating appointment status:', err);
    return res.status(500).json({ message: 'Error updating appointment status' });
  }
});

// List doctors (supports optional ?officeId= filter)
app.get('/doctors', verifyJWT, async (req, res) => {
  try {
    const { officeId } = req.query;
    let sql = 'SELECT doctor_id, user_id, office_id, specialty, name FROM doctor';
    const params = [];

    if (officeId) {
      sql += ' WHERE office_id = ?';
      params.push(officeId);
    }

    const [doctors] = await pool.query(sql, params);
    return res.json(doctors);
  } catch (err) {
    console.error('Error fetching doctors:', err);
    return res.status(500).json({ message: 'Error fetching doctors' });
  }
});

// Start HTTP server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
