const hre = require("hardhat");

async function main() {
  console.log("🔍 Contract Connection Debug Tool\n");
  
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  
  try {
    // Get the contract factory and attach to the deployed contract
    const VestEDCrowdfunding = await hre.ethers.getContractFactory("VestEDCrowdfunding");
    const vested = VestEDCrowdfunding.attach(contractAddress);
    
    console.log("📍 Contract Address:", contractAddress);
    console.log("🌐 Network:", (await hre.ethers.provider.getNetwork()).name);
    console.log("⛽ Network Chain ID:", (await hre.ethers.provider.getNetwork()).chainId);
    
    // Check if contract has code
    const code = await hre.ethers.provider.getCode(contractAddress);
    console.log("📄 Contract has code:", code !== "0x" ? "✅ YES" : "❌ NO");
    
    if (code === "0x") {
      console.log("❌ CONTRACT NOT DEPLOYED! Please deploy first.");
      return;
    }
    
    // Get signers
    const [signer] = await hre.ethers.getSigners();
    console.log("👤 Signer Address:", signer.address);
    console.log("💰 Signer Balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(signer.address)), "ETH");
    
    console.log("\n🧪 Testing Contract Functions...\n");
    
    // Test 1: Basic contract stats (should work even with no campaigns)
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
    
    // Test 2: Check admin status
    try {
      console.log("\n2️⃣ Testing isAdmin()...");
      const isAdmin = await vested.isAdmin(signer.address);
      console.log("   ✅ SUCCESS - Is Admin:", isAdmin);
    } catch (error) {
      console.log("   ❌ FAILED - isAdmin:", error.message);
    }
    
    // Test 3: Get next ID (should be 1 if no campaigns created)
    try {
      console.log("\n3️⃣ Testing nextId()...");
      const nextId = await vested.nextId();
      console.log("   ✅ SUCCESS - Next Campaign ID:", nextId.toString());
    } catch (error) {
      console.log("   ❌ FAILED - nextId:", error.message);
    }
    
    // Test 4: Try getActiveCampaigns (this is failing in frontend)
    try {
      console.log("\n4️⃣ Testing getActiveCampaigns(1, 10)...");
      const result = await vested.getActiveCampaigns(1, 10);
      console.log("   ✅ SUCCESS - Active campaigns result:");
      console.log("   📊 Items array length:", result[0].length);
      console.log("   📊 Next cursor:", result[1].toString());
      if (result[0].length > 0) {
        console.log("   📄 First campaign ID:", result[0][0].id.toString());
      }
    } catch (error) {
      console.log("   ❌ FAILED - getActiveCampaigns:", error.message);
    }
    
    // Test 5: Owner check
    try {
      console.log("\n5️⃣ Testing owner()...");
      const owner = await vested.owner();
      console.log("   ✅ SUCCESS - Contract Owner:", owner);
      console.log("   👥 Is Signer the Owner?", owner.toLowerCase() === signer.address.toLowerCase());
    } catch (error) {
      console.log("   ❌ FAILED - owner:", error.message);
    }
    
    // Test 6: Try creating a test campaign if no campaigns exist
    const stats = await vested.getContractStats();
    if (stats.totalCampaigns.toString() === "0") {
      console.log("\n6️⃣ Creating test campaign (no campaigns found)...");
      try {
        // First register if not already registered
        try {
          await vested.register(1, "Test Party"); // 1 = Democrat enum value
          console.log("   📝 Registered with party");
        } catch (regError) {
          console.log("   ⚠️ Registration skipped (might already be registered)");
        }
        
        const tx = await vested.startCampaign(
          "Test Campaign",
          "This is a test campaign to debug the connection",
          "https://via.placeholder.com/400x300?text=Test+Campaign",
          hre.ethers.parseEther("1"), // 1 ETH goal
          Math.floor(Date.now() / 1000) + 86400, // 1 day from now
          true, // refund if goal not met
          true  // refund if cancelled
        );
        
        console.log("   ⏳ Waiting for transaction...");
        const receipt = await tx.wait();
        console.log("   ✅ SUCCESS - Test campaign created! TX Hash:", receipt.hash);
        
        // Now test getActiveCampaigns again
        const newResult = await vested.getActiveCampaigns(1, 10);
        console.log("   📊 New active campaigns count:", newResult[0].length);
        
      } catch (error) {
        console.log("   ❌ FAILED - Test campaign creation:", error.message);
      }
    }
    
    console.log("\n✅ Debug complete! Check results above for any failures.");
    
  } catch (error) {
    console.error("❌ Critical error during debugging:", error);
  }
}

main().catch((error) => {
  console.error("💥 Script failed:", error);
  process.exitCode = 1;
});
