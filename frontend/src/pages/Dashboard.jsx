import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  User, 
  TrendingUp, 
  Heart, 
  Settings, 
  Plus, 
  Eye,
  Edit,
  Trash2,
  Download,
  Calendar,
  Target,
  Users,
  Copy,
  ExternalLink,
  Wallet,
  Activity
} from 'lucide-react';
import { useContractContext } from '../context/ContractContext';
import { useContract } from '../hooks/useContract';
import CampaignCard from '../components/CampaignCard';

export default function Dashboard() {
  const { account, disconnectWallet } = useContractContext();
  const { getAllCampaigns, withdrawFunds, deleteCampaign } = useContract();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [userCampaigns, setUserCampaigns] = useState([]);
  const [userDonations, setUserDonations] = useState([]);
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    totalRaised: 0,
    totalDonated: 0,
    activeCampaigns: 0
  });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});

  // Fetch user's campaigns and donations
  const fetchUserData = useCallback(async () => {
    if (!account) return;
    
    try {
      setLoading(true);
      const allCampaigns = await getAllCampaigns(1, 100);
      
      // Filter campaigns created by the user
      const myCampaigns = allCampaigns.filter(campaign => 
        campaign.creator.toLowerCase() === account.toLowerCase()
      );
      
      setUserCampaigns(myCampaigns);
      
      // Calculate stats
      const totalRaised = myCampaigns.reduce((sum, campaign) => sum + campaign.amountRaised, 0);
      const activeCampaigns = myCampaigns.filter(campaign => campaign.status === 0).length;
      
      setStats({
        totalCampaigns: myCampaigns.length,
        totalRaised,
        totalDonated: 0, // This would need a separate contract call to track donations
        activeCampaigns
      });
      
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  }, [account, getAllCampaigns]);

  useEffect(() => {
    fetchUserData();
  }, [fetchUserData]);

  const handleWithdraw = async (campaignId) => {
    try {
      setActionLoading(prev => ({ ...prev, [`withdraw-${campaignId}`]: true }));
      await withdrawFunds(campaignId);
      await fetchUserData(); // Refresh data
      alert('Funds withdrawn successfully!');
    } catch (error) {
      console.error('Withdrawal failed:', error);
      alert('Withdrawal failed. Please try again.');
    } finally {
      setActionLoading(prev => ({ ...prev, [`withdraw-${campaignId}`]: false }));
    }
  };

  const handleDeleteCampaign = async (campaignId) => {
    if (!window.confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) {
      return;
    }
    
    try {
      setActionLoading(prev => ({ ...prev, [`delete-${campaignId}`]: true }));
      await deleteCampaign(campaignId);
      await fetchUserData(); // Refresh data
      alert('Campaign deleted successfully!');
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Delete failed. Please try again.');
    } finally {
      setActionLoading(prev => ({ ...prev, [`delete-${campaignId}`]: false }));
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(account);
    alert('Address copied to clipboard!');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 0: return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
      case 1: return 'text-blue-600 bg-blue-100 dark:bg-blue-900 dark:text-blue-300';
      case 2: return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
      case 3: return 'text-gray-600 bg-gray-100 dark:bg-gray-900 dark:text-gray-300';
      case 4: return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 0: return 'Active';
      case 1: return 'Successful';
      case 2: return 'Failed';
      case 3: return 'Cancelled';
      case 4: return 'Suspended';
      default: return 'Unknown';
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: TrendingUp },
    { id: 'campaigns', name: 'My Campaigns', icon: Target },
    { id: 'donations', name: 'My Donations', icon: Heart },
    { id: 'settings', name: 'Settings', icon: Settings }
  ];

  if (!account) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Wallet className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Connect Your Wallet
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Please connect your wallet to access your dashboard.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            My Dashboard
          </h1>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <User className="w-4 h-4" />
            <span className="font-mono">{account.slice(0, 6)}...{account.slice(-4)}</span>
            <button onClick={copyAddress} className="hover:text-accentColor transition">
              <Copy className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700 mb-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm transition ${
                    isActive
                      ? 'border-accentColor text-accentColor'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Campaigns</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalCampaigns}</p>
                    </div>
                    <Target className="w-8 h-8 text-blue-600" />
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Campaigns</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.activeCampaigns}</p>
                    </div>
                    <Activity className="w-8 h-8 text-green-600" />
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Raised</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalRaised.toFixed(4)} ETH</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-purple-600" />
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Donated</p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.totalDonated.toFixed(4)} ETH</p>
                    </div>
                    <Heart className="w-8 h-8 text-red-600" />
                  </div>
                </div>
              </div>

              {/* Recent Campaigns */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent Campaigns</h3>
                  <Link
                    to="/create"
                    className="flex items-center gap-2 px-4 py-2 bg-accentColor text-white rounded-lg hover:bg-darkAccentColor transition"
                  >
                    <Plus className="w-4 h-4" />
                    Create Campaign
                  </Link>
                </div>
                
                {loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentColor mx-auto"></div>
                  </div>
                ) : userCampaigns.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {userCampaigns.slice(0, 3).map((campaign) => (
                      <div key={campaign.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="aspect-video relative mb-3 rounded-lg overflow-hidden">
                          <img
                            src={campaign.image}
                            alt={campaign.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/300x200?text=Campaign+Image';
                            }}
                          />
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 line-clamp-1">
                          {campaign.title}
                        </h4>
                        <div className="flex items-center justify-between text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                            {getStatusText(campaign.status)}
                          </span>
                          <span className="text-gray-600 dark:text-gray-400">
                            {campaign.amountRaised.toFixed(3)} / {campaign.goal.toFixed(2)} ETH
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Target className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">You haven't created any campaigns yet.</p>
                    <Link
                      to="/create"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-accentColor text-white rounded-lg hover:bg-darkAccentColor transition"
                    >
                      <Plus className="w-4 h-4" />
                      Create Your First Campaign
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* My Campaigns Tab */}
          {activeTab === 'campaigns' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">My Campaigns</h3>
                <Link
                  to="/create"
                  className="flex items-center gap-2 px-4 py-2 bg-accentColor text-white rounded-lg hover:bg-darkAccentColor transition"
                >
                  <Plus className="w-4 h-4" />
                  Create New
                </Link>
              </div>

              {loading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentColor mx-auto"></div>
                </div>
              ) : userCampaigns.length > 0 ? (
                <div className="space-y-4">
                  {userCampaigns.map((campaign) => (
                    <div key={campaign.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                      <div className="flex items-start gap-4">
                        <img
                          src={campaign.image}
                          alt={campaign.title}
                          className="w-20 h-20 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/80x80?text=Campaign';
                          }}
                        />
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
                                {campaign.title}
                              </h4>
                              <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                                {campaign.story}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(campaign.status)}`}>
                              {getStatusText(campaign.status)}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Raised</p>
                              <p className="font-semibold text-gray-900 dark:text-gray-100">
                                {campaign.amountRaised.toFixed(4)} ETH
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Goal</p>
                              <p className="font-semibold text-gray-900 dark:text-gray-100">
                                {campaign.goal.toFixed(2)} ETH
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Supporters</p>
                              <p className="font-semibold text-gray-900 dark:text-gray-100">
                                {campaign.donorCount}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs text-gray-500 dark:text-gray-400">Deadline</p>
                              <p className="font-semibold text-gray-900 dark:text-gray-100">
                                {new Date(campaign.deadline * 1000).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          
                          {/* Progress Bar */}
                          <div className="mt-3">
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${Math.min((campaign.amountRaised / campaign.goal) * 100, 100)}%` }}
                              />
                            </div>
                          </div>
                          
                          {/* Action Buttons */}
                          <div className="flex items-center gap-3 mt-4">
                            <Link
                              to={`/campaigns/${campaign.id}`}
                              className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                              <Eye className="w-4 h-4" />
                              View
                            </Link>
                            
                            {campaign.status === 0 && campaign.amountRaised > 0 && (
                              <button
                                onClick={() => handleWithdraw(campaign.id)}
                                disabled={actionLoading[`withdraw-${campaign.id}`]}
                                className="flex items-center gap-2 px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                              >
                                <Download className="w-4 h-4" />
                                {actionLoading[`withdraw-${campaign.id}`] ? 'Withdrawing...' : 'Withdraw'}
                              </button>
                            )}
                            
                            <button
                              onClick={() => handleDeleteCampaign(campaign.id)}
                              disabled={actionLoading[`delete-${campaign.id}`]}
                              className="flex items-center gap-2 px-3 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                              {actionLoading[`delete-${campaign.id}`] ? 'Deleting...' : 'Delete'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    No Campaigns Yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Start your fundraising journey by creating your first campaign.
                  </p>
                  <Link
                    to="/create"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-accentColor text-white rounded-lg hover:bg-darkAccentColor transition"
                  >
                    <Plus className="w-5 h-5" />
                    Create Your First Campaign
                  </Link>
                </div>
              )}
            </motion.div>
          )}

          {/* My Donations Tab */}
          {activeTab === 'donations' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">My Donations</h3>
              
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                <div className="text-center py-12">
                  <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Donation History Coming Soon
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    We're working on bringing you detailed donation history and analytics.
                  </p>
                  <Link
                    to="/campaigns"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-accentColor text-white rounded-lg hover:bg-darkAccentColor transition"
                  >
                    <ExternalLink className="w-5 h-5" />
                    Browse Campaigns
                  </Link>
                </div>
              </div>
            </motion.div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Account Settings</h3>
              
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Wallet Information</h4>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">Connected Wallet</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-mono">{account}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={copyAddress}
                        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <button
                      onClick={disconnectWallet}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                    >
                      Disconnect Wallet
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Preferences</h4>
                
                <div className="text-center py-8">
                  <Settings className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600 dark:text-gray-400">
                    Additional settings and preferences will be available in future updates.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
