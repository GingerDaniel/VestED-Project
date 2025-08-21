import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, Wallet } from "lucide-react";
import { useContract } from "../hooks/useContract";
import { useContractContext } from "../context/ContractContext";

const DonationModal = ({ isOpen, onClose, campaign }) => {
  const { donateWithName } = useContract();
  const { account, connectWallet } = useContractContext();
  
  const [donorName, setDonorName] = useState("");
  const [donationAmount, setDonationAmount] = useState("");
  const [collectEmail, setCollectEmail] = useState(false);
  const [donorEmail, setDonorEmail] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Suggested amounts based on campaign goal and progress
  const getSuggestedAmounts = () => {
    if (!campaign) return [0.01, 0.05, 0.1, 0.5, 1.0];
    
    const baseAmounts = [0.01, 0.05, 0.1, 0.5, 1.0];
    const goalBasedAmounts = [
      campaign.goal * 0.001, // 0.1% of goal
      campaign.goal * 0.005, // 0.5% of goal
      campaign.goal * 0.01,  // 1% of goal
      campaign.goal * 0.05,  // 5% of goal
    ].map(amount => Math.round(amount * 1000) / 1000); // Round to 3 decimal places
    
    // Combine and sort unique amounts
    const allAmounts = [...new Set([...baseAmounts, ...goalBasedAmounts])]
      .filter(amount => amount > 0 && amount <= 10) // Max 10 ETH suggested
      .sort((a, b) => a - b);
    
    return allAmounts.slice(0, 5); // Return top 5 amounts
  };
  
  const presetAmounts = getSuggestedAmounts();

  const handlePresetAmount = (amount) => {
    setDonationAmount(amount.toString());
  };

  const handleDonate = async () => {
    if (!account) {
      const connected = await connectWallet();
      if (!connected) return;
    }

    if (!donorName.trim()) {
      setError("Please enter your name");
      return;
    }

    if (!donationAmount || parseFloat(donationAmount) <= 0) {
      setError("Please enter a valid donation amount");
      return;
    }

    try {
      setError(null);
      setIsProcessing(true);

      console.log(`💰 Donating ${donationAmount} ETH to campaign ${campaign.id}`);
      
      await donateWithName(campaign.id, donorName.trim(), parseFloat(donationAmount));
      
      setSuccess(true);
      
      // Reset form after successful donation
      setTimeout(() => {
        setDonorName("");
        setDonationAmount("");
        setCollectEmail(false);
        setDonorEmail("");
        setSuccess(false);
        onClose();
      }, 3000);
      
    } catch (err) {
      console.error("Donation failed:", err);
      setError(err.message || "Donation failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    if (!isProcessing) {
      setError(null);
      setSuccess(false);
      onClose();
    }
  };

  if (!campaign) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="relative p-6 border-b border-gray-200 dark:border-gray-700">
              <button
                onClick={handleClose}
                disabled={isProcessing}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
              >
                <X size={20} />
              </button>
              
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-full">
                  <Heart className="text-green-600 dark:text-green-400" size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Support This Campaign
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Help fund this important cause
                  </p>
                </div>
              </div>
            </div>

            {/* Campaign Info */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex gap-4">
                <img
                  src={campaign.image || "/placeholder.png"}
                  alt={campaign.title}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2">
                    {campaign.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    by {campaign.party || "Unknown"}
                  </p>
                  <div className="flex items-center gap-2 mt-2 text-sm text-gray-600 dark:text-gray-300">
                    <span>Goal: Ξ {campaign.goal}</span>
                    <span>•</span>
                    <span>Raised: Ξ {campaign.raised || campaign.amountRaised || 0}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Success Message */}
            {success && (
              <div className="p-6 bg-green-50 dark:bg-green-900/20 border-b border-green-200 dark:border-green-800">
                <div className="flex items-center gap-3 text-green-800 dark:text-green-200">
                  <Heart className="text-green-600 dark:text-green-400" size={20} />
                  <div>
                    <p className="font-semibold">Thank you for your donation!</p>
                    <p className="text-sm">Your contribution has been recorded on the blockchain.</p>
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800">
                <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
              </div>
            )}

            {/* Donation Form */}
            {!success && (
              <div className="p-6 space-y-6">
                {/* Preset Amounts */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Quick Amounts (ETH)
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {presetAmounts.map((amount) => (
                      <button
                        key={amount}
                        onClick={() => handlePresetAmount(amount)}
                        disabled={isProcessing}
                        className={`p-2 text-sm rounded-lg border transition-colors disabled:opacity-50 ${
                          donationAmount === amount.toString()
                            ? "bg-green-600 text-white border-green-600"
                            : "bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-green-600"
                        }`}
                      >
                        {amount}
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
                      step="0.001"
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
                  />
                </div>

                {/* Email Collection */}
                <div>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={collectEmail}
                      onChange={(e) => setCollectEmail(e.target.checked)}
                      disabled={isProcessing}
                      className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600 disabled:opacity-50"
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Receive campaign updates via email (optional)
                    </span>
                  </label>
                  
                  {collectEmail && (
                    <input
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      disabled={isProcessing}
                      className="w-full mt-2 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      placeholder="your.email@example.com"
                    />
                  )}
                </div>

                {/* Wallet Connection */}
                {!account && (
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center gap-3 text-blue-800 dark:text-blue-200">
                      <Wallet size={20} />
                      <div>
                        <p className="font-semibold">Wallet Required</p>
                        <p className="text-sm">Connect your wallet to make a donation</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleClose}
                    disabled={isProcessing}
                    className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDonate}
                    disabled={isProcessing || !donorName.trim() || !donationAmount}
                    className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isProcessing ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Processing...
                      </>
                    ) : (
                      <>
                        <Heart size={16} />
                        Donate {donationAmount ? `Ξ ${donationAmount}` : ""}
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DonationModal;
