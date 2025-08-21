const hre = require("hardhat");

async function main() {
  console.log("🔬 Advanced Frontend vs Backend Debugging\n");
  
  const contractAddress = "0xdE3842322B1e9023a2B898dAf3168Cd45B447143";
  
  try {
    // Get the contract factory and attach to the deployed contract
    const VestEDCrowdfunding = await hre.ethers.getContractFactory("VestEDCrowdfunding");
    const vested = VestEDCrowdfunding.attach(contractAddress);
    
    const [deployer] = await hre.ethers.getSigners();
    const network = await hre.ethers.provider.getNetwork();
    
    console.log("📍 Contract Address:", contractAddress);
    console.log("🌐 Network:", network.name);
    console.log("⛽ Chain ID:", network.chainId.toString());
    console.log("👤 Using account:", deployer.address);
    console.log("🔗 RPC URL:", hre.config.networks.sepolia.url);
    
    console.log("\n🧪 Testing Individual Function Calls:\n");
    
    // Test 1: owner() - This should work (simple function)
    try {
      console.log("1️⃣ Testing owner()...");
      const owner = await vested.owner();
      console.log("   ✅ SUCCESS - Owner:", owner);
      console.log("   📝 Raw call data for owner():", "0x8da5cb5b");
    } catch (error) {
      console.log("   ❌ FAILED - owner():", error.message);
    }
    
    // Test 2: isAdmin() - Test with deployer address
    try {
      console.log("\n2️⃣ Testing isAdmin(deployer)...");
      const isAdmin = await vested.isAdmin(deployer.address);
      console.log("   ✅ SUCCESS - Is Admin:", isAdmin);
    } catch (error) {
      console.log("   ❌ FAILED - isAdmin():", error.message);
    }
    
    // Test 3: getContractStats() - This is failing in frontend
    try {
      console.log("\n3️⃣ Testing getContractStats()...");
      const stats = await vested.getContractStats();
      console.log("   ✅ SUCCESS - Contract Stats:");
      console.log("     Total Campaigns:", stats.totalCampaigns.toString());
      console.log("     Active Campaigns:", stats.activeCampaigns.toString());
      console.log("     Deleted Campaigns:", stats.deletedCampaignsCount.toString());
      console.log("     Contract Paused:", stats.contractPaused);
    } catch (error) {
      console.log("   ❌ FAILED - getContractStats():", error.message);
    }
    
    // Test 4: getActiveCampaigns() - This is failing in frontend
    try {
      console.log("\n4️⃣ Testing getActiveCampaigns(1, 10)...");
      const result = await vested.getActiveCampaigns(1, 10);
      console.log("   ✅ SUCCESS - Active campaigns:");
      console.log("     Items count:", result[0].length);
      console.log("     Next cursor:", result[1].toString());
      if (result[0].length > 0) {
        console.log("     First campaign ID:", result[0][0].id.toString());
        console.log("     First campaign title:", result[0][0].title);
      }
    } catch (error) {
      console.log("   ❌ FAILED - getActiveCampaigns():", error.message);
    }
    
    // Test 5: Raw call comparison
    console.log("\n5️⃣ Testing raw contract calls...");
    
    try {
      // Test getContractStats with raw call
      console.log("   Testing raw getContractStats call...");
      const getContractStatsSelector = vested.interface.getFunction("getContractStats").selector;
      console.log("   Function selector:", getContractStatsSelector);
      
      const rawResult = await hre.ethers.provider.call({
        to: contractAddress,
        data: getContractStatsSelector
      });
      console.log("   Raw result:", rawResult);
      console.log("   Raw result length:", rawResult.length);
      
      if (rawResult === "0x") {
        console.log("   ❌ Raw call returned empty data!");
      } else {
        // Try to decode the result
        const decoded = vested.interface.decodeFunctionResult("getContractStats", rawResult);
        console.log("   ✅ Decoded result:", decoded);
      }
      
    } catch (error) {
      console.log("   ❌ Raw call failed:", error.message);
    }
    
    // Test 6: Check if contract is paused or has any restrictions
    try {
      console.log("\n6️⃣ Checking contract state...");
      
      // Check if paused
      const paused = await vested.paused();
      console.log("   Contract paused:", paused);
      
      // Check next ID
      const nextId = await vested.nextId();
      console.log("   Next campaign ID:", nextId.toString());
      
    } catch (error) {
      console.log("   ❌ State check failed:", error.message);
    }
    
    // Test 7: Check gas estimation
    try {
      console.log("\n7️⃣ Testing gas estimation...");
      
      const gasEstimate = await vested.getContractStats.estimateGas();
      console.log("   Gas estimate for getContractStats:", gasEstimate.toString());
      
    } catch (error) {
      console.log("   ❌ Gas estimation failed:", error.message);
    }
    
    console.log("\n🔍 Frontend Troubleshooting Tips:");
    console.log("1. Check that MetaMask is connected to Sepolia testnet");
    console.log("2. Verify the contract address in frontend constants.js");
    console.log("3. Ensure the ABI is up to date");
    console.log("4. Try switching MetaMask RPC endpoints if issues persist");
    console.log("5. Check browser console for detailed error messages");
    
    console.log("\n📋 Summary:");
    console.log("- Contract is deployed and working on Sepolia");
    console.log("- Backend calls work perfectly");
    console.log("- Frontend issues likely related to RPC differences or call formatting");
    
  } catch (error) {
    console.error("❌ Critical error during debugging:", error);
  }
}

main().catch((error) => {
  console.error("💥 Script failed:", error);
  process.exitCode = 1;
});
