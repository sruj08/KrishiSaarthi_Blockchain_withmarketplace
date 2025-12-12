import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import Header from './Header';
import { ShoppingCart, Leaf, TrendingUp, HelpCircle, CheckCircle, MapPin, Filter } from 'lucide-react';

type View = 'purchase' | 'marketplace';

interface CreditListing {
  id: string;
  farmerId: string;
  farmerName: string;
  activityType: string;
  location: string;
  credits: number;
  pricePerCredit: number;
  verified: boolean;
  date: string;
  image: string;
}

export default function BuyerDashboard() {
  const navigate = useNavigate();
  const { t, user } = useApp();
  const [view, setView] = useState<View>('purchase');
  const [selectedQuantity, setSelectedQuantity] = useState<number>(0);
  const [customQuantity, setCustomQuantity] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [showReceipt, setShowReceipt] = useState(false);
  const [purchasedCredits, setPurchasedCredits] = useState(0);
  
  const [listings] = useState<CreditListing[]>([
    {
      id: '1',
      farmerId: 'F001',
      farmerName: 'राज पाटिल',
      activityType: 'Planted Trees',
      location: 'Maharashtra, India',
      credits: 25,
      pricePerCredit: 50,
      verified: true,
      date: '2024-11-15',
      image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400',
    },
    {
      id: '2',
      farmerId: 'F002',
      farmerName: 'सीता देवी',
      activityType: 'Solar Panel Installed',
      location: 'Punjab, India',
      credits: 50,
      pricePerCredit: 75,
      verified: true,
      date: '2024-11-10',
      image: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400',
    },
    {
      id: '3',
      farmerId: 'F003',
      farmerName: 'रमेश कुमार',
      activityType: 'Water Conservation',
      location: 'Rajasthan, India',
      credits: 30,
      pricePerCredit: 60,
      verified: true,
      date: '2024-11-08',
      image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400',
    },
    {
      id: '4',
      farmerId: 'F004',
      farmerName: 'गीता शर्मा',
      activityType: 'Organic Compost',
      location: 'Karnataka, India',
      credits: 20,
      pricePerCredit: 45,
      verified: true,
      date: '2024-11-05',
      image: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=400',
    },
    {
      id: '5',
      farmerId: 'F005',
      farmerName: 'अमित वर्मा',
      activityType: 'Planted Trees',
      location: 'Uttar Pradesh, India',
      credits: 35,
      pricePerCredit: 55,
      verified: true,
      date: '2024-11-01',
      image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400',
    },
  ]);
  
  const quickQuantities = [10, 20, 50, 100];
  
  const handlePurchase = (listing: CreditListing) => {
    setPurchasedCredits(listing.credits);
    setShowReceipt(true);
  };
  
  const handleBulkPurchase = () => {
    const qty = customQuantity ? parseInt(customQuantity) : selectedQuantity;
    if (qty > 0) {
      setPurchasedCredits(qty);
      setShowReceipt(true);
    }
  };
  
  const filteredListings = filterType === 'all' 
    ? listings 
    : listings.filter(l => l.activityType === filterType);
  
  const activityTypes = ['all', ...Array.from(new Set(listings.map(l => l.activityType)))];
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <Header />
      
      {/* View Toggle */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex">
            <button
              onClick={() => setView('purchase')}
              className={`flex-1 py-4 transition-colors ${
                view === 'purchase'
                  ? 'text-green-600 border-b-4 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              {t('purchase.credits')}
            </button>
            <button
              onClick={() => setView('marketplace')}
              className={`flex-1 py-4 transition-colors ${
                view === 'marketplace'
                  ? 'text-green-600 border-b-4 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              {t('marketplace')}
            </button>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Purchase Credits View */}
        {view === 'purchase' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl p-8">
              <div className="text-center mb-8">
                <ShoppingCart className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-gray-900 mb-2">{t('purchase.credits')}</h3>
                <p className="text-gray-600">Select how many credits you'd like to purchase</p>
              </div>
              
              {/* Quick Select */}
              <div className="mb-6">
                <p className="text-gray-700 mb-4">Quick Select</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {quickQuantities.map((qty) => (
                    <button
                      key={qty}
                      onClick={() => {
                        setSelectedQuantity(qty);
                        setCustomQuantity('');
                      }}
                      className={`py-6 rounded-xl border-2 transition-all ${
                        selectedQuantity === qty
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-200 hover:border-green-300'
                      }`}
                    >
                      <div className="text-green-600 mb-1">{qty}</div>
                      <div className="text-gray-500">Credits</div>
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Custom Amount */}
              <div className="mb-6">
                <p className="text-gray-700 mb-4">Or enter custom amount</p>
                <input
                  type="number"
                  value={customQuantity}
                  onChange={(e) => {
                    setCustomQuantity(e.target.value);
                    setSelectedQuantity(0);
                  }}
                  placeholder="Enter number of credits..."
                  className="w-full px-4 py-5 rounded-xl border-2 border-gray-200 focus:border-green-500 outline-none transition-colors"
                />
              </div>
              
              {/* Price Estimate */}
              {(selectedQuantity > 0 || customQuantity) && (
                <div className="bg-green-50 rounded-2xl p-6 mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700">Credits</span>
                    <span className="text-gray-900">{customQuantity || selectedQuantity}</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-700">Price per credit</span>
                    <span className="text-gray-900">₹60</span>
                  </div>
                  <div className="border-t border-green-200 my-3"></div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-900">Total Amount</span>
                    <span className="text-green-700">₹{(customQuantity ? parseInt(customQuantity) : selectedQuantity) * 60}</span>
                  </div>
                </div>
              )}
              
              {/* Purchase Button */}
              <button
                onClick={handleBulkPurchase}
                disabled={!selectedQuantity && !customQuantity}
                className="w-full bg-green-600 text-white py-5 rounded-2xl hover:bg-green-700 transition-colors shadow-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Purchase Credits
              </button>
            </div>
          </div>
        )}
        
        {/* Marketplace View */}
        {view === 'marketplace' && (
          <div className="max-w-6xl mx-auto">
            {/* Filters */}
            <div className="mb-8 bg-white rounded-2xl shadow-md p-6">
              <div className="flex items-center gap-3 mb-4">
                <Filter className="w-5 h-5 text-gray-600" />
                <h4 className="text-gray-900">Filter by Activity Type</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {activityTypes.map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type)}
                    className={`px-4 py-2 rounded-full transition-all ${
                      filterType === type
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type === 'all' ? 'All' : type}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Listings */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredListings.map((listing) => (
                <div key={listing.id} className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow">
                  {/* Image */}
                  <div className="relative h-48">
                    <img
                      src={listing.image}
                      alt={listing.activityType}
                      className="w-full h-full object-cover"
                    />
                    {listing.verified && (
                      <div className="absolute top-3 right-3 bg-green-600 text-white px-3 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle className="w-4 h-4" />
                        {t('verified')}
                      </div>
                    )}
                  </div>
                  
                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Leaf className="w-5 h-5 text-green-600" />
                      <h4 className="text-gray-900">{listing.activityType}</h4>
                    </div>
                    
                    <p className="text-gray-700 mb-2">{listing.farmerName}</p>
                    
                    <div className="flex items-center gap-2 text-gray-500 mb-4">
                      <MapPin className="w-4 h-4" />
                      <span>{listing.location}</span>
                    </div>
                    
                    <div className="bg-green-50 rounded-xl p-4 mb-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-600">Available Credits</span>
                        <span className="text-green-700">{listing.credits}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-600">Price</span>
                        <span className="text-gray-900">₹{listing.pricePerCredit}/credit</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handlePurchase(listing)}
                      className="w-full bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      {t('buy')} - ₹{listing.credits * listing.pricePerCredit}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Receipt Modal */}
      {showReceipt && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setShowReceipt(false)}
        >
          <div className="max-w-md w-full bg-white rounded-3xl p-8" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h3 className="text-green-700 mb-2">Purchase Successful!</h3>
              <p className="text-gray-600">Your green credits have been added to your account</p>
            </div>
            
            <div className="bg-green-50 rounded-2xl p-6 mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-700">Credits Purchased</span>
                <span className="text-green-700">{purchasedCredits}</span>
              </div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-700">Price per Credit</span>
                <span className="text-gray-900">₹60</span>
              </div>
              <div className="border-t border-green-200 my-3"></div>
              <div className="flex justify-between items-center">
                <span className="text-gray-900">Total Paid</span>
                <span className="text-green-700">₹{purchasedCredits * 60}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={() => setShowReceipt(false)}
                className="w-full bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-colors"
              >
                Continue Shopping
              </button>
              <button
                onClick={() => setShowReceipt(false)}
                className="w-full bg-gray-200 text-gray-700 py-4 rounded-xl hover:bg-gray-300 transition-colors"
              >
                Download Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}