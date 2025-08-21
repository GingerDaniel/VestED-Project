const hre = require("hardhat");

async function main() {
  console.log("🚀 Creating test campaigns for development...");
  
  const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  
  // Get the contract factory and attach to deployed address
  const VestEDCrowdfunding = await hre.ethers.getContractFactory("VestEDCrowdfunding");
  const contract = VestEDCrowdfunding.attach(CONTRACT_ADDRESS);
  
  // Get signers
  const [deployer, user1, user2] = await hre.ethers.getSigners();
  
  console.log("📝 Creating campaigns with different signers...");
  
  // Test campaigns data
  const campaigns = [
    {
      title: "Save the Ocean",
      story: "Help us clean up ocean pollution and protect marine life for future generations.",
      image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=500",
      goal: hre.ethers.parseEther("10"), // 10 ETH
      deadline: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days from now
      refundIfGoalNotMet: true,
      refundIfCancelled: true,
      signer: deployer
    },
    {
      title: "Education for All",
      story: "Building schools in underserved communities to provide quality education access.",
      image: "https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=500",
      goal: hre.ethers.parseEther("5"), // 5 ETH
      deadline: Math.floor(Date.now() / 1000) + 45 * 24 * 60 * 60, // 45 days from now
      refundIfGoalNotMet: true,
      refundIfCancelled: false,
      signer: user1
    },
    {
      title: "Tech Startup Launch",
      story: "Revolutionary AI-powered app that will change how people interact with technology.",
      image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=500",
      goal: hre.ethers.parseEther("25"), // 25 ETH
      deadline: Math.floor(Date.now() / 1000) + 60 * 24 * 60 * 60, // 60 days from now
      refundIfGoalNotMet: false,
      refundIfCancelled: true,
      signer: user2
    },
    {
      title: "Community Garden Project",
      story: "Creating a sustainable community garden to provide fresh produce to local families.",
      image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=500",
      goal: hre.ethers.parseEther("2"), // 2 ETH
      deadline: Math.floor(Date.now() / 1000) + 15 * 24 * 60 * 60, // 15 days from now
      refundIfGoalNotMet: true,
      refundIfCancelled: true,
      signer: deployer
    }
  ];
  
  // Create campaigns
  for (let i = 0; i < campaigns.length; i++) {
    const campaign = campaigns[i];
    console.log(`\n📝 Creating campaign ${i + 1}: "${campaign.title}"`);
    
    try {
      const contractWithSigner = contract.connect(campaign.signer);
      const tx = await contractWithSigner.startCampaign(
        campaign.title,
        campaign.story,
        campaign.image,
        campaign.goal,
        campaign.deadline,
        campaign.refundIfGoalNotMet,
        campaign.refundIfCancelled
      );
      
      console.log(`⏳ Waiting for transaction: ${tx.hash}`);
      const receipt = await tx.wait();
      console.log(`✅ Campaign created successfully in block ${receipt.blockNumber}`);
    } catch (error) {
      console.error(`❌ Failed to create campaign "${campaign.title}":`, error.message);
    }
  }
  
  // Add some donations to make it more realistic
  console.log("\n💰 Adding some test donations...");
  
  const donations = [
    { campaignId: 1, donor: user1, amount: "0.5", name: "Anonymous Supporter" },
    { campaignId: 1, donor: user2, amount: "1.0", name: "Ocean Lover" },
    { campaignId: 2, donor: deployer, amount: "0.8", name: "Education Advocate" },
    { campaignId: 2, donor: user2, amount: "0.3", name: "Future Teacher" },
    { campaignId: 3, donor: deployer, amount: "2.0", name: "Tech Enthusiast" },
    { campaignId: 4, donor: user1, amount: "0.1", name: "Green Thumb" }
  ];
  
  for (const donation of donations) {
    try {
      console.log(`💝 ${donation.name} donating ${donation.amount} ETH to campaign ${donation.campaignId}`);
      const contractWithSigner = contract.connect(donation.donor);
      const tx = await contractWithSigner.donateWithName(
        donation.campaignId,
        donation.name,
        { value: hre.ethers.parseEther(donation.amount) }
      );
      await tx.wait();
      console.log(`✅ Donation successful`);
    } catch (error) {
      console.error(`❌ Donation failed:`, error.message);
    }
  }
  
  // Final stats
  console.log("\n📊 Final contract stats:");
  const stats = await contract.getContractStats();
  console.log({
    totalCampaigns: stats.totalCampaigns.toString(),
    activeCampaigns: stats.activeCampaigns.toString(),
    contractPaused: stats.contractPaused
  });
  
  console.log("\n🎉 Test data creation complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Script failed:", error);
    process.exit(1);
  });
