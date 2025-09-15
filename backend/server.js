import express from 'express';
import cors from 'cors';
import Stripe from 'stripe';
import dotenv from 'dotenv';
import { 
  initDatabase, 
  createConnection,
  createUser, 
  authenticateUser, 
  verifyToken, 
  getFlights, 
  getFlightById, 
  createBooking, 
  updateBookingPaymentStatus, 
  getUserBookings, 
  getBookedSeats, 
  getUserProfile, 
  updateUserProfile 
} from './database.js';

// Load environment variables
dotenv.config({ path: '../.env' });

const app = express();
const port = process.env.PORT || 3001;

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_51234567890abcdef...', {
  apiVersion: '2023-10-16',
});

app.use(cors());
app.use(express.json());

// Initialize database on startup
initDatabase().catch(console.error);

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.sendStatus(401);
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.sendStatus(403);
  }

  req.user = decoded;
  next();
};

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Airline Management API is running' });
});

// Auth routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { email, password, fullName, phone } = req.body;
    const userId = await createUser(email, password, fullName, phone);
    res.json({ success: true, userId });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await authenticateUser(email, password);
    
    if (!result) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    res.json(result);
  } catch (error) {
    console.error('Signin error:', error);
    res.status(400).json({ error: error.message });
  }
});

// Flight routes
app.get('/api/flights', async (req, res) => {
  try {
    const flights = await getFlights(req.query);
    res.json(flights);
  } catch (error) {
    console.error('Get flights error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/flights/:id', async (req, res) => {
  try {
    const flight = await getFlightById(parseInt(req.params.id));
    if (!flight) {
      return res.status(404).json({ error: 'Flight not found' });
    }
    res.json(flight);
  } catch (error) {
    console.error('Get flight error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/flights/:id/booked-seats', async (req, res) => {
  try {
    const seats = await getBookedSeats(parseInt(req.params.id));
    res.json(seats);
  } catch (error) {
    console.error('Get booked seats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Booking routes
app.post('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const { flightId, passengerName, passengerEmail, passengerPhone, seatNumber } = req.body;
    const flight = await getFlightById(flightId);
    
    if (!flight) {
      return res.status(404).json({ error: 'Flight not found' });
    }

    // Create payment intent with Stripe
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(flight.price * 100), // Convert to cents
      currency: 'usd',
      metadata: {
        flightId: flightId.toString(),
        userId: req.user.userId.toString(),
        seatNumber
      }
    });

    // Create booking
    const bookingReference = 'SB' + Math.random().toString(36).substr(2, 8).toUpperCase();
    const booking = await createBooking({
      user_id: req.user.userId,
      flight_id: flightId,
      booking_reference: bookingReference,
      passenger_name: passengerName,
      passenger_email: passengerEmail,
      passenger_phone: passengerPhone,
      seat_number: seatNumber,
      total_amount: flight.price,
      payment_intent_id: paymentIntent.id
    });

    res.json({
      bookingId: booking.insertId,
      clientSecret: paymentIntent.client_secret,
      bookingReference
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/bookings/:id/confirm-payment', authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    const bookingId = parseInt(req.params.id);

    // Verify payment with Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    
    if (paymentIntent.status === 'succeeded') {
      await updateBookingPaymentStatus(bookingId, 'succeeded');
      res.json({ success: true, status: 'confirmed' });
    } else {
      await updateBookingPaymentStatus(bookingId, 'failed');
      res.json({ success: false, status: 'failed' });
    }
  } catch (error) {
    console.error('Confirm payment error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await getUserBookings(req.user.userId);
    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Profile routes
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const profile = await getUserProfile(req.user.userId);
    res.json(profile);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/profile', authenticateToken, async (req, res) => {
  try {
    await updateUserProfile(req.user.userId, req.body);
    res.json({ success: true });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Admin routes
app.post('/api/admin/flights', async (req, res) => {
  try {
    const connection = await createConnection();
    const {
      flight_number,
      airline,
      departure_airport,
      arrival_airport,
      departure_time,
      arrival_time,
      price,
      available_seats,
      total_seats,
      aircraft_type,
      status = 'scheduled'
    } = req.body;

    const [result] = await connection.execute(`
      INSERT INTO flights (
        flight_number, airline, departure_airport, arrival_airport,
        departure_time, arrival_time, price, available_seats, total_seats,
        aircraft_type, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      flight_number, airline, departure_airport, arrival_airport,
      departure_time, arrival_time, price, available_seats, total_seats,
      aircraft_type, status
    ]);

    await connection.end();
    res.json({ success: true, flightId: result.insertId });
  } catch (error) {
    console.error('Add flight error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/flights/:id', async (req, res) => {
  try {
    const connection = await createConnection();
    const flightId = parseInt(req.params.id);
    await connection.execute('DELETE FROM flights WHERE id = ?', [flightId]);
    await connection.end();
    res.json({ success: true });
  } catch (error) {
    console.error('Delete flight error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Mock payment processing endpoint
app.post('/api/bookings/mock-payment', authenticateToken, async (req, res) => {
  try {
    const { flightId, passengerName, passengerEmail, passengerPhone, seatNumber } = req.body;
    const flight = await getFlightById(flightId);
    
    if (!flight) {
      return res.status(404).json({ error: 'Flight not found' });
    }

    // Create booking with mock payment
    const bookingReference = 'SB' + Math.random().toString(36).substr(2, 8).toUpperCase();
    const booking = await createBooking({
      user_id: req.user.userId,
      flight_id: flightId,
      booking_reference: bookingReference,
      passenger_name: passengerName,
      passenger_email: passengerEmail,
      passenger_phone: passengerPhone,
      seat_number: seatNumber,
      total_amount: flight.price,
      payment_intent_id: 'mock_payment_' + Date.now()
    });

    // Immediately confirm the booking
    await updateBookingPaymentStatus(booking.insertId, 'succeeded');

    res.json({
      success: true,
      bookingId: booking.insertId,
      bookingReference,
      status: 'confirmed'
    });
  } catch (error) {
    console.error('Mock payment error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Stripe webhook for payment confirmation
app.post('/api/webhook/stripe', express.raw({type: 'application/json'}), (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    console.log('Payment succeeded:', paymentIntent.id);
  }

  res.json({received: true});
});

app.listen(port, () => {
  console.log(`🚀 Airline Management Server running at http://localhost:${port}`);
  console.log(`📊 Database: MySQL`);
  console.log(`💳 Payments: Stripe integration ready`);
  console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});