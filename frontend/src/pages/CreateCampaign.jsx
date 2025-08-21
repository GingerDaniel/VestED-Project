import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Upload, Eye, Send, User, Target, Calendar, Image as ImageIcon } from "lucide-react";
import { useContract } from "../hooks/useContract";
import { useContractContext } from "../context/ContractContext";
import CampaignCard from "../components/CampaignCard";

export default function CreateCampaign() {
  const { createCampaign } = useContract();
  const { account, connectWallet } = useContractContext();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    title: "",
    partyName: "",
    state: "",
    localGovernment: "",
    story: "",
    image: "",
    goal: "",
    deadline: "",
    category: "",
    tags: [],
    refundIfGoalNotMet: true,
    refundIfCancelled: true
  });

  const steps = [
    { id: 1, title: "Basic Info", description: "Campaign details" },
    { id: 2, title: "Story & Media", description: "Tell your story" },
    { id: 3, title: "Goals & Timeline", description: "Set targets" },
    { id: 4, title: "Preview", description: "Review campaign" },
    { id: 5, title: "Confirm", description: "Submit to blockchain" }
  ];

  const categories = [
    "Education", "Technology", "Health", "Environment", 
    "Arts", "Sports", "Community", "Research", "Other"
  ];

  const states = [
    "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", 
    "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", 
    "Ekiti", "Enugu", "FCT", "Gombe", "Imo", "Jigawa", "Kaduna", 
    "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos", "Nasarawa", 
    "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", 
    "Sokoto", "Taraba", "Yobe", "Zamfara"
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleTagsChange = (e) => {
    const tags = e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag);
    setFormData(prev => ({ ...prev, tags }));
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.title && formData.partyName && formData.state;
      case 2:
        return formData.story && formData.image;
      case 3:
        return formData.goal && formData.deadline && formData.category;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 5) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!account) {
      const connected = await connectWallet();
      if (!connected) return;
    }

    try {
      setError(null);
      setIsSubmitting(true);
      
      // Convert deadline to timestamp
      const deadlineTimestamp = Math.floor(new Date(formData.deadline).getTime() / 1000);
      
      const campaignData = {
        title: formData.title,
        story: formData.story,
        image: formData.image,
        goal: parseFloat(formData.goal),
        deadline: deadlineTimestamp,
        refundIfGoalNotMet: formData.refundIfGoalNotMet,
        refundIfCancelled: formData.refundIfCancelled
      };
      
      await createCampaign(campaignData);
      setSuccess(true);
      
    } catch (err) {
      console.error("Campaign creation failed:", err);
      setError(err.message || "Failed to create campaign. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="text-blue-600 dark:text-blue-400" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Basic Information</h2>
              <p className="text-gray-600 dark:text-gray-300">Tell us about your campaign</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Campaign Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Enter a compelling campaign title"
                maxLength={100}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formData.title.length}/100 characters</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Party/Organization Name *</label>
              <input
                type="text"
                name="partyName"
                value={formData.partyName}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Your school or organization name"
              />
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">State *</label>
                <select
                  name="state"
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value="">Select State</option>
                  {states.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Local Government</label>
                <input
                  type="text"
                  name="localGovernment"
                  value={formData.localGovernment}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Local Government Area"
                />
              </div>
            </div>
          </div>
        );
        
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <ImageIcon className="text-green-600 dark:text-green-400" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Story & Media</h2>
              <p className="text-gray-600 dark:text-gray-300">Share your story and add visuals</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Campaign Story *</label>
              <textarea
                name="story"
                value={formData.story}
                onChange={handleInputChange}
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="Tell your story... Why is this campaign important? How will the funds be used? What impact will it have?"
                maxLength={2000}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{formData.story.length}/2000 characters</p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Campaign Image *</label>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center">
                <Upload className="text-gray-400 mx-auto mb-4" size={48} />
                <p className="text-gray-600 dark:text-gray-300 mb-2">Upload an image or enter image URL</p>
                <input
                  type="url"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="https://example.com/image.jpg or IPFS hash"
                />
                {formData.image && (
                  <div className="mt-4">
                    <img src={formData.image} alt="Preview" className="max-w-xs h-32 object-cover rounded-lg mx-auto" onError={(e) => e.target.style.display = 'none'} />
                  </div>
                )}
              </div>
            </div>
          </div>
        );
        
      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="text-purple-600 dark:text-purple-400" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Goals & Timeline</h2>
              <p className="text-gray-600 dark:text-gray-300">Set your funding goals and deadline</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Funding Goal (ETH) *</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.001"
                    min="0.001"
                    name="goal"
                    value={formData.goal}
                    onChange={handleInputChange}
                    className="w-full pl-8 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="1.0"
                  />
                  <span className="absolute left-3 top-3 text-gray-500 dark:text-gray-400">Ξ</span>
                </div>
                {formData.goal && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    ≈ ${(parseFloat(formData.goal) * 2500).toLocaleString()} USD (estimated)
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Campaign Deadline *</label>
                <div className="relative">
                  <input
                    type="date"
                    name="deadline"
                    value={formData.deadline}
                    onChange={handleInputChange}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                  <Calendar className="absolute left-3 top-3 text-gray-500 dark:text-gray-400" size={16} />
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select Category</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tags (comma separated)</label>
              <input
                type="text"
                value={formData.tags.join(', ')}
                onChange={handleTagsChange}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                placeholder="e.g. education, technology, innovation"
              />
            </div>
            
            <div className="space-y-4 bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Refund Settings</h3>
              
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="refundIfGoalNotMet"
                  checked={formData.refundIfGoalNotMet}
                  onChange={handleInputChange}
                  className="mt-1 w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Refund if goal not met</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Donors will be refunded if the campaign doesn't reach its goal by the deadline</p>
                </div>
              </label>
              
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="refundIfCancelled"
                  checked={formData.refundIfCancelled}
                  onChange={handleInputChange}
                  className="mt-1 w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                />
                <div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">Refund if cancelled</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Donors will be refunded if you cancel the campaign</p>
                </div>
              </label>
            </div>
          </div>
        );
        
      case 4:
        const previewCampaign = {
          id: "preview",
          title: formData.title || "Campaign Title",
          story: formData.story || "Campaign story will appear here...",
          image: formData.image || "/placeholder.png",
          goal: parseFloat(formData.goal) || 0,
          raised: 0,
          deadline: new Date(formData.deadline).getTime() / 1000 || Date.now() / 1000,
          donorCount: 0,
          party: formData.partyName || "Organization Name",
          status: 0
        };
        
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Eye className="text-orange-600 dark:text-orange-400" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Preview Campaign</h2>
              <p className="text-gray-600 dark:text-gray-300">Review how your campaign will appear to donors</p>
            </div>
            
            <div className="max-w-sm mx-auto">
              <CampaignCard campaign={previewCampaign} />
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Campaign Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Title:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{formData.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Organization:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{formData.partyName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Location:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{formData.state} {formData.localGovernment && `, ${formData.localGovernment}`}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Goal:</span>
                  <span className="font-medium text-gray-900 dark:text-white">Ξ {formData.goal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Deadline:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{new Date(formData.deadline).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-300">Category:</span>
                  <span className="font-medium text-gray-900 dark:text-white">{formData.category}</span>
                </div>
                {formData.tags.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-300">Tags:</span>
                    <span className="font-medium text-gray-900 dark:text-white">{formData.tags.join(', ')}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
        
      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="text-green-600 dark:text-green-400" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Confirm & Submit</h2>
              <p className="text-gray-600 dark:text-gray-300">Submit your campaign to the blockchain</p>
            </div>
            
            {success ? (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto">
                  <Check className="text-green-600 dark:text-green-400" size={40} />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Campaign Created Successfully!</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-6">Your campaign has been submitted to the blockchain and is now live. You can share it with potential donors and track its progress.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button 
                    onClick={() => window.location.href = '/campaigns'}
                    className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold"
                  >
                    View All Campaigns
                  </button>
                  <button 
                    onClick={() => window.location.href = '/dashboard'}
                    className="px-6 py-3 border border-green-600 text-green-600 rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors font-semibold"
                  >
                    Go to Dashboard
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
                  <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Ready to Submit</h3>
                  <p className="text-blue-800 dark:text-blue-200 text-sm mb-4">
                    Your campaign is ready to be submitted to the blockchain. This action will:
                  </p>
                  <ul className="text-blue-800 dark:text-blue-200 text-sm space-y-1 list-disc list-inside">
                    <li>Create your campaign on the blockchain</li>
                    <li>Make it visible to potential donors</li>
                    <li>Require a small gas fee for the transaction</li>
                    <li>Be irreversible once confirmed</li>
                  </ul>
                </div>
                
                {!account && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-6">
                    <p className="text-yellow-800 dark:text-yellow-200 text-sm">
                      You need to connect your wallet to submit the campaign to the blockchain.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        );
        
      default:
        return null;
    }
  };

  if (!account && currentStep === 5) {
    // Auto-redirect back to step 4 if wallet disconnected
    setCurrentStep(4);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Progress Breadcrumbs */}
        <div className="flex items-center justify-center mb-12 overflow-x-auto">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center min-w-0">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                    currentStep >= step.id 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {currentStep > step.id ? <Check size={16} /> : step.id}
                </div>
                <div className="text-center mt-2 min-w-0">
                  <p className={`text-sm font-medium ${
                    currentStep >= step.id ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                  }`}>{step.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div 
                  className={`w-16 h-0.5 mx-4 ${
                    currentStep > step.id ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Main Content */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8"
        >
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          )}

          {renderStepContent()}

          {/* Navigation Buttons */}
          {!success && (
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ArrowLeft size={16} />
                Previous
              </button>
              
              {currentStep < 4 ? (
                <button
                  onClick={nextStep}
                  disabled={!validateStep(currentStep)}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <ArrowRight size={16} />
                </button>
              ) : currentStep === 4 ? (
                <button
                  onClick={nextStep}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold"
                >
                  Continue to Submit
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || !account}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit to Blockchain
                      <Send size={16} />
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
