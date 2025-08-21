const hre = require("hardhat");

async function main() {
  console.log("🔍 Verifying Sepolia Contract Deployment\n");
  
  const contractAddress = "0xdE3842322B1e9023a2B898dAf3168Cd45B447143";
  
  try {
    console.log("📍 Contract Address:", contractAddress);
    console.log("🌐 Network:", (await hre.ethers.provider.getNetwork()).name);
    console.log("⛽ Network Chain ID:", (await hre.ethers.provider.getNetwork()).chainId);
    
    // Check if contract has code
    const code = await hre.ethers.provider.getCode(contractAddress);
    console.log("📄 Contract has code:", code !== "0x" ? "✅ YES" : "❌ NO");
    console.log("📄 Code length:", code.length, "characters");
    
    if (code === "0x") {
      console.log("❌ CONTRACT NOT DEPLOYED at this address on Sepolia!");
      return;
    }
    
    // Try to interact with the contract
    const VestEDCrowdfunding = await hre.ethers.getContractFactory("VestEDCrowdfunding");
    const vested = VestEDCrowdfunding.attach(contractAddress);
    
    console.log("\n🧪 Testing Contract Functions...\n");
    
    // Test 1: Basic contract stats
    try {
      console.log("1️⃣ Testing getContractStats()...");
      const stats = await vested.getContractStats();
      console.log("   ✅ SUCCESS - Total Campaigns:", stats.totalCampaigns.toString());
      console.log("   ✅ SUCCESS - Active Campaigns:", stats.activeCampaigns.toString());
      console.log("   ✅ SUCCESS - Deleted Campaigns:", stats.deletedCampaignsCount.toString());
      console.log("   ✅ SUCCESS - Contract Paused:", stats.contractPaused);
    } catch (error) {
      console.log("   ❌ FAILED - getContractStats:", error.message);
    }
    
    // Test 2: Owner check
    try {
      console.log("\n2️⃣ Testing owner()...");
      const owner = await vested.owner();
      console.log("   ✅ SUCCESS - Contract Owner:", owner);
    } catch (error) {
      console.log("   ❌ FAILED - owner:", error.message);
    }
    
    // Test 3: Get campaigns
    try {
      console.log("\n3️⃣ Testing getActiveCampaigns(1, 10)...");
      const result = await vested.getActiveCampaigns(1, 10);
      console.log("   ✅ SUCCESS - Active campaigns result:");
      console.log("   📊 Items array length:", result[0].length);
      console.log("   📊 Next cursor:", result[1].toString());
      if (result[0].length > 0) {
        console.log("   📄 First campaign ID:", result[0][0].id.toString());
        console.log("   📄 First campaign title:", result[0][0].title);
      }
    } catch (error) {
      console.log("   ❌ FAILED - getActiveCampaigns:", error.message);
    }
    
    // Test using a direct JSON RPC call to double-check
    console.log("\n4️⃣ Testing direct RPC call...");
    try {
      const response = await hre.ethers.provider.call({
        to: contractAddress,
        data: "0x8da5cb5b" // owner() function selector
      });
      console.log("   ✅ Direct RPC call successful, response:", response);
    } catch (error) {
      console.log("   ❌ Direct RPC call failed:", error.message);
    }
    
    console.log("\n✅ Contract verification complete!");
    
  } catch (error) {
    console.error("❌ Critical error during verification:", error);
  }
}

main().catch((error) => {
  console.error("💥 Script failed:", error);
  process.exitCode = 1;
});
