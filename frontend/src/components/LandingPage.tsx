import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Plane, MapPin, Clock, Shield, Star, Users } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Plane,
      title: 'Easy Flight Booking',
      description: 'Book flights across India with just a few clicks'
    },
    {
      icon: Shield,
      title: 'Secure Payments',
      description: 'Safe and secure payment processing with multiple options'
    },
    {
      icon: Clock,
      title: '24/7 Support',
      description: 'Round-the-clock customer support for all your travel needs'
    },
    {
      icon: Star,
      title: 'Best Prices',
      description: 'Competitive prices and exclusive deals on domestic flights'
    }
  ];

  const popularRoutes = [
    { from: 'DEL', to: 'BOM', fromName: 'Delhi', toName: 'Mumbai', price: '₹4,500' },
    { from: 'BLR', to: 'DEL', fromName: 'Bangalore', toName: 'Delhi', price: '₹6,200' },
    { from: 'BOM', to: 'GOI', fromName: 'Mumbai', toName: 'Goa', price: '₹3,800' },
    { from: 'CCU', to: 'BLR', fromName: 'Kolkata', toName: 'Bangalore', price: '₹5,500' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-blue-50 via-white to-blue-100 py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-indigo-600/5"></div>
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <div className="absolute top-10 left-10 w-20 h-20 bg-blue-300 rounded-full opacity-20 animate-bounce"></div>
          <div className="absolute top-32 right-20 w-16 h-16 bg-indigo-300 rounded-full opacity-20 animate-pulse"></div>
          <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-blue-300 rounded-full opacity-20 animate-bounce delay-1000"></div>
          <div className="absolute bottom-32 right-1/3 w-14 h-14 bg-indigo-300 rounded-full opacity-20 animate-pulse delay-500"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <Plane className="h-20 w-20 text-blue-600 animate-pulse" />
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">🇮🇳</span>
              </div>
            </div>
          </div>
          <h1 className="text-6xl font-bold text-gray-900 mb-8 leading-tight">
            Welcome to <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">SkyBook India</span>
          </h1>
          <p className="text-2xl text-gray-700 mb-10 max-w-4xl mx-auto leading-relaxed">
            Your trusted partner for domestic flight bookings across India. 
            Discover incredible destinations from <span className="font-semibold text-blue-600">Kashmir to Kanyakumari</span> with the best prices and service.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button
              onClick={() => navigate('/search')}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-5 px-10 rounded-xl text-xl transition-all duration-300 flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <Plane className="h-6 w-6" />
              <span>✈️ Search Flights</span>
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white font-bold py-5 px-10 rounded-xl text-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              🔐 Admin Login
            </button>
          </div>
          
          {/* Indian Flag Animation */}
          <div className="mt-12 flex justify-center">
            <div className="flex space-x-1">
              <div className="w-2 h-8 bg-orange-500 animate-pulse"></div>
              <div className="w-2 h-8 bg-white animate-pulse delay-200"></div>
              <div className="w-2 h-8 bg-green-500 animate-pulse delay-400"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">Why Choose SkyBook India? 🇮🇳</h2>
            <p className="text-xl text-gray-600">Experience the best in Indian aviation with our premium services</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center p-8 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-t-4 border-orange-500">
                  <div className="flex justify-center mb-6">
                    <div className="p-4 bg-gradient-to-r from-orange-100 to-green-100 rounded-full">
                      <Icon className="h-12 w-12 text-orange-600" />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Popular Routes */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-6">🛫 Popular Routes</h2>
            <p className="text-xl text-gray-600">Explore India's most traveled destinations</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {popularRoutes.map((route, index) => (
              <div key={index} className="bg-gradient-to-br from-orange-50 to-green-50 rounded-xl p-8 border-2 border-orange-200 hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-105 hover:border-orange-400"
                   onClick={() => navigate('/search')}>
                <div className="flex items-center justify-between mb-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">{route.from}</div>
                    <div className="text-sm text-gray-600">{route.fromName}</div>
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="relative">
                      <Plane className="h-8 w-8 text-orange-600 transform rotate-90 animate-pulse" />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">{route.to}</div>
                    <div className="text-sm text-gray-600">{route.toName}</div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{route.price}</div>
                  <div className="text-sm text-gray-500 font-medium">Starting from</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-20 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-full bg-black opacity-10"></div>
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full opacity-5 animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-24 h-24 bg-white rounded-full opacity-5 animate-bounce"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center text-white relative">
            <div>
              <div className="text-6xl font-bold mb-4 animate-pulse">50+</div>
              <div className="text-xl font-semibold">🏙️ Cities Connected</div>
            </div>
            <div>
              <div className="text-6xl font-bold mb-4 animate-pulse delay-200">1M+</div>
              <div className="text-xl font-semibold">😊 Happy Travelers</div>
            </div>
            <div>
              <div className="text-6xl font-bold mb-4 animate-pulse delay-400">24/7</div>
              <div className="text-xl font-semibold">📞 Customer Support</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 bg-gray-900 relative overflow-hidden">
        {/* Animated Stars */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-2 h-2 bg-white rounded-full animate-ping"></div>
          <div className="absolute top-40 right-32 w-1 h-1 bg-white rounded-full animate-pulse"></div>
          <div className="absolute bottom-32 left-1/4 w-1 h-1 bg-white rounded-full animate-ping delay-1000"></div>
          <div className="absolute bottom-20 right-20 w-2 h-2 bg-white rounded-full animate-pulse delay-500"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-bold text-white mb-6">Ready to Explore India? 🇮🇳</h2>
          <p className="text-2xl text-gray-300 mb-10 max-w-3xl mx-auto">Book your next adventure with SkyBook India today and discover the incredible diversity of our beautiful nation</p>
          <button
            onClick={() => navigate('/search')}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold py-6 px-12 rounded-xl text-2xl transition-all duration-300 flex items-center justify-center space-x-3 mx-auto shadow-2xl hover:shadow-3xl transform hover:scale-110"
          >
            <Plane className="h-7 w-7" />
            <span>🎫 Start Booking Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;