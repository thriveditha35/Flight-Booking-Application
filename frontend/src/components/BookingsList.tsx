import React, { useState, useEffect } from 'react';
import { Calendar, Plane, MapPin, Clock, CreditCard } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { api } from '../lib/api';

interface Booking {
  id: number;
  booking_reference: string;
  passenger_name: string;
  passenger_email: string;
  passenger_phone: string;
  seat_number: string;
  total_amount: number;
  booking_status: string;
  payment_status: string;
  created_at: string;
  flight_number: string;
  airline: string;
  departure_airport: string;
  arrival_airport: string;
  departure_time: string;
  arrival_time: string;
  aircraft_type: string;
}

const BookingsList: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await api.get('/bookings');
      setBookings(response.data);
    } catch (error: any) {
      toast.error('Failed to load bookings');
      console.error('Fetch bookings error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'succeeded':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
      case 'failed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Calendar className="h-6 w-6 text-blue-600" />
        <h1 className="text-2xl font-bold text-gray-900">My Bookings</h1>
      </div>

      {bookings.length === 0 ? (
        <div className="card p-8 text-center">
          <Plane className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
          <p className="text-gray-600">Start by searching for flights and make your first booking!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="card p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-lg font-semibold text-gray-900">
                      {booking.booking_reference}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(booking.booking_status)}`}>
                      {booking.booking_status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    Booked on {format(new Date(booking.created_at), 'PPP')}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-blue-600">
                    ₹{booking.total_amount.toLocaleString('en-IN')}
                  </div>
                  <div className={`text-xs px-2 py-1 rounded-full ${getStatusColor(booking.payment_status)}`}>
                    {booking.payment_status === 'succeeded' ? '✅ Paid' : `Payment ${booking.payment_status}`}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <Plane className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">{booking.airline} {booking.flight_number}</span>
                    <span className="text-gray-500">({booking.aircraft_type})</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900">
                        {format(new Date(booking.departure_time), 'HH:mm')}
                      </div>
                      <div className="text-sm text-gray-500">{booking.departure_airport}</div>
                      <div className="text-xs text-gray-400">
                        {format(new Date(booking.departure_time), 'MMM dd')}
                      </div>
                    </div>

                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-center">
                        <MapPin className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                        <div className="w-16 h-px bg-gray-300"></div>
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-xl font-bold text-gray-900">
                        {format(new Date(booking.arrival_time), 'HH:mm')}
                      </div>
                      <div className="text-sm text-gray-500">{booking.arrival_airport}</div>
                      <div className="text-xs text-gray-400">
                        {format(new Date(booking.arrival_time), 'MMM dd')}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Passenger Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">{booking.passenger_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Email:</span>
                      <span className="font-medium">{booking.passenger_email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{booking.passenger_phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Seat:</span>
                      <span className="font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {booking.seat_number}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BookingsList;