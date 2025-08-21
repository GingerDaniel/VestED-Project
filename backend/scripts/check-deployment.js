const hre = require("hardhat");

async function main() {
  console.log("🔍 Checking deployed contract information...");
  
  // Known addresses to check
  const addresses = [
    "0x5FbDB2315678afecb367f032d93F642f64180aa3", // From deploy logs
    "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512"  // From frontend constants
  ];
  
  const provider = hre.ethers.provider;
  
  for (const address of addresses) {
    console.log(`\n📍 Checking address: ${address}`);
    
    try {
      // Check if there's code at this address
      const code = await provider.getCode(address);
      
      if (code === "0x") {
        console.log("❌ No contract deployed at this address");
        continue;
      }
      
      console.log("✅ Contract found at this address");
      console.log(`📋 Bytecode length: ${code.length} characters`);
      
      // Try to interact with the contract
      try {
        const VestEDCrowdfunding = await hre.ethers.getContractFactory("VestEDCrowdfunding");
        const contract = VestEDCrowdfunding.attach(address);
        
        // Test basic functionality
        const stats = await contract.getContractStats();
        console.log("📊 Contract Stats:", {
          totalCampaigns: stats.totalCampaigns.toString(),
          activeCampaigns: stats.activeCampaigns.toString(),
          deletedCampaignsCount: stats.deletedCampaignsCount.toString(),
          contractPaused: stats.contractPaused
        });
        
        // Try to get campaigns
        console.log("🔄 Testing getAllCampaigns...");
        const campaigns = await contract.getAllCampaigns(1, 10);
        console.log(`📋 Found ${campaigns[0].length} campaigns`);
        
        // Try the new getActiveCampaigns method
        console.log("🔄 Testing getActiveCampaigns...");
        const activeCampaigns = await contract.getActiveCampaigns(1, 10);
        console.log(`📋 Found ${activeCampaigns[0].length} active campaigns`);
        
      } catch (interactionError) {
        console.log("⚠️ Contract exists but interaction failed:", interactionError.message);
      }
      
    } catch (error) {
      console.log("❌ Error checking address:", error.message);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Script failed:", error);
    process.exit(1);
  });
