import React, { useState } from 'react';
import { X, Plane } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { api } from '../../lib/api';

const flightSchema = z.object({
  flight_number: z.string().min(3, 'Flight number must be at least 3 characters'),
  airline: z.string().min(2, 'Airline name is required'),
  departure_airport: z.string().length(3, 'Airport code must be 3 characters'),
  arrival_airport: z.string().length(3, 'Airport code must be 3 characters'),
  departure_time: z.string().min(1, 'Departure time is required'),
  arrival_time: z.string().min(1, 'Arrival time is required'),
  price: z.number().min(1, 'Price must be greater than 0'),
  total_seats: z.number().min(1, 'Total seats must be greater than 0'),
  aircraft_type: z.string().min(2, 'Aircraft type is required'),
});

type FlightForm = z.infer<typeof flightSchema>;

interface AddFlightModalProps {
  onClose: () => void;
  onFlightAdded: () => void;
}

const AddFlightModal: React.FC<AddFlightModalProps> = ({ onClose, onFlightAdded }) => {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FlightForm>({
    resolver: zodResolver(flightSchema),
  });

  const indianAirports = [
    { code: 'DEL', name: 'Delhi - Indira Gandhi International' },
    { code: 'BOM', name: 'Mumbai - Chhatrapati Shivaji' },
    { code: 'BLR', name: 'Bangalore - Kempegowda International' },
    { code: 'MAA', name: 'Chennai - Chennai International' },
    { code: 'CCU', name: 'Kolkata - Netaji Subhas Chandra Bose' },
    { code: 'HYD', name: 'Hyderabad - Rajiv Gandhi International' },
    { code: 'AMD', name: 'Ahmedabad - Sardar Vallabhbhai Patel' },
    { code: 'PNQ', name: 'Pune - Pune Airport' },
    { code: 'GOI', name: 'Goa - Dabolim Airport' },
    { code: 'COK', name: 'Kochi - Cochin International' },
    { code: 'JAI', name: 'Jaipur - Jaipur International' },
    { code: 'LKO', name: 'Lucknow - Chaudhary Charan Singh' },
  ];

  const indianAirlines = [
    'IndiGo',
    'Air India',
    'SpiceJet',
    'Vistara',
    'GoAir',
    'AirAsia India',
    'Alliance Air',
  ];

  const aircraftTypes = [
    'Airbus A320',
    'Boeing 737',
    'Airbus A321',
    'Boeing 787',
    'ATR 72',
    'Embraer E190',
  ];

  const onSubmit = async (data: FlightForm) => {
    setLoading(true);
    try {
      const flightData = {
        ...data,
        available_seats: data.total_seats, // Initially all seats are available
        status: 'scheduled',
      };

      await api.post('/admin/flights', flightData);
      toast.success('Flight added successfully!');
      onFlightAdded();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add flight');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center space-x-2">
            <Plane className="h-6 w-6 text-orange-600" />
            <h2 className="text-xl font-semibold text-gray-900">Add New Flight</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Flight Number
              </label>
              <input
                {...register('flight_number')}
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="6E-123"
              />
              {errors.flight_number && (
                <p className="mt-1 text-sm text-red-600">{errors.flight_number.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Airline
              </label>
              <select
                {...register('airline')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Select Airline</option>
                {indianAirlines.map((airline) => (
                  <option key={airline} value={airline}>
                    {airline}
                  </option>
                ))}
              </select>
              {errors.airline && (
                <p className="mt-1 text-sm text-red-600">{errors.airline.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Departure Airport
              </label>
              <select
                {...register('departure_airport')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Select Departure Airport</option>
                {indianAirports.map((airport) => (
                  <option key={airport.code} value={airport.code}>
                    {airport.code} - {airport.name}
                  </option>
                ))}
              </select>
              {errors.departure_airport && (
                <p className="mt-1 text-sm text-red-600">{errors.departure_airport.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Arrival Airport
              </label>
              <select
                {...register('arrival_airport')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Select Arrival Airport</option>
                {indianAirports.map((airport) => (
                  <option key={airport.code} value={airport.code}>
                    {airport.code} - {airport.name}
                  </option>
                ))}
              </select>
              {errors.arrival_airport && (
                <p className="mt-1 text-sm text-red-600">{errors.arrival_airport.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Departure Time
              </label>
              <input
                {...register('departure_time')}
                type="datetime-local"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {errors.departure_time && (
                <p className="mt-1 text-sm text-red-600">{errors.departure_time.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Arrival Time
              </label>
              <input
                {...register('arrival_time')}
                type="datetime-local"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {errors.arrival_time && (
                <p className="mt-1 text-sm text-red-600">{errors.arrival_time.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (₹)
              </label>
              <input
                {...register('price', { valueAsNumber: true })}
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="5000"
              />
              {errors.price && (
                <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Seats
              </label>
              <input
                {...register('total_seats', { valueAsNumber: true })}
                type="number"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="180"
              />
              {errors.total_seats && (
                <p className="mt-1 text-sm text-red-600">{errors.total_seats.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Aircraft Type
              </label>
              <select
                {...register('aircraft_type')}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                <option value="">Select Aircraft Type</option>
                {aircraftTypes.map((aircraft) => (
                  <option key={aircraft} value={aircraft}>
                    {aircraft}
                  </option>
                ))}
              </select>
              {errors.aircraft_type && (
                <p className="mt-1 text-sm text-red-600">{errors.aircraft_type.message}</p>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding...' : 'Add Flight'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddFlightModal;