const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying VestEDCrowdfunding to Sepolia testnet...");
  
  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  
  // Check balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH");
  
  if (balance < hre.ethers.parseEther("0.01")) {
    console.log("⚠️ WARNING: Low balance! You may need more ETH for deployment.");
    console.log("   Get Sepolia ETH from: https://sepoliafaucet.com/");
  }
  
  // Deploy the contract
  console.log("⏳ Deploying contract...");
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
  
  console.log("\n📝 IMPORTANT: Update your frontend constants.js with:");
  console.log("CONTRACT_ADDRESS =", `"${contractAddress}"`);
  
  // Try to verify on Etherscan (if API key is set)
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("\n🔍 Verifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [],
      });
      console.log("✅ Contract verified on Etherscan");
    } catch (error) {
      console.log("⚠️ Etherscan verification failed:", error.message);
    }
  } else {
    console.log("\n⚠️ ETHERSCAN_API_KEY not set - skipping verification");
    console.log("   Add ETHERSCAN_API_KEY to .env to verify contracts");
  }
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});
