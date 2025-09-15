import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, Clock, Users } from 'lucide-react';
import { format } from 'date-fns';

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

interface FlightCardProps {
  flight: Flight;
}

const FlightCard: React.FC<FlightCardProps> = ({ flight }) => {
  const navigate = useNavigate();

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm');
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), 'MMM dd');
  };

  const calculateDuration = () => {
    const departure = new Date(flight.departure_time);
    const arrival = new Date(flight.arrival_time);
    const diffMs = arrival.getTime() - departure.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  return (
    <div className="card p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex items-center space-x-2">
              <Plane className="h-5 w-5 text-blue-600" />
              <span className="font-semibold text-gray-900">{flight.airline}</span>
              <span className="text-gray-500">{flight.flight_number}</span>
            </div>
            <span className="text-sm text-gray-500">{flight.aircraft_type}</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {formatTime(flight.departure_time)}
                </div>
                <div className="text-sm text-gray-500">{flight.departure_airport}</div>
                <div className="text-xs text-gray-400">{formatDate(flight.departure_time)}</div>
              </div>

              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Clock className="h-4 w-4 text-gray-400 mx-auto mb-1" />
                  <div className="text-sm text-gray-500">{calculateDuration()}</div>
                  <div className="w-24 h-px bg-gray-300 mt-1"></div>
                </div>
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">
                  {formatTime(flight.arrival_time)}
                </div>
                <div className="text-sm text-gray-500">{flight.arrival_airport}</div>
                <div className="text-xs text-gray-400">{formatDate(flight.arrival_time)}</div>
              </div>
            </div>

            <div className="text-right ml-8">
              <div className="text-3xl font-bold text-blue-600">
                ₹{flight.price.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center text-sm text-gray-500 mt-1">
                <Users className="h-4 w-4 mr-1" />
                {flight.available_seats} seats left
              </div>
              <button
                onClick={() => navigate(`/book/${flight.id}`)}
                disabled={flight.available_seats === 0}
                className="btn-primary mt-3 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {flight.available_seats === 0 ? 'Sold Out' : 'Book Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlightCard;