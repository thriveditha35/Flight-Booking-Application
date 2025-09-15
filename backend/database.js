import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'xyz',
  database: process.env.DB_NAME || 'airline_management',
  port: process.env.DB_PORT || 3306
};

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Create database connection
export const createConnection = async () => {
  try {
    const connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to MySQL database');
    return connection;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

// Initialize database tables
export const initDatabase = async () => {
  const connection = await createConnection();
  
  try {
    // Create database if it doesn't exist
    // await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
    // await connection.execute(`USE ${dbConfig.database}`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await connection.query(`USE \`${dbConfig.database}\``);

    // Users table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        full_name VARCHAR(255),
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Profiles table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS profiles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNIQUE,
        full_name VARCHAR(255),
        email VARCHAR(255),
        phone VARCHAR(20),
        date_of_birth DATE,
        passport_number VARCHAR(50),
        nationality VARCHAR(100),
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // Flights table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS flights (
        id INT AUTO_INCREMENT PRIMARY KEY,
        flight_number VARCHAR(10) UNIQUE NOT NULL,
        airline VARCHAR(100) NOT NULL,
        departure_airport VARCHAR(10) NOT NULL,
        arrival_airport VARCHAR(10) NOT NULL,
        departure_time DATETIME NOT NULL,
        arrival_time DATETIME NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        available_seats INT NOT NULL DEFAULT 0,
        total_seats INT NOT NULL DEFAULT 180,
        aircraft_type VARCHAR(50) NOT NULL DEFAULT 'Boeing 737',
        status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Bookings table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        flight_id INT,
        booking_reference VARCHAR(20) UNIQUE NOT NULL,
        passenger_name VARCHAR(255) NOT NULL,
        passenger_email VARCHAR(255) NOT NULL,
        passenger_phone VARCHAR(20),
        seat_number VARCHAR(10) NOT NULL,
        booking_status VARCHAR(20) NOT NULL DEFAULT 'pending',
        total_amount DECIMAL(10,2) NOT NULL,
        payment_intent_id VARCHAR(255),
        payment_status VARCHAR(20) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
      )
    `);

    // Check if flights table has data
    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM flights');
    
    if (rows[0].count === 0) {
      // Insert sample flights
      const flights = [
  ['SG607', 'SpiceJet', 'BLR', 'BOM', '2025-09-11 11:00:00', '2025-09-11 13:05:00', 5400, 120, 160],
  ['UK708', 'Vistara', 'BOM', 'DEL', '2025-09-12 18:15:00', '2025-09-12 20:25:00', 8100, 135, 150],
  ['AI309', 'Air India', 'DEL', 'MAA', '2025-09-13 08:20:00', '2025-09-13 10:55:00', 6900, 110, 180],
  ['6E810', 'IndiGo', 'HYD', 'BLR', '2025-09-14 05:50:00', '2025-09-14 06:50:00', 3000, 145, 180],
  ['SG911', 'SpiceJet', 'GOI', 'DEL', '2025-09-15 14:40:00', '2025-09-15 17:15:00', 5800, 118, 160],
  ['UK512', 'Vistara', 'DEL', 'BLR', '2025-09-16 09:35:00', '2025-09-16 12:15:00', 7200, 128, 150],
  ['AI413', 'Air India', 'BOM', 'HYD', '2025-10-17 13:25:00', '2025-10-17 15:10:00', 4900, 150, 180],
  ['6E614', 'IndiGo', 'CCU', 'BLR', '2025-10-18 10:30:00', '2025-10-18 13:15:00', 6300, 135, 180],
  ['SG715', 'SpiceJet', 'MAA', 'DEL', '2025-10-19 16:20:00', '2025-10-19 18:55:00', 7700, 132, 160],
  ['UK616', 'Vistara', 'DEL', 'BOM', '2025-10-20 07:05:00', '2025-10-20 09:20:00', 6900, 140, 150],
  ['AI517', 'Air India', 'GOI', 'BLR', '2025-10-21 12:45:00', '2025-10-21 14:00:00', 3400, 145, 180],
  ['6E718', 'IndiGo', 'BOM', 'CCU', '2025-10-22 19:15:00', '2025-10-22 21:55:00', 9100, 125, 180],
  ['SG819', 'SpiceJet', 'DEL', 'MAA', '2025-11-23 06:10:00', '2025-11-23 08:45:00', 7400, 138, 160],
  ['UK720', 'Vistara', 'BLR', 'DEL', '2025-11-24 15:40:00', '2025-11-24 18:25:00', 6500, 148, 150],
  ['AI888', 'Air India', 'PNQ', 'GOI', '2025-11-25 07:15:00', '2025-11-25 08:05:00', 3100, 150, 180],
  ['6E999', 'IndiGo', 'AMD', 'CCU', '2025-11-26 17:20:00', '2025-11-26 20:10:00', 8500, 140, 180],
  ['SG555', 'SpiceJet', 'COK', 'LKO', '2025-11-27 14:00:00', '2025-11-27 16:40:00', 7600, 120, 160],
  ['UK333', 'Vistara', 'JAI', 'DEL', '2025-11-28 06:45:00', '2025-11-28 08:10:00', 4200, 145, 150]
];

      for (const flight of flights) {
        await connection.execute(`
          INSERT INTO flights (flight_number, airline, departure_airport, arrival_airport, departure_time, arrival_time, price, available_seats, total_seats)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, flight);
      }
      
      console.log('✅ Sample flights inserted');
    }

    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  } finally {
    await connection.end();
  }
};

// User authentication functions
export const createUser = async (email, password, fullName, phone) => {
  const connection = await createConnection();
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await connection.execute(
      'INSERT INTO users (email, password, full_name, phone) VALUES (?, ?, ?, ?)',
      [email, hashedPassword, fullName, phone]
    );
    
    // Create profile
    await connection.execute(
      'INSERT INTO profiles (user_id, full_name, email, phone) VALUES (?, ?, ?, ?)',
      [result.insertId, fullName, email, phone]
    );
    
    return result.insertId;
  } finally {
    await connection.end();
  }
};

export const authenticateUser = async (email, password) => {
  const connection = await createConnection();
  try {
    const [rows] = await connection.execute('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    
    if (!user) return null;
    
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return null;
    
    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    return { user: { id: user.id, email: user.email, full_name: user.full_name }, token };
  } finally {
    await connection.end();
  }
};

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
};

// Flight functions
export const getFlights = async (filters = {}) => {
  const connection = await createConnection();
  try {
    let query = 'SELECT * FROM flights WHERE status = "scheduled"';
    const params = [];
    
    if (filters.departure) {
      query += ' AND departure_airport = ?';
      params.push(filters.departure);
    }
    
    if (filters.arrival) {
      query += ' AND arrival_airport = ?';
      params.push(filters.arrival);
    }
    
    if (filters.date) {
      query += ' AND DATE(departure_time) = DATE(?)';
      params.push(filters.date);
    }
    
    if (filters.passengers) {
      query += ' AND available_seats >= ?';
      params.push(filters.passengers);
    }
    
    if (filters.maxPrice) {
      query += ' AND price <= ?';
      params.push(filters.maxPrice);
    }
    
    query += ' ORDER BY departure_time ASC';
    
    const [rows] = await connection.execute(query, params);
    return rows;
  } finally {
    await connection.end();
  }
};

export const getFlightById = async (id) => {
  const connection = await createConnection();
  try {
    const [rows] = await connection.execute('SELECT * FROM flights WHERE id = ?', [id]);
    return rows[0];
  } finally {
    await connection.end();
  }
};

// Booking functions
export const createBooking = async (bookingData) => {
  const connection = await createConnection();
  try {
    const [result] = await connection.execute(`
      INSERT INTO bookings (user_id, flight_id, booking_reference, passenger_name, passenger_email, passenger_phone, seat_number, total_amount, payment_intent_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      bookingData.user_id,
      bookingData.flight_id,
      bookingData.booking_reference,
      bookingData.passenger_name,
      bookingData.passenger_email,
      bookingData.passenger_phone,
      bookingData.seat_number,
      bookingData.total_amount,
      bookingData.payment_intent_id
    ]);
    
    return { insertId: result.insertId };
  } finally {
    await connection.end();
  }
};

export const updateBookingPaymentStatus = async (bookingId, status) => {
  const connection = await createConnection();
  try {
    await connection.execute(
      'UPDATE bookings SET payment_status = ?, booking_status = ? WHERE id = ?',
      [status, status === 'succeeded' ? 'confirmed' : 'cancelled', bookingId]
    );
  } finally {
    await connection.end();
  }
};

export const getUserBookings = async (userId) => {
  const connection = await createConnection();
  try {
    const [rows] = await connection.execute(`
      SELECT b.*, f.flight_number, f.airline, f.departure_airport, f.arrival_airport, 
             f.departure_time, f.arrival_time, f.aircraft_type, f.status
      FROM bookings b
      JOIN flights f ON b.flight_id = f.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [userId]);
    return rows;
  } finally {
    await connection.end();
  }
};

export const getBookedSeats = async (flightId) => {
  const connection = await createConnection();
  try {
    const [rows] = await connection.execute(
      'SELECT seat_number FROM bookings WHERE flight_id = ? AND booking_status = "confirmed"',
      [flightId]
    );
    return rows.map(row => row.seat_number);
  } finally {
    await connection.end();
  }
};

// Profile functions
export const getUserProfile = async (userId) => {
  const connection = await createConnection();
  try {
    const [rows] = await connection.execute('SELECT * FROM profiles WHERE user_id = ?', [userId]);
    return rows[0];
  } finally {
    await connection.end();
  }
};

export const updateUserProfile = async (userId, profileData) => {
  const connection = await createConnection();
  try {
    await connection.execute(`
      UPDATE profiles SET 
      full_name = ?, phone = ?, date_of_birth = ?, passport_number = ?, nationality = ?, updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `, [
      profileData.full_name,
      profileData.phone,
      profileData.date_of_birth,
      profileData.passport_number,
      profileData.nationality,
      userId
    ]);
  } finally {
    await connection.end();
  }
};