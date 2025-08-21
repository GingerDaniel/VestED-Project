// Frontend Contract Debug Script
// Run this in the browser console when the app is loaded

console.log("🔍 Frontend Contract Debug Tool\n");

async function debugContract() {
  try {
    // Check if MetaMask is available
    if (!window.ethereum) {
      console.log("❌ MetaMask not found!");
      return;
    }
    console.log("✅ MetaMask detected");

    // Import ethers (assuming it's available globally)
    const { ethers } = window;
    if (!ethers) {
      console.log("❌ Ethers.js not available!");
      return;
    }
    console.log("✅ Ethers.js available");

    // Create provider
    const provider = new ethers.BrowserProvider(window.ethereum);
    console.log("✅ Provider created");

    // Check network
    const network = await provider.getNetwork();
    console.log("🌐 Network:", network.name);
    console.log("⛽ Chain ID:", network.chainId.toString());
    
    if (network.chainId !== 31337n) {
      console.log("⚠️ WARNING: Not connected to localhost (31337). Please switch to Hardhat Local Network in MetaMask");
    }

    // Get accounts
    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
    console.log("👤 Connected accounts:", accounts);
    
    if (accounts.length === 0) {
      console.log("❌ No accounts connected. Please connect MetaMask");
      return;
    }

    // Get signer
    const signer = await provider.getSigner();
    const signerAddress = await signer.getAddress();
    console.log("📝 Signer address:", signerAddress);

    // Check balance
    const balance = await provider.getBalance(signerAddress);
    console.log("💰 Balance:", ethers.formatEther(balance), "ETH");

    // Contract details
    const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
    console.log("📍 Contract address:", contractAddress);

    // Check if contract has code
    const code = await provider.getCode(contractAddress);
    console.log("📄 Contract has code:", code !== "0x" ? "✅ YES" : "❌ NO");
    
    if (code === "0x") {
      console.log("❌ Contract not deployed at this address on this network!");
      return;
    }

    // Import contract ABI (you'll need to paste this manually)
    console.log("\n🔧 To continue testing, please paste the CONTRACT_ABI from your constants.js file into the console as 'window.DEBUG_ABI = [...]'");
    
    if (window.DEBUG_ABI) {
      console.log("✅ ABI found, creating contract instance...");
      
      // Create contract instance
      const contract = new ethers.Contract(contractAddress, window.DEBUG_ABI, signer);
      console.log("✅ Contract instance created");

      // Test basic functions
      console.log("\n🧪 Testing contract functions...");
      
      try {
        console.log("1️⃣ Testing getContractStats()...");
        const stats = await contract.getContractStats();
        console.log("   ✅ Total campaigns:", stats.totalCampaigns.toString());
        console.log("   ✅ Active campaigns:", stats.activeCampaigns.toString());
      } catch (error) {
        console.log("   ❌ getContractStats failed:", error.message);
      }

      try {
        console.log("2️⃣ Testing isAdmin()...");
        const isAdmin = await contract.isAdmin(signerAddress);
        console.log("   ✅ Is admin:", isAdmin);
      } catch (error) {
        console.log("   ❌ isAdmin failed:", error.message);
      }

      try {
        console.log("3️⃣ Testing getActiveCampaigns(1, 10)...");
        const result = await contract.getActiveCampaigns(1, 10);
        console.log("   ✅ Success! Items:", result[0].length);
        console.log("   ✅ Next cursor:", result[1].toString());
        
        if (result[0].length > 0) {
          console.log("   📄 First campaign:", {
            id: result[0][0].id.toString(),
            title: result[0][0].title,
            creator: result[0][0].creator,
            goal: ethers.formatEther(result[0][0].goal),
          });
        }
      } catch (error) {
        console.log("   ❌ getActiveCampaigns failed:", error.message);
        console.log("   🔍 Error details:", error);
      }
    } else {
      console.log("⚠️ Paste this in console to continue: window.DEBUG_ABI = <your_contract_abi_array>");
    }

  } catch (error) {
    console.error("💥 Debug failed:", error);
  }
}

// Auto-run if called from console
if (typeof window !== 'undefined') {
  debugContract();
}

// Export for manual calling
window.debugContract = debugContract;
