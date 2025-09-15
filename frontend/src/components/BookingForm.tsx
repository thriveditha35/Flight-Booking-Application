import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plane, CreditCard, User, Phone, Mail } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import { stripePromise } from '../lib/stripe';

interface Flight {
  id: number;
  flight_number: string;
  airline: string;
  departure_airport: string;
  arrival_airport: string;
  departure_time: string;
  arrival_time: string;
  price: number;
  available_seats: number;
  aircraft_type: string;
}

const bookingSchema = z.object({
  passengerName: z.string().min(2, 'Name must be at least 2 characters'),
  passengerEmail: z.string().email('Invalid email address'),
  passengerPhone: z.string().min(10, 'Phone number must be at least 10 digits'),
  seatNumber: z.string().min(1, 'Please select a seat'),
});

type BookingForm = z.infer<typeof bookingSchema>;

const BookingFormComponent: React.FC = () => {
  const { flightId } = useParams<{ flightId: string }>();
  const navigate = useNavigate();
  const [flight, setFlight] = useState<Flight | null>(null);
  const [bookedSeats, setBookedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSeat, setSelectedSeat] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
  });

  useEffect(() => {
    if (flightId) {
      fetchFlight();
      fetchBookedSeats();
    }
  }, [flightId]);

  const fetchFlight = async () => {
    try {
      const response = await api.get(`/flights/${flightId}`);
      setFlight(response.data);
    } catch (error) {
      toast.error('Failed to load flight details');
      navigate('/');
    }
  };

  const fetchBookedSeats = async () => {
    try {
      const response = await api.get(`/flights/${flightId}/booked-seats`);
      setBookedSeats(response.data);
    } catch (error) {
      console.error('Failed to load booked seats:', error);
    }
  };

  const generateSeatMap = () => {
    const seats = [];
    const rows = 30; // 30 rows for a typical aircraft
    const seatsPerRow = ['A', 'B', 'C', 'D', 'E', 'F'];

    for (let row = 1; row <= rows; row++) {
      for (const letter of seatsPerRow) {
        const seatNumber = `${row}${letter}`;
        seats.push(seatNumber);
      }
    }
    return seats;
  };

  const handleSeatSelect = (seatNumber: string) => {
    if (!bookedSeats.includes(seatNumber)) {
      setSelectedSeat(seatNumber);
      setValue('seatNumber', seatNumber);
    }
  };

  const onSubmit = async (data: BookingForm) => {
    if (!flight) return;

    setLoading(true);
    try {
      // Mock payment processing - no real transaction
      const response = await api.post('/bookings/mock-payment', {
        flightId: flight.id,
        ...data,
      });

      const { bookingReference } = response.data;
      
      // Simulate payment processing with a delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success(`🎉 Payment Successful! Booking confirmed! Reference: ${bookingReference}`);
      navigate('/bookings');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Booking failed');
    } finally {
      setLoading(false);
    }
  };

  if (!flight) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Plane className="h-6 w-6 text-blue-600" />
          <h1 className="text-2xl font-bold text-gray-900">Book Your Flight</h1>
        </div>

        <div className="bg-blue-50 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{flight.airline} {flight.flight_number}</h3>
              <p className="text-gray-600">
                {flight.departure_airport} → {flight.arrival_airport}
              </p>
              <p className="text-sm text-gray-500">
                {format(new Date(flight.departure_time), 'PPP')} at {format(new Date(flight.departure_time), 'HH:mm')}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">₹{flight.price.toLocaleString('en-IN')}</div>
              <div className="text-sm text-gray-500">{flight.aircraft_type}</div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Passenger Information</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <User className="inline h-4 w-4 mr-1" />
                  Full Name
                </label>
                <input
                  {...register('passengerName')}
                  type="text"
                  className="input-field"
                  placeholder="John Doe"
                />
                {errors.passengerName && (
                  <p className="mt-1 text-sm text-red-600">{errors.passengerName.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Mail className="inline h-4 w-4 mr-1" />
                  Email Address
                </label>
                <input
                  {...register('passengerEmail')}
                  type="email"
                  className="input-field"
                  placeholder="john@example.com"
                />
                {errors.passengerEmail && (
                  <p className="mt-1 text-sm text-red-600">{errors.passengerEmail.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <Phone className="inline h-4 w-4 mr-1" />
                  Phone Number
                </label>
                <input
                  {...register('passengerPhone')}
                  type="tel"
                  className="input-field"
                  placeholder="+1 (555) 123-4567"
                />
                {errors.passengerPhone && (
                  <p className="mt-1 text-sm text-red-600">{errors.passengerPhone.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Select Your Seat</h3>
              
              <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
                <div className="text-center mb-4">
                  <div className="text-sm text-gray-600">Front of Aircraft</div>
                  <div className="w-full h-px bg-gray-300 mt-2"></div>
                </div>
                
                <div className="grid grid-cols-6 gap-1 text-xs">
                  {generateSeatMap().slice(0, 60).map((seat) => {
                    const isBooked = bookedSeats.includes(seat);
                    const isSelected = selectedSeat === seat;
                    
                    return (
                      <button
                        key={seat}
                        type="button"
                        onClick={() => handleSeatSelect(seat)}
                        disabled={isBooked}
                        className={`
                          w-8 h-8 rounded text-xs font-medium transition-colors
                          ${isBooked 
                            ? 'bg-red-200 text-red-800 cursor-not-allowed' 
                            : isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-green-200 text-green-800 hover:bg-green-300'
                          }
                        `}
                      >
                        {seat}
                      </button>
                    );
                  })}
                </div>
                
                <div className="flex justify-center space-x-4 mt-4 text-xs">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-green-200 rounded"></div>
                    <span>Available</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-blue-600 rounded"></div>
                    <span>Selected</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-red-200 rounded"></div>
                    <span>Occupied</span>
                  </div>
                </div>
              </div>
              
              {selectedSeat && (
                <div className="bg-blue-50 rounded-lg p-3">
                  <p className="text-sm text-blue-800">
                    Selected seat: <strong>{selectedSeat}</strong>
                  </p>
                </div>
              )}
              
              {errors.seatNumber && (
                <p className="text-sm text-red-600">{errors.seatNumber.message}</p>
              )}
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-gray-600" />
                <span className="text-lg font-semibold text-gray-900">Payment</span>
              </div>
              <div className="text-2xl font-bold text-blue-600">₹{flight.price.toLocaleString('en-IN')}</div>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-green-800">
                    <strong>Instant Booking:</strong> Your flight will be booked immediately!
                  </p>
                  <p className="text-xs text-green-600">
                    No payment required for demo. Real payment integration available.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-3">
                <CreditCard className="h-6 w-6 text-blue-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-800">Payment Method</p>
                  <p className="text-xs text-blue-600">Secure payment processing ready</p>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-blue-600">₹{flight.price.toLocaleString('en-IN')}</div>
                  <div className="text-xs text-blue-500">All inclusive</div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !selectedSeat}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-lg text-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <span>🎫</span>
                  <span>Book Flight for ₹{flight.price.toLocaleString('en-IN')}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingFormComponent;