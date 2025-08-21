const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying VestEDCrowdfunding with CRUD functionality...");
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), "ETH");
  
  // Deploy the contract
  const VestEDCrowdfunding = await hre.ethers.getContractFactory("VestEDCrowdfunding");
  const vested = await VestEDCrowdfunding.deploy();
  await vested.waitForDeployment();
  
  const contractAddress = await vested.getAddress();
  console.log("✅ VestEDCrowdfunding deployed to:", contractAddress);
  
  // Verify contract setup
  console.log("\n🔍 Verifying contract setup...");
  const owner = await vested.owner();
  const isDeployerAdmin = await vested.isAdmin(deployer.address);
  
  console.log("👑 Contract Owner:", owner);
  console.log("🔑 Deployer is Admin:", isDeployerAdmin);
  
  // Get initial stats
  const stats = await vested.getContractStats();
  console.log("\n📊 Initial Contract Stats:");
  console.log("  - Total Campaigns:", stats.totalCampaigns.toString());
  console.log("  - Active Campaigns:", stats.activeCampaigns.toString());
  console.log("  - Deleted Campaigns:", stats.deletedCampaignsCount.toString());
  console.log("  - Contract Paused:", stats.contractPaused);
  
  console.log("\n🎯 Available Admin Functions:");
  console.log("  - addAdmin(address)");
  console.log("  - removeAdmin(address)");
  console.log("  - pauseContract()");
  console.log("  - unpauseContract()");
  console.log("  - deleteCampaign(id)");
  console.log("  - bulkDeleteCampaigns([ids])");
  console.log("  - restoreCampaign(id)");
  console.log("  - updateCampaignTitle(id, title)");
  console.log("  - updateCampaignStory(id, story)");
  console.log("  - updateCampaignImage(id, image)");
  console.log("  - adminSetCampaignStatus(id, status)");
  
  console.log("\n💡 Next Steps:");
  console.log("  1. Update CONTRACT_ADDRESS in frontend/src/utils/constants.js");
  console.log("  2. Copy the new ABI from artifacts/contracts/VestEDCrowdfunding.sol/VestEDCrowdfunding.json");
  console.log("  3. Test admin functions in the frontend");
  
  console.log("\n🔧 Contract Address to copy:");
  console.log(contractAddress);
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
