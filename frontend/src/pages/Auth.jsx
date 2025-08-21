import React, { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Wallet, CheckCircle, AlertCircle } from "lucide-react";
import { useContractContext } from "../context/ContractContext";
import { useContract } from "../hooks/useContract";

const Auth = () => {
  const { account, connectWallet, loading: walletLoading } = useContractContext();
  const { contract } = useContract();
  
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    role: "Student" // Student or School
  });
  const [step, setStep] = useState(1); // 1: Connect, 2: Register, 3: Preview, 4: Success
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);

  // Check if user is already registered
  React.useEffect(() => {
    const checkRegistration = async () => {
      if (!contract || !account) return;
      
      try {
        // Check if user has a party registered (0 = None, 1 = Student, 2 = School)
        const partyType = await contract.partyOf(account);
        const displayName = await contract.partyDisplayName(account);
        
        if (Number(partyType) > 0 && displayName) {
          setIsRegistered(true);
          setFormData(prev => ({
            ...prev,
            displayName,
            role: Number(partyType) === 1 ? "Student" : "School"
          }));
        } else {
          // User has wallet connected but is not registered
          // Move them to step 2 (registration form)
          setStep(2);
          setIsRegistered(false);
        }
      } catch (err) {
        console.error("Error checking registration:", err);
        // If there's an error, assume user is not registered and show registration form
        if (account) {
          setStep(2);
        }
      }
    };
    
    checkRegistration();
  }, [contract, account]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleConnectWallet = async () => {
    setError(null);
    const success = await connectWallet();
    if (success) {
      setStep(2);
    }
  };

  const handleRegister = async () => {
    if (!formData.displayName.trim()) {
      setError("Please enter your display name");
      return;
    }

    try {
      setError(null);
      setIsSubmitting(true);
      
      // Convert role to party enum (1 = Student, 2 = School)
      const partyType = formData.role === "Student" ? 1 : 2;
      
      console.log("📝 Registering user:", {
        party: partyType,
        displayName: formData.displayName
      });
      
      const tx = await contract.register(partyType, formData.displayName);
      
      console.log("⏳ Waiting for registration confirmation...");
      await tx.wait();
      
      console.log("✅ Registration successful!");
      setStep(4); // Success step
      setIsRegistered(true);
      
    } catch (err) {
      console.error("Registration failed:", err);
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    // Already registered
    if (isRegistered && step !== 4) {
      return (
        <div className="text-center">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="text-green-600 dark:text-green-400" size={40} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Welcome Back!
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-2">
            You're already registered as a <span className="font-semibold text-green-600">{formData.role}</span>
          </p>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Display name: <span className="font-semibold">{formData.displayName}</span>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => window.location.href = '/campaigns'}
              className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold"
            >
              Browse Campaigns
            </button>
            <button 
              onClick={() => window.location.href = '/create'}
              className="px-6 py-3 border border-green-600 text-green-600 rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors font-semibold"
            >
              Create Campaign
            </button>
          </div>
        </div>
      );
    }

    switch (step) {
      case 1:
        return (
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-6">
              <Wallet className="text-blue-600 dark:text-blue-400" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Connect Your Wallet
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Connect your MetaMask wallet to get started with VestED.
              Your wallet address will be used to identify your account securely.
            </p>
            
            {!account ? (
              <button
                onClick={handleConnectWallet}
                disabled={walletLoading}
                className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mx-auto"
              >
                {walletLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Connecting...
                  </>
                ) : (
                  <>
                    <Wallet size={16} />
                    Connect Wallet
                  </>
                )}
              </button>
            ) : (
              <div className="text-center">
                <p className="text-green-600 dark:text-green-400 font-semibold mb-4">
                  ✅ Wallet Connected!
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  {account.slice(0, 6)}...{account.slice(-4)}
                </p>
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold"
                >
                  Continue Registration
                </button>
              </div>
            )}
          </div>
        );

      case 2:
        return (
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <User className="text-green-600 dark:text-green-400" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Create Your Profile
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Tell us a bit about yourself to complete your registration.
              </p>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Display Name *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="displayName"
                    value={formData.displayName}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter your name or organization name"
                  />
                  <User className="absolute left-3 top-3 text-gray-400" size={20} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email (Optional)
                </label>
                <div className="relative">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="your.email@example.com"
                  />
                  <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Account Type *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, role: "Student" }))}
                    className={`p-4 rounded-xl border-2 transition-colors text-left ${
                      formData.role === "Student"
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-gray-300 dark:border-gray-600 hover:border-green-300"
                    }`}
                  >
                    <div className="font-semibold text-gray-900 dark:text-white">Student</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Individual fundraising</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, role: "School" }))}
                    className={`p-4 rounded-xl border-2 transition-colors text-left ${
                      formData.role === "School"
                        ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                        : "border-gray-300 dark:border-gray-600 hover:border-green-300"
                    }`}
                  >
                    <div className="font-semibold text-gray-900 dark:text-white">School</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Institution fundraising</div>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setStep(1)}
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-semibold"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!formData.displayName.trim()}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Preview
              </button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="max-w-md mx-auto">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="text-purple-600 dark:text-purple-400" size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Confirm Registration
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Please review your information before completing registration.
              </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 mb-8">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Display Name</label>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.displayName}</p>
                </div>
                
                {formData.email && (
                  <div>
                    <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</label>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.email}</p>
                  </div>
                )}
                
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Account Type</label>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{formData.role}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500 dark:text-gray-400">Wallet Address</label>
                  <p className="text-sm font-mono text-gray-600 dark:text-gray-300">
                    {account?.slice(0, 6)}...{account?.slice(-4)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(2)}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-semibold disabled:opacity-50"
              >
                Edit
              </button>
              <button
                onClick={handleRegister}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Registering...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="text-green-600 dark:text-green-400" size={40} />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Registration Complete!
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Welcome to VestED! Your account has been successfully created and 
              recorded on the blockchain. You can now create campaigns and make donations.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                onClick={() => window.location.href = '/create'}
                className="px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold"
              >
                Create Your First Campaign
              </button>
              <button 
                onClick={() => window.location.href = '/campaigns'}
                className="px-6 py-3 border border-green-600 text-green-600 rounded-xl hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors font-semibold"
              >
                Browse Campaigns
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Progress Steps */}
        {!isRegistered && (
          <div className="flex items-center justify-center mb-12">
            {[1, 2, 3].map((stepNumber) => (
              <React.Fragment key={stepNumber}>
                <div 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    step >= stepNumber 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}
                >
                  {stepNumber}
                </div>
                {stepNumber < 3 && (
                  <div 
                    className={`w-16 h-0.5 ${
                      step > stepNumber ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8"
        >
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
              <div className="flex items-center gap-3 text-red-800 dark:text-red-200">
                <AlertCircle size={20} />
                <p>{error}</p>
              </div>
            </div>
          )}

          {renderStep()}
        </motion.div>
      </div>
    </div>
  );
};

export default Auth;
