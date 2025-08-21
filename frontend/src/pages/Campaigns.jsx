// src/pages/Campaigns.jsx
import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Plus, Users, Target, TrendingUp } from "lucide-react";
import { useContract } from "../hooks/useContract";
import { useContractContext } from "../context/ContractContext";
import CampaignCard from "../components/CampaignCard";
import ConnectWalletModal from "../components/ConnectWalletModal";

const Campaigns = () => {
  const { getAllCampaigns, loading: contractLoading } = useContract();
  const { account } = useContractContext();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConnectWalletModal, setShowConnectWalletModal] = useState(false);
  const [showRegistrationModal, setShowRegistrationModal] = useState(false);

  // Fetch campaigns function
  const fetchCampaigns = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      console.log("📡 Fetching campaigns...");
      
      const campaigns = await getAllCampaigns(1, 50); // cursor=1, size=50
      console.log("Formatted campaigns data:", campaigns);

      // Map to CampaignCard format
      const formatted = campaigns.map((c) => ({
        id: c.id,
        title: c.title || "Untitled Campaign",
        story: c.story || "No description provided.",
        image: c.image || "/placeholder.png",
        goal: c.goal,
        raised: c.amountRaised,
        deadline: c.deadline,
        owner: c.creator,
        status: c.status,
        donorCount: c.donorCount,
        party: c.partyName || "Unknown",
      }));

      setCampaigns(formatted);
    } catch (err) {
      console.error("❌ Error fetching campaigns:", err);
      setError("Failed to load campaigns. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [getAllCampaigns]);

  // Handle Create Campaign button click
  const handleCreateCampaignClick = () => {
    if (!account) {
      setShowConnectWalletModal(true);
      return;
    }
    
    // For now, we'll assume users are "registered" if they have a connected wallet
    // In a real application, you might check against a user registry or database
    // For this demo, we'll just redirect to the create page
    // You can implement additional registration checks here
    window.location.href = '/create';
  };

  // Calculate campaign stats
  const totalCampaigns = campaigns.length;
  const activeCampaigns = campaigns.filter(c => c.status === 0).length;
  const totalRaised = campaigns.reduce((sum, c) => sum + c.raised, 0);
  const totalSupporters = campaigns.reduce((sum, c) => sum + c.donorCount, 0);

  // Fetch campaigns on mount and when contract becomes available
  useEffect(() => {
    if (!contractLoading) {
      fetchCampaigns();
    }
  }, [contractLoading, fetchCampaigns]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        <p className="ml-4 text-lg">Loading campaigns...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-500 text-lg mb-4">{error}</p>
        <button 
          onClick={fetchCampaigns} 
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (campaigns.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-lg text-gray-600 mb-4">No campaigns found.</p>
        <p className="text-gray-500">Be the first to create a campaign!</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header Section */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Active Campaigns
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-4 lg:mb-0">
                Discover and support meaningful causes in your community
              </p>
            </div>
            
            {/* Create Campaign Button */}
            <div className="flex-shrink-0">
              <button
                onClick={handleCreateCampaignClick}
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-200 shadow-lg"
              >
                <Plus className="w-5 h-5 mr-2" />
                Create Campaign
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <Target className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalCampaigns}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Campaigns</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{activeCampaigns}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-purple-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalSupporters}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Supporters</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center">
              <div className="w-8 h-8 flex items-center justify-center text-orange-600 mr-3 font-bold text-lg">Ξ</div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalRaised.toFixed(2)}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">ETH Raised</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Campaigns Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      </div>
      
      {/* Connect Wallet Modal */}
      <ConnectWalletModal
        isOpen={showConnectWalletModal}
        onClose={() => setShowConnectWalletModal(false)}
        action="create a campaign"
      />
    </div>
  );
};

export default Campaigns;
