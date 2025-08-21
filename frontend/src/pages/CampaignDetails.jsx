import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Target, 
  TrendingUp, 
  Users, 
  Heart, 
  Share2, 
  AlertCircle,
  CheckCircle,
  Clock,
  Edit3,
  Trash2,
  Shield
} from 'lucide-react';
import { useContract } from '../hooks/useContract';
import { useContractContext } from '../context/ContractContext';
import DonationModal from '../components/DonationModal';
import ConnectWalletModal from '../components/ConnectWalletModal';

export default function CampaignDetails() {
  const { id } = useParams();
  const { account } = useContractContext();
  const { getCampaign, donateWithName, isAdmin } = useContract();
  
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userIsAdmin, setUserIsAdmin] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showConnectWalletModal, setShowConnectWalletModal] = useState(false);

  // Fetch campaign details
  useEffect(() => {
    const fetchCampaign = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        const campaignData = await getCampaign(parseInt(id));
        setCampaign(campaignData);
      } catch (err) {
        console.error('Error fetching campaign:', err);
        setError('Failed to load campaign details. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCampaign();
  }, [id, getCampaign]);

  // Check if user is admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (account) {
        try {
          const adminStatus = await isAdmin(account);
          setUserIsAdmin(adminStatus);
        } catch (err) {
          console.error('Error checking admin status:', err);
        }
      }
    };

    checkAdminStatus();
  }, [account, isAdmin]);

  // Handle donation modal close and refresh
  const handleDonationModalClose = async () => {
    setShowDonationModal(false);
    
    // Refresh campaign data to show updated donation amount
    try {
      const updatedCampaign = await getCampaign(campaign.id);
      setCampaign(updatedCampaign);
    } catch (err) {
      console.error('Error refreshing campaign data:', err);
    }
  };

  // Handle donation button click - check wallet connection first
  const handleDonateClick = () => {
    if (!account) {
      setShowConnectWalletModal(true);
    } else {
      setShowDonationModal(true);
    }
  };

  // Calculate progress percentage
  const progressPercentage = campaign ? Math.min((campaign.amountRaised / campaign.goal) * 100, 100) : 0;
  
  // Check if campaign is expired
  const isExpired = campaign ? Date.now() / 1000 > campaign.deadline : false;
  
  // Get status info
  const getStatusInfo = () => {
    if (!campaign) return { text: 'Unknown', color: 'gray', icon: AlertCircle };
    
    if (campaign.status === 0) return { text: 'Active', color: 'green', icon: CheckCircle };
    if (campaign.status === 1) return { text: 'Successful', color: 'blue', icon: CheckCircle };
    if (campaign.status === 2) return { text: 'Failed', color: 'red', icon: AlertCircle };
    if (campaign.status === 3) return { text: 'Cancelled', color: 'gray', icon: AlertCircle };
    if (campaign.status === 4) return { text: 'Suspended', color: 'yellow', icon: AlertCircle };
    
    return { text: 'Unknown', color: 'gray', icon: AlertCircle };
  };

  const statusInfo = getStatusInfo();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        <p className="ml-4 text-lg">Loading campaign details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Campaign Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <Link 
            to="/campaigns" 
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Back to Campaigns
          </Link>
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Campaign Not Found
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            The campaign you're looking for doesn't exist.
          </p>
          <Link 
            to="/campaigns" 
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Back to Campaigns
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Back Button */}
        <Link 
          to="/campaigns"
          className="inline-flex items-center text-green-600 hover:text-green-700 mb-6 transition"
        >
          ← Back to Campaigns
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2">
            
            {/* Campaign Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden mb-6"
            >
              {/* Campaign Image */}
              <div className="aspect-video relative">
                <img
                  src={campaign.image}
                  alt={campaign.title}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/800x400?text=Campaign+Image';
                  }}
                />
                <div className="absolute top-4 left-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-${statusInfo.color}-100 text-${statusInfo.color}-800 dark:bg-${statusInfo.color}-900 dark:text-${statusInfo.color}-200`}>
                    <statusInfo.icon className="w-4 h-4 mr-1" />
                    {statusInfo.text}
                  </span>
                </div>
                
                {/* Admin Controls */}
                {userIsAdmin && (
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition">
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {campaign.title}
                  </h1>
                  <div className="flex gap-2">
                    <button className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition">
                      <Share2 className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-red-500 hover:text-red-700 transition">
                      <Heart className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {isExpired ? 'Expired' : 'Ends'} {new Date(campaign.deadline * 1000).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{campaign.donorCount} supporters</span>
                  </div>
                  {campaign.partyName && (
                    <div className="flex items-center gap-1">
                      <Shield className="w-4 h-4" />
                      <span>{campaign.partyName}</span>
                    </div>
                  )}
                </div>

                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                  {campaign.story}
                </p>
              </div>
            </motion.div>

            {/* Campaign Creator */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Campaign Creator
              </h3>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                  {campaign.creator.slice(2, 4).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    {campaign.creator.slice(0, 6)}...{campaign.creator.slice(-4)}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Campaign Creator</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Progress Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
            >
              <div className="mb-4">
                <div className="flex justify-between items-baseline mb-2">
                  <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {campaign.amountRaised.toFixed(4)} ETH
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    of {campaign.goal.toFixed(2)} ETH
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-3">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>{progressPercentage.toFixed(1)}% funded</span>
                  <span>
                    {Math.max(0, Math.ceil((campaign.deadline * 1000 - Date.now()) / (1000 * 60 * 60 * 24)))} days left
                  </span>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center">
                  <Target className="w-6 h-6 text-green-600 mx-auto mb-1" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Goal</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    {campaign.goal.toFixed(2)} ETH
                  </p>
                </div>
                <div className="text-center">
                  <TrendingUp className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">Raised</p>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">
                    {campaign.amountRaised.toFixed(4)} ETH
                  </p>
                </div>
              </div>

              {/* Donation Button */}
              {campaign.status === 0 && !isExpired ? (
                <button
                  onClick={handleDonateClick}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-green-600 hover:to-green-700 transition transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Heart className="w-5 h-5" />
                  Support This Campaign
                </button>
              ) : (
                <div className="text-center">
                  {campaign.status !== 0 ? (
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      This campaign is no longer accepting donations
                    </p>
                  ) : isExpired ? (
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      This campaign has expired
                    </p>
                  ) : null}
                </div>
              )}
            </motion.div>

            {/* Top Donor Info */}
            {campaign.topDonor && campaign.topDonor !== '0x0000000000000000000000000000000000000000' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Top Supporter
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      {campaign.topDonor.slice(0, 6)}...{campaign.topDonor.slice(-4)}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {campaign.topDonation.toFixed(4)} ETH
                    </p>
                  </div>
                  <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">👑</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Recent Activity */}
            {campaign.recentDonor && campaign.recentDonor !== '0x0000000000000000000000000000000000000000' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Recent Activity
                </h3>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                    {campaign.recentDonor.slice(2, 4).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm text-gray-900 dark:text-gray-100">
                      Recent supporter: {campaign.recentDonor.slice(0, 6)}...{campaign.recentDonor.slice(-4)}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      Just supported this campaign
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
      
      {/* Donation Modal */}
      <DonationModal
        isOpen={showDonationModal}
        onClose={handleDonationModalClose}
        campaign={campaign}
      />
      
      {/* Connect Wallet Modal */}
      <ConnectWalletModal
        isOpen={showConnectWalletModal}
        onClose={() => setShowConnectWalletModal(false)}
        action="donate"
      />
    </div>
  );
}
