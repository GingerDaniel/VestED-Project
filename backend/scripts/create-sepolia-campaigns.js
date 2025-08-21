const hre = require("hardhat");

async function main() {
  console.log("🎯 Creating test campaigns on Sepolia...");
  
  const contractAddress = "0xdE3842322B1e9023a2B898dAf3168Cd45B447143";
  
  // Get the contract factory and attach to the deployed contract
  const VestEDCrowdfunding = await hre.ethers.getContractFactory("VestEDCrowdfunding");
  const vested = VestEDCrowdfunding.attach(contractAddress);
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("👤 Creating campaigns with account:", deployer.address);
  
  // Check balance
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH");
  
  if (balance < hre.ethers.parseEther("0.01")) {
    console.log("⚠️ WARNING: Low balance! You may need more ETH for transactions.");
    console.log("   Get Sepolia ETH from: https://sepoliafaucet.com/");
  }
  
  // First, register the user if not already registered
  try {
    console.log("\n📝 Registering user...");
    const registerTx = await vested.register(1, "Test Democratic Party"); // 1 = Democrat enum value
    await registerTx.wait();
    console.log("✅ User registered successfully");
  } catch (error) {
    console.log("⚠️ Registration failed (might already be registered):", error.message);
  }
  
  // Create test campaigns
  const campaigns = [
    {
      title: "Education for All Initiative",
      story: "Providing quality education access to underserved communities through technology and infrastructure development. This campaign aims to bridge the digital divide and ensure every child has access to modern learning tools.",
      image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=300&fit=crop",
      goal: "2.5", // ETH
      deadline: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60), // 30 days from now
    },
    {
      title: "Healthcare Access Program",
      story: "Expanding healthcare services to rural areas by establishing mobile clinics and telemedicine infrastructure. Our goal is to ensure no one is left without access to basic healthcare services.",
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop",
      goal: "3.0", // ETH
      deadline: Math.floor(Date.now() / 1000) + (45 * 24 * 60 * 60), // 45 days from now
    },
    {
      title: "Clean Energy Transition",
      story: "Supporting the transition to renewable energy sources in local communities. This initiative will install solar panels and wind turbines to reduce carbon footprint and energy costs.",
      image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=400&h=300&fit=crop",
      goal: "5.0", // ETH
      deadline: Math.floor(Date.now() / 1000) + (60 * 24 * 60 * 60), // 60 days from now
    }
  ];
  
  for (let i = 0; i < campaigns.length; i++) {
    const campaign = campaigns[i];
    
    try {
      console.log(`\n${i + 1}️⃣ Creating campaign: "${campaign.title}"`);
      
      const goalInWei = hre.ethers.parseEther(campaign.goal);
      
      const tx = await vested.startCampaign(
        campaign.title,
        campaign.story,
        campaign.image,
        goalInWei,
        campaign.deadline,
        true, // refund if goal not met
        true  // refund if cancelled
      );
      
      console.log("   ⏳ Waiting for transaction confirmation...");
      const receipt = await tx.wait();
      
      // Get campaign ID from transaction logs
      const logs = receipt.logs;
      const campaignCreatedLog = logs.find(log => {
        try {
          const parsedLog = vested.interface.parseLog(log);
          return parsedLog.name === 'CampaignCreated';
        } catch {
          return false;
        }
      });
      
      if (campaignCreatedLog) {
        const parsedLog = vested.interface.parseLog(campaignCreatedLog);
        console.log(`   ✅ Campaign created with ID: ${parsedLog.args.id.toString()}`);
        console.log(`   💰 Goal: ${campaign.goal} ETH`);
        console.log(`   📅 Deadline: ${new Date(campaign.deadline * 1000).toLocaleDateString()}`);
      } else {
        console.log("   ✅ Campaign created successfully (ID unknown)");
      }
      
      // Wait a bit between transactions
      await new Promise(resolve => setTimeout(resolve, 2000));
      
    } catch (error) {
      console.log(`   ❌ Failed to create campaign "${campaign.title}":`, error.message);
    }
  }
  
  // Get final stats
  try {
    console.log("\n📊 Final Contract Stats:");
    const stats = await vested.getContractStats();
    console.log("  - Total Campaigns:", stats.totalCampaigns.toString());
    console.log("  - Active Campaigns:", stats.activeCampaigns.toString());
    console.log("  - Deleted Campaigns:", stats.deletedCampaignsCount.toString());
    console.log("  - Contract Paused:", stats.contractPaused);
  } catch (error) {
    console.log("⚠️ Could not fetch final stats:", error.message);
  }
  
  console.log("\n🎉 Test campaign creation completed!");
  console.log("📱 Visit your frontend to see the new campaigns.");
  console.log(`🔍 View on Etherscan: https://sepolia.etherscan.io/address/${contractAddress}`);
}

main().catch((error) => {
  console.error("❌ Script failed:", error);
  process.exitCode = 1;
});
