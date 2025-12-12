import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import LanguageToggle from './LanguageToggle';
import { ArrowLeft, Upload, Clock, CheckCircle, XCircle, Coins } from 'lucide-react';

type View = 'submit' | 'status';

interface Activity {
  id: string;
  type: string;
  description: string;
  images: string[];
  status: 'pending' | 'approved' | 'rejected';
  credits?: number;
  date: string;
}

export default function GreenCredit() {
  const navigate = useNavigate();
  const { t } = useApp();
  const [view, setView] = useState<View>('submit');
  const [activityType, setActivityType] = useState('');
  const [customActivity, setCustomActivity] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  
  const [activities] = useState<Activity[]>([
    {
      id: '1',
      type: 'Planted Trees',
      description: 'Planted 50 neem trees along the farm boundary',
      images: ['https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400'],
      status: 'approved',
      credits: 25,
      date: '2024-11-15',
    },
    {
      id: '2',
      type: 'Solar Panel Installed',
      description: 'Installed 5kW solar panel system for irrigation pump',
      images: ['https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400'],
      status: 'approved',
      credits: 50,
      date: '2024-11-10',
    },
    {
      id: '3',
      type: 'Organic Compost',
      description: 'Started vermicompost unit for organic waste management',
      images: ['https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=400'],
      status: 'pending',
      date: '2024-12-01',
    },
    {
      id: '4',
      type: 'Reduced Chemicals',
      description: 'Switched to natural pest control methods',
      images: ['https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400'],
      status: 'rejected',
      date: '2024-11-20',
    },
  ]);
  
  const activityTypes = [
    'Planted Trees',
    'Solar Panel Installed',
    'Organic Compost',
    'Reduced Chemicals',
    'Water Conservation',
    'Other',
  ];
  
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const readers = files.map(file => {
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });
    });
    
    Promise.all(readers).then(results => {
      setImages([...images, ...results]);
    });
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock submission
    alert('Activity submitted for verification!');
    setActivityType('');
    setCustomActivity('');
    setDescription('');
    setImages([]);
    setView('status');
  };
  
  const totalCredits = activities
    .filter(a => a.status === 'approved')
    .reduce((sum, a) => sum + (a.credits || 0), 0);
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <LanguageToggle />
      
      {/* Header */}
      <div className="bg-green-600 text-white py-6 shadow-lg">
        <div className="container mx-auto px-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/farmer-dashboard')}
            className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div className="flex-1">
            <h2>{t('green.credit')}</h2>
          </div>
          <div className="flex items-center gap-2 bg-white/20 rounded-full px-4 py-2">
            <Coins className="w-5 h-5" />
            <span>{totalCredits} Credits</span>
          </div>
        </div>
      </div>
      
      {/* View Toggle */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex">
            <button
              onClick={() => setView('submit')}
              className={`flex-1 py-4 transition-colors ${
                view === 'submit'
                  ? 'text-green-600 border-b-4 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              {t('submit.activity')}
            </button>
            <button
              onClick={() => setView('status')}
              className={`flex-1 py-4 transition-colors ${
                view === 'status'
                  ? 'text-green-600 border-b-4 border-green-600'
                  : 'text-gray-600 hover:text-green-600'
              }`}
            >
              {t('activity.status')}
            </button>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Submit Activity View */}
        {view === 'submit' && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl shadow-2xl p-8">
              <h3 className="text-gray-900 mb-6">{t('submit.activity')}</h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Activity Type */}
                <div>
                  <label className="block text-gray-700 mb-3">{t('activity.type')}</label>
                  <div className="grid grid-cols-2 gap-3">
                    {activityTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setActivityType(type);
                          if (type !== 'Other') setCustomActivity('');
                        }}
                        className={`px-4 py-4 rounded-xl border-2 transition-all ${
                          activityType === type
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Custom Activity (if Other is selected) */}
                {activityType === 'Other' && (
                  <div>
                    <input
                      type="text"
                      value={customActivity}
                      onChange={(e) => setCustomActivity(e.target.value)}
                      placeholder="Describe your activity type..."
                      className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-green-500 outline-none transition-colors"
                      required
                    />
                  </div>
                )}
                
                {/* Description */}
                <div>
                  <label className="block text-gray-700 mb-3">{t('description')}</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    required
                    placeholder="Provide details about your sustainable activity..."
                    className="w-full px-4 py-4 rounded-xl border-2 border-gray-200 focus:border-green-500 outline-none transition-colors"
                  ></textarea>
                </div>
                
                {/* Upload Images */}
                <div>
                  <label className="block text-gray-700 mb-3">{t('upload.images')}</label>
                  
                  {images.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      {images.map((img, index) => (
                        <div key={index} className="relative aspect-square">
                          <img
                            src={img}
                            alt={`Upload ${index + 1}`}
                            className="w-full h-full object-cover rounded-xl"
                          />
                          <button
                            type="button"
                            onClick={() => setImages(images.filter((_, i) => i !== index))}
                            className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <label className="block">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-green-500 transition-colors">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">Click to upload images</p>
                      <p className="text-gray-400">Multiple images allowed</p>
                    </div>
                  </label>
                </div>
                
                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={!activityType || !description || images.length === 0}
                  className="w-full bg-green-600 text-white py-5 rounded-2xl hover:bg-green-700 transition-colors shadow-lg disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {t('submit')}
                </button>
              </form>
            </div>
          </div>
        )}
        
        {/* Activity Status View */}
        {view === 'status' && (
          <div className="max-w-4xl mx-auto">
            <div className="mb-6 bg-green-50 rounded-2xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 mb-1">{t('credits.earned')}</p>
                  <p className="text-green-700">{totalCredits} Credits</p>
                </div>
                <Coins className="w-12 h-12 text-green-600" />
              </div>
            </div>
            
            <div className="space-y-6">
              {activities.map((activity) => (
                <div key={activity.id} className="bg-white rounded-3xl shadow-lg p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="text-gray-900 mb-2">{activity.type}</h4>
                      <p className="text-gray-600 mb-2">{activity.description}</p>
                      <p className="text-gray-400">{new Date(activity.date).toLocaleDateString()}</p>
                    </div>
                    
                    <div className={`px-4 py-2 rounded-full flex items-center gap-2 ${
                      activity.status === 'approved' ? 'bg-green-100 text-green-700' :
                      activity.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {activity.status === 'approved' && <CheckCircle className="w-5 h-5" />}
                      {activity.status === 'pending' && <Clock className="w-5 h-5" />}
                      {activity.status === 'rejected' && <XCircle className="w-5 h-5" />}
                      <span className="capitalize">{activity.status}</span>
                    </div>
                  </div>
                  
                  {/* Images */}
                  <div className="grid grid-cols-3 gap-3 mb-4">
                    {activity.images.map((img, index) => (
                      <img
                        key={index}
                        src={img}
                        alt={`Activity ${index + 1}`}
                        className="w-full aspect-square object-cover rounded-xl"
                      />
                    ))}
                  </div>
                  
                  {/* Credits Earned */}
                  {activity.status === 'approved' && activity.credits && (
                    <div className="bg-green-50 rounded-xl p-4 flex items-center justify-between">
                      <span className="text-gray-700">{t('credits.earned')}</span>
                      <div className="flex items-center gap-2 text-green-700">
                        <Coins className="w-5 h-5" />
                        <span>{activity.credits} Credits</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
