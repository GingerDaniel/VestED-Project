import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  Target, 
  TrendingUp, 
  Users, 
  Clock, 
  Wallet,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Share2,
  Gift,
  CreditCard,
  Zap
} from 'lucide-react';
import { useContract } from '../hooks/useContract';
import { useContractContext } from '../context/ContractContext';

const Donate = () => {
  const { id } = useParams(); // Campaign ID from URL
  const navigate = useNavigate();
  const { getCampaign, getAllCampaigns, donateWithName } = useContract();
  const { account, connectWallet } = useContractContext();
  
  const [campaign, setCampaign] = useState(null);
  const [allCampaigns, setAllCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Donation form states
  const [donorName, setDonorName] = useState('');
  const [donationAmount, setDonationAmount] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [collectEmail, setCollectEmail] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [donationSuccess, setDonationSuccess] = useState(false);
  const [donationError, setDonationError] = useState(null);
  
  // UI states
  const [showAllCampaigns, setShowAllCampaigns] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(id ? parseInt(id) : null);

  // Suggested amounts based on campaign goal
  const getSuggestedAmounts = (goal) => {
    const baseAmounts = [0.01, 0.05, 0.1, 0.5, 1.0];
    const goalBasedAmounts = [
      goal * 0.001, // 0.1% of goal
      goal * 0.005, // 0.5% of goal
      goal * 0.01,  // 1% of goal
      goal * 0.05,  // 5% of goal
      goal * 0.1    // 10% of goal
    ].map(amount => Math.round(amount * 1000) / 1000); // Round to 3 decimal places
    
    // Combine and sort unique amounts
    const allAmounts = [...new Set([...baseAmounts, ...goalBasedAmounts])]
      .filter(amount => amount > 0)
      .sort((a, b) => a - b);
    
    return allAmounts.slice(0, 6); // Return top 6 amounts
  };

  // Fetch campaigns data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch all campaigns for campaign selection
        const campaigns = await getAllCampaigns();
        const activeCampaigns = campaigns.filter(c => c.status === 0);
        setAllCampaigns(activeCampaigns);
        
        // If specific campaign ID provided, fetch that campaign
        if (selectedCampaignId !== null) {
          const campaignData = await getCampaign(selectedCampaignId);
          setCampaign(campaignData);
        } else if (activeCampaigns.length > 0) {
          // If no specific campaign, default to first active campaign
          setCampaign(activeCampaigns[0]);
          setSelectedCampaignId(activeCampaigns[0].id);
        }
      } catch (err) {
        console.error('Error fetching campaigns:', err);
        setError('Failed to load campaigns. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedCampaignId, getCampaign, getAllCampaigns]);

  // Handle campaign selection
  const handleCampaignSelect = async (campaignId) => {
    try {
      setLoading(true);
      const campaignData = await getCampaign(campaignId);
      setCampaign(campaignData);
      setSelectedCampaignId(campaignId);
      setShowAllCampaigns(false);
      
      // Update URL without page reload
      navigate(`/donate/${campaignId}`, { replace: true });
    } catch (err) {
      console.error('Error selecting campaign:', err);
      setError('Failed to load selected campaign.');
    } finally {
      setLoading(false);
    }
  };

  // Handle preset amount selection
  const handlePresetAmount = (amount) => {
    setDonationAmount(amount.toString());
  };

  // Handle donation submission
  const handleDonate = async (e) => {
    e.preventDefault();
    
    if (!account) {
      const connected = await connectWallet();
      if (!connected) {
        setDonationError('Please connect your wallet to make a donation');
        return;
      }
    }

    if (!donorName.trim()) {
      setDonationError('Please enter your name');
      return;
    }

    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      setDonationError('Please enter a valid donation amount');
      return;
    }

    if (!campaign) {
      setDonationError('Please select a campaign');
      return;
    }

    try {
      setIsProcessing(true);
      setDonationError(null);

      console.log(`💰 Donating ${donationAmount} ETH to campaign ${campaign.id}`);
      
      await donateWithName(campaign.id, donorName.trim(), parseFloat(donationAmount));
      
      setDonationSuccess(true);
      
      // Refresh campaign data
      const updatedCampaign = await getCampaign(campaign.id);
      setCampaign(updatedCampaign);
      
      // Reset form after successful donation
      setTimeout(() => {
        setDonorName('');
        setDonationAmount('');
        setCollectEmail(false);
        setDonorEmail('');
        setDonationSuccess(false);
      }, 5000);
      
    } catch (err) {
      console.error('Donation failed:', err);
      setDonationError(err.message || 'Donation failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Share functionality
  const handleShare = () => {
    if (campaign && navigator.share) {
      navigator.share({
        title: `Support ${campaign.title}`,
        text: `Help support this important cause: ${campaign.title}`,
        url: window.location.href
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-lg text-gray-700 dark:text-gray-300">Loading donation options...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Something went wrong
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Try Again
            </button>
            <Link 
              to="/campaigns" 
              className="block w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Back to Campaigns
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const suggestedAmounts = campaign ? getSuggestedAmounts(campaign.goal) : [];
  const progressPercentage = campaign ? Math.min((campaign.amountRaised / campaign.goal) * 100, 100) : 0;
  const isExpired = campaign ? Date.now() / 1000 > campaign.deadline : false;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-6xl mx-auto px-4 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <Link 
            to="/campaigns"
            className="inline-flex items-center text-green-600 hover:text-green-700 mb-4 transition"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Campaigns
          </Link>
          
          <div className="text-center">
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4"
            >
              Make a Donation 💚
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-gray-600 dark:text-gray-400"
            >
              Support campaigns that matter to you
            </motion.p>
          </div>
        </div>

        {donationSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 bg-green-100 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-2xl p-6"
          >
            <div className="flex items-center justify-center gap-3 text-green-800 dark:text-green-200">
              <CheckCircle className="w-8 h-8" />
              <div className="text-center">
                <h3 className="text-xl font-bold">Thank You for Your Donation! 🎉</h3>
                <p className="text-green-700 dark:text-green-300">
                  Your contribution of {donationAmount} ETH has been recorded on the blockchain.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Campaign Selection & Info */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Campaign Selection */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  Select Campaign
                </h2>
                <button
                  onClick={() => setShowAllCampaigns(!showAllCampaigns)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {showAllCampaigns ? 'Hide All' : `View All (${allCampaigns.length})`}
                </button>
              </div>

              <AnimatePresence>
                {showAllCampaigns && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-6 max-h-60 overflow-y-auto"
                  >
                    <div className="grid gap-3">
                      {allCampaigns.map((camp) => (
                        <button
                          key={camp.id}
                          onClick={() => handleCampaignSelect(camp.id)}
                          className={`p-4 rounded-xl border-2 text-left transition ${
                            selectedCampaignId === camp.id
                              ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                              : 'border-gray-200 dark:border-gray-600 hover:border-green-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <img
                              src={camp.image}
                              alt={camp.title}
                              className="w-12 h-12 object-cover rounded-lg"
                              onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/48x48?text=📊';
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate">
                                {camp.title}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {((camp.amountRaised / camp.goal) * 100).toFixed(1)}% funded • 
                                {camp.donorCount} supporters
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Selected Campaign Details */}
              {campaign && (
                <div className="border border-gray-200 dark:border-gray-600 rounded-xl p-4">
                  <div className="flex gap-4">
                    <img
                      src={campaign.image}
                      alt={campaign.title}
                      className="w-20 h-20 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/80x80?text=📊';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                        {campaign.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                        {campaign.story}
                      </p>
                      
                      {/* Progress Bar */}
                      <div className="mb-2">
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-1">
                          <span>{campaign.amountRaised.toFixed(4)} ETH raised</span>
                          <span>{campaign.goal.toFixed(2)} ETH goal</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-500"
                            style={{ width: `${progressPercentage}%` }}
                          />
                        </div>
                      </div>
                      
                      {/* Stats */}
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {campaign.donorCount} supporters
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {Math.max(0, Math.ceil((campaign.deadline * 1000 - Date.now()) / (1000 * 60 * 60 * 24)))} days left
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Why Donate Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                Why Your Donation Matters
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Heart className="w-6 h-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Direct Impact</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Every donation goes directly to the campaign creator via blockchain
                  </p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Zap className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Transparent</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    All transactions are recorded on the blockchain for full transparency
                  </p>
                </div>
                <div className="text-center p-4">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Gift className="w-6 h-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Community</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Join a community of supporters making a real difference
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Donation Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 h-fit sticky top-8"
          >
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Make Your Donation
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Every contribution makes a difference
              </p>
            </div>

            {donationError && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-800 dark:text-red-200 text-sm">{donationError}</p>
              </div>
            )}

            {campaign && !isExpired && campaign.status === 0 ? (
              <form onSubmit={handleDonate} className="space-y-6">
                {/* Suggested Amounts */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Quick Amounts (ETH)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {suggestedAmounts.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => handlePresetAmount(amount)}
                        disabled={isProcessing}
                        className={`p-2 text-sm rounded-lg border transition-colors disabled:opacity-50 ${
                          donationAmount === amount.toString()
                            ? "bg-green-600 text-white border-green-600"
                            : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-green-600"
                        }`}
                      >
                        {amount < 0.001 ? amount.toFixed(6) : amount.toFixed(3)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Custom Amount (ETH)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.000001"
                      min="0"
                      value={donationAmount}
                      onChange={(e) => setDonationAmount(e.target.value)}
                      disabled={isProcessing}
                      className="w-full pl-8 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="0.01"
                    />
                    <span className="absolute left-3 top-3 text-gray-500 dark:text-gray-400">Ξ</span>
                  </div>
                </div>

                {/* Donor Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    disabled={isProcessing}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter your name"
                    required
                  />
                </div>

                {/* Email Collection */}
                <div>
                  <label className="flex items-center gap-3 mb-2">
                    <input
                      type="checkbox"
                      checked={collectEmail}
                      onChange={(e) => setCollectEmail(e.target.checked)}
                      disabled={isProcessing}
                      className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 disabled:opacity-50"
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Receive updates about this campaign
                    </span>
                  </label>
                  
                  {collectEmail && (
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      disabled={isProcessing}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="your.email@example.com"
                    />
                  )}
                </div>

                {/* Wallet Connection */}
                {!account && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-3 text-blue-800 dark:text-blue-200">
                      <Wallet className="w-5 h-5" />
                      <div>
                        <p className="font-semibold">Wallet Required</p>
                        <p className="text-sm">Connect your wallet to make a donation</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isProcessing || !donorName.trim() || !donationAmount || !campaign}
                  className="w-full px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Heart className="w-5 h-5" />
                      Donate {donationAmount ? `Ξ ${donationAmount}` : ''}
                    </>
                  )}
                </button>

                {/* Share Button */}
                <button
                  type="button"
                  onClick={handleShare}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Share This Campaign
                </button>
              </form>
            ) : (
              <div className="text-center py-8">
                {!campaign ? (
                  <div>
                    <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      Please select a campaign to donate
                    </p>
                  </div>
                ) : campaign.status !== 0 ? (
                  <div>
                    <AlertCircle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      This campaign is no longer accepting donations
                    </p>
                  </div>
                ) : isExpired ? (
                  <div>
                    <Clock className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                      This campaign has expired
                    </p>
                  </div>
                ) : (
                  <div>
                    <Wallet className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      Connect your wallet to make a donation
                    </p>
                    <button
                      onClick={connectWallet}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Connect Wallet
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Donate;
