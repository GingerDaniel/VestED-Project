// src/context/ContractContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI } from "../utils/constants";

const ContractContext = createContext();

export const ContractProvider = ({ children }) => {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [readOnlyContract, setReadOnlyContract] = useState(null);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState(null);
  
  // Check localStorage for manual disconnect preference
  const [manuallyDisconnected, setManuallyDisconnected] = useState(() => {
    return localStorage.getItem('walletManuallyDisconnected') === 'true';
  });

  // Connect wallet function
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      const errorMsg = "MetaMask not detected. Please install MetaMask extension.";
      setError(errorMsg);
      console.error("❌", errorMsg);
      alert(errorMsg);
      return false;
    }

    try {
      setError(null);
      setLoading(true);
      console.log("🔄 Attempting to connect wallet...");

      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (accounts.length === 0) {
        const errorMsg = "No accounts found. Please connect your wallet.";
        setError(errorMsg);
        console.error("❌", errorMsg);
        setLoading(false);
        return false;
      }

      const ethProvider = new ethers.BrowserProvider(window.ethereum);
      const network = await ethProvider.getNetwork();
      console.log('🌐 Network detected:', {
        name: network.name,
        chainId: network.chainId.toString(),
        expectedChainId: '31337'
      });
      
      // Check if we're on a supported network
      const supportedNetworks = [31337n, 11155111n]; // Hardhat Local, Sepolia
      if (!supportedNetworks.includes(network.chainId)) {
        console.warn('⚠️ Unsupported network! Please switch to Hardhat Local (31337) or Sepolia (11155111)');
        // Don't fail completely, but warn the user
      }
      
      const signer = await ethProvider.getSigner();
      const address = accounts[0];
      
      // Verify contract exists on this network
      console.log('🔍 Checking contract deployment at:', CONTRACT_ADDRESS);
      const contractCode = await ethProvider.getCode(CONTRACT_ADDRESS);
      console.log('📄 Contract code length:', contractCode.length);
      
      if (contractCode === '0x') {
        console.warn(`⚠️ Contract not found at ${CONTRACT_ADDRESS} on network ${network.name}`);
        console.log('🔍 This might be due to RPC differences. Attempting to continue...');
        // Don't fail completely - the contract might still work
      } else {
        console.log('✅ Contract found at address:', CONTRACT_ADDRESS);
      }
      
      // Get balance
      const balanceWei = await ethProvider.getBalance(address);
      const balanceEth = ethers.formatEther(balanceWei);

// Setup contract
      // Make sure we're using the correct type for both functions
      const deployedContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      // Update state
      setProvider(ethProvider);
      setSigner(signer);
      setContract(deployedContract);
      setAccount(address);
      setChainId(network.chainId.toString());
      setBalance(balanceEth);
      setManuallyDisconnected(false); // Reset manual disconnect flag when connecting
      localStorage.removeItem('walletManuallyDisconnected'); // Clear localStorage flag
      setLoading(false);

      console.log("✅ Wallet connected successfully:", {
        account: address,
        network: network.name,
        chainId: network.chainId.toString(),
        balance: balanceEth
      });

      return true;
    } catch (err) {
      console.error("❌ Failed to connect wallet:", err);
      
      let userFriendlyError = "Failed to connect wallet";
      
      // Handle specific error cases
      if (err.code === 4001) {
        userFriendlyError = "Connection rejected by user. Please try again and approve the connection.";
      } else if (err.code === -32002) {
        userFriendlyError = "Connection request already pending. Please check your MetaMask.";
      } else if (err.message?.includes("User rejected")) {
        userFriendlyError = "Connection rejected by user. Please try again and approve the connection.";
      } else if (err.message?.includes("network")) {
        userFriendlyError = "Network error. Please ensure you're connected to Sepolia testnet in MetaMask.";
      } else if (err.message?.includes("unauthorized")) {
        userFriendlyError = "Unauthorized connection. Please check your MetaMask settings.";
      } else {
        userFriendlyError = `Connection failed: ${err.message || "Unknown error"}`;
      }
      
      setError(userFriendlyError);
      console.error("❌ User-friendly error:", userFriendlyError);
      alert(userFriendlyError); // Show immediate feedback
      setLoading(false);
      return false;
    }
  }, []);

  // Disconnect wallet function
  const disconnectWallet = useCallback(() => {
    setProvider(null);
    setSigner(null);
    setContract(null);
    setAccount(null);
    setChainId(null);
    setBalance(null);
    setError(null);
    setLoading(false);
    setManuallyDisconnected(true); // Track that user manually disconnected
    localStorage.setItem('walletManuallyDisconnected', 'true'); // Persist to localStorage
    console.log("🔌 Wallet disconnected manually");
  }, []);

  // Initialize read-only contract for public data access
  const initializeReadOnlyContract = useCallback(async () => {
    try {
      console.log("🔍 Initializing read-only contract for public access...");
      
      // Try to use existing provider first, fall back to public RPC
      let readProvider;
      if (window.ethereum) {
        readProvider = new ethers.BrowserProvider(window.ethereum);
      } else {
        // Fallback to public RPC for Sepolia testnet
        readProvider = new ethers.JsonRpcProvider("https://rpc.sepolia.org");
      }
      
      const readContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        readProvider
      );
      
      setReadOnlyContract(readContract);
      console.log("✅ Read-only contract initialized for public access");
    } catch (err) {
      console.error("❌ Failed to initialize read-only contract:", err);
      // Don't throw error - this should not block the app
    }
  }, []);

  // Auto-connect on mount if previously connected
  useEffect(() => {
    const autoConnect = async () => {
      if (!window.ethereum) {
        // Initialize read-only contract even without MetaMask
        await initializeReadOnlyContract();
        setLoading(false);
        return;
      }

      // Don't auto-connect if user manually disconnected
      if (manuallyDisconnected) {
        console.log("⏸️ Skipping auto-connect: User manually disconnected");
        // Initialize read-only contract for public access
        await initializeReadOnlyContract();
        setLoading(false);
        return;
      }

      try {
        // Check if already connected
        const accounts = await window.ethereum.request({
          method: "eth_accounts",
        });

        if (accounts.length > 0) {
          // Check if we're on the auth page - don't auto-connect there
          const isOnAuthPage = window.location.pathname === '/auth';
          
          if (isOnAuthPage) {
            console.log("📝 On auth page - allowing manual connection only");
            // Initialize read-only contract for public access
            await initializeReadOnlyContract();
            setLoading(false);
            return;
          }
          
          console.log("🔄 Auto-connecting to previously connected wallet...");
          await connectWallet();
        } else {
          // Initialize read-only contract for public access
          await initializeReadOnlyContract();
          setLoading(false);
        }
      } catch (err) {
        console.error("Auto-connect failed:", err);
        // Initialize read-only contract as fallback
        await initializeReadOnlyContract();
        setLoading(false);
      }
    };

    autoConnect();
  }, [connectWallet, manuallyDisconnected, initializeReadOnlyContract]);

  // Listen for account changes
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else if (accounts[0] !== account) {
        connectWallet();
      }
    };

    const handleChainChanged = () => {
      window.location.reload(); // Reload on chain change
    };

    const handleDisconnect = () => {
      disconnectWallet();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);
    window.ethereum.on("disconnect", handleDisconnect);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
      window.ethereum.removeListener("disconnect", handleDisconnect);
    };
  }, [account, connectWallet, disconnectWallet]);

  return (
    <ContractContext.Provider
      value={{ 
        provider, 
        signer, 
        contract,
        readOnlyContract, 
        account, 
        loading,
        error,
        chainId,
        balance,
        connectWallet,
        disconnectWallet
      }}
    >
      {children}
    </ContractContext.Provider>
  );
};

// ✅ Named hook export (this must exist!)
export const useContractContext = () => useContext(ContractContext);
