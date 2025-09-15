import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { api } from '../lib/api';
import FlightCard from './FlightCard';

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

const FlightSearch: React.FC = () => {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    departure: '',
    arrival: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    passengers: 1,
    maxPrice: '',
  });

  const airports = [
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

  const searchFlights = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.departure) params.append('departure', filters.departure);
      if (filters.arrival) params.append('arrival', filters.arrival);
      if (filters.date) params.append('date', filters.date);
      if (filters.passengers) params.append('passengers', filters.passengers.toString());
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);

      const response = await api.get(`/flights?${params.toString()}`);
      setFlights(response.data);
    } catch (error: any) {
      toast.error('Failed to search flights');
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchFlights();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchFlights();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Search Flights</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin className="inline h-4 w-4 mr-1" />
                From
              </label>
              <select
                value={filters.departure}
                onChange={(e) => setFilters({ ...filters, departure: e.target.value })}
                className="input-field"
              >
                <option value="">Any Airport</option>
                {airports.map((airport) => (
                  <option key={airport.code} value={airport.code}>
                    {airport.code} - {airport.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <MapPin className="inline h-4 w-4 mr-1" />
                To
              </label>
              <select
                value={filters.arrival}
                onChange={(e) => setFilters({ ...filters, arrival: e.target.value })}
                className="input-field"
              >
                <option value="">Any Airport</option>
                {airports.map((airport) => (
                  <option key={airport.code} value={airport.code}>
                    {airport.code} - {airport.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="inline h-4 w-4 mr-1" />
                Departure Date
              </label>
              <input
                type="date"
                value={filters.date}
                onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                min={format(new Date(), 'yyyy-MM-dd')}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Users className="inline h-4 w-4 mr-1" />
                Passengers
              </label>
              <select
                value={filters.passengers}
                onChange={(e) => setFilters({ ...filters, passengers: parseInt(e.target.value) })}
                className="input-field"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'Passenger' : 'Passengers'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <span className="inline-block w-4 h-4 mr-1 text-center">₹</span>
                Max Price
              </label>
              <input
                type="number"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                placeholder="Any price (₹)"
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center space-x-2 px-8"
            >
              <Search className="h-4 w-4" />
              <span>{loading ? 'Searching...' : 'Search Flights'}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-gray-900">
          {flights.length > 0 ? `${flights.length} flights found` : 'No flights found'}
        </h2>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="grid gap-4">
            {flights.map((flight) => (
              <FlightCard key={flight.id} flight={flight} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FlightSearch;