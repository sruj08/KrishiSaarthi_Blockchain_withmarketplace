import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import Header from './Header';
import { CheckCircle, XCircle, AlertCircle, ImageIcon, HelpCircle } from 'lucide-react';

type View = 'pending' | 'verified';

interface Submission {
  id: string;
  farmerId: string;
  farmerName: string;
  activityType: string;
  description: string;
  images: string[];
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  credits?: number;
}

export default function ValidatorDashboard() {
  const navigate = useNavigate();
  const { t, user } = useApp();
  const [view, setView] = useState<View>('pending');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  
  const [submissions, setSubmissions] = useState<Submission[]>([
    {
      id: '1',
      farmerId: 'F001',
      farmerName: 'राज पाटिल',
      activityType: 'Planted Trees',
      description: 'Planted 50 neem trees along the farm boundary',
      images: ['https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400'],
      date: '2024-12-03',
      status: 'pending',
    },
    {
      id: '2',
      farmerId: 'F002',
      farmerName: 'सीता देवी',
      activityType: 'Water Conservation',
      description: 'Installed drip irrigation system for 2 acres of land',
      images: ['https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400'],
      date: '2024-12-03',
      status: 'pending',
    },
    {
      id: '3',
      farmerId: 'F003',
      farmerName: 'रमेश कुमार',
      activityType: 'Organic Compost',
      description: 'Started vermicompost unit for organic waste management',
      images: ['https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=400'],
      date: '2024-12-02',
      status: 'pending',
    },
    {
      id: '4',
      farmerId: 'F001',
      farmerName: 'राज पाटिल',
      activityType: 'Solar Panel Installed',
      description: 'Installed 5kW solar panel system for irrigation pump',
      images: ['https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400'],
      date: '2024-11-25',
      status: 'approved',
      credits: 50,
    },
    {
      id: '5',
      farmerId: 'F004',
      farmerName: 'गीता शर्मा',
      activityType: 'Reduced Chemicals',
      description: 'Switched to natural pest control methods',
      images: ['https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400'],
      date: '2024-11-20',
      status: 'rejected',
    },
  ]);
  
  const handleApprove = (submissionId: string) => {
    const credits = Math.floor(Math.random() * 30) + 20; // 20-50 credits
    setSubmissions(submissions.map(s => 
      s.id === submissionId 
        ? { ...s, status: 'approved' as const, credits }
        : s
    ));
    setSelectedSubmission(null);
  };
  
  const handleReject = (submissionId: string) => {
    setSubmissions(submissions.map(s => 
      s.id === submissionId 
        ? { ...s, status: 'rejected' as const }
        : s
    ));
    setSelectedSubmission(null);
  };
  
  const pendingSubmissions = submissions.filter(s => s.status === 'pending');
  const verifiedSubmissions = submissions.filter(s => s.status !== 'pending');
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <Header />
      
      {/* View Toggle */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4">
          <div className="flex">
            <button
              onClick={() => setView('pending')}
              className={`flex-1 py-4 transition-colors ${
                view === 'pending'
                  ? 'text-blue-600 border-b-4 border-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              {t('pending.verifications')} ({pendingSubmissions.length})
            </button>
            <button
              onClick={() => setView('verified')}
              className={`flex-1 py-4 transition-colors ${
                view === 'verified'
                  ? 'text-blue-600 border-b-4 border-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              {t('verified.activities')} ({verifiedSubmissions.length})
            </button>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-12">
        {/* Pending Verifications */}
        {view === 'pending' && (
          <div className="max-w-6xl mx-auto">
            {pendingSubmissions.length === 0 ? (
              <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
                <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-gray-600">No pending verifications</h3>
                <p className="text-gray-400">All submissions have been reviewed</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {pendingSubmissions.map((submission) => (
                  <div key={submission.id} className="bg-white rounded-3xl shadow-lg p-6">
                    {/* Farmer Info */}
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-gray-900">{submission.farmerName}</h4>
                        <p className="text-gray-500">ID: {submission.farmerId}</p>
                      </div>
                      <div className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {t('pending')}
                      </div>
                    </div>
                    
                    {/* Activity Info */}
                    <div className="mb-4">
                      <p className="text-gray-600 mb-1">{t('activity.type')}</p>
                      <p className="text-gray-900 mb-3">{submission.activityType}</p>
                      
                      <p className="text-gray-600 mb-1">{t('description')}</p>
                      <p className="text-gray-700 mb-3">{submission.description}</p>
                      
                      <p className="text-gray-400">{new Date(submission.date).toLocaleDateString()}</p>
                    </div>
                    
                    {/* Images */}
                    <div className="mb-4">
                      <p className="text-gray-600 mb-2 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        Uploaded Images ({submission.images.length})
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {submission.images.map((img, index) => (
                          <img
                            key={index}
                            src={img}
                            alt={`Evidence ${index + 1}`}
                            className="w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => setSelectedSubmission(submission)}
                          />
                        ))}
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleApprove(submission.id)}
                        className="bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <CheckCircle className="w-4 h-4" />
                        {t('approve')}
                      </button>
                      <button
                        onClick={() => handleReject(submission.id)}
                        className="bg-red-600 text-white py-3 rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <XCircle className="w-4 h-4" />
                        {t('reject')}
                      </button>
                      <button className="bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        More Info
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Verified Activities */}
        {view === 'verified' && (
          <div className="max-w-6xl mx-auto">
            <div className="space-y-4">
              {verifiedSubmissions.map((submission) => (
                <div key={submission.id} className="bg-white rounded-2xl shadow-md p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-gray-900">{submission.farmerName}</h4>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-600">{submission.activityType}</span>
                      </div>
                      <p className="text-gray-600 mb-2">{submission.description}</p>
                      <p className="text-gray-400">{new Date(submission.date).toLocaleDateString()}</p>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2">
                      <div className={`px-4 py-2 rounded-full flex items-center gap-2 ${
                        submission.status === 'approved' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {submission.status === 'approved' ? (
                          <CheckCircle className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        <span className="capitalize">{submission.status}</span>
                      </div>
                      
                      {submission.status === 'approved' && submission.credits && (
                        <div className="bg-green-50 px-4 py-2 rounded-full text-green-700">
                          {submission.credits} Credits
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Image Modal */}
      {selectedSubmission && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedSubmission(null)}
        >
          <div className="max-w-4xl w-full bg-white rounded-3xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-gray-900">{selectedSubmission.activityType}</h3>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300"
              >
                ×
              </button>
            </div>
            
            <div className="grid grid-cols-1 gap-4 mb-4">
              {selectedSubmission.images.map((img, index) => (
                <img
                  key={index}
                  src={img}
                  alt={`Evidence ${index + 1}`}
                  className="w-full rounded-xl"
                />
              ))}
            </div>
            
            <p className="text-gray-700 mb-4">{selectedSubmission.description}</p>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleApprove(selectedSubmission.id)}
                className="bg-green-600 text-white py-4 rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-5 h-5" />
                {t('approve')}
              </button>
              <button
                onClick={() => handleReject(selectedSubmission.id)}
                className="bg-red-600 text-white py-4 rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
              >
                <XCircle className="w-5 h-5" />
                {t('reject')}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Help Button */}
      <button className="fixed bottom-6 right-6 w-12 h-12 bg-gray-900 text-white rounded-full flex items-center justify-center hover:bg-gray-800 transition-colors shadow-lg z-20 hover:scale-110">
        <HelpCircle className="w-6 h-6" />
      </button>
    </div>
  );
}