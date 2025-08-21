// Debug script to check why campaigns are missing
const { ethers } = require("hardhat");

async function main() {
    const CONTRACT_ADDRESS = "0xdE3842322B1e9023a2B898dAf3168Cd45B447143"; // Sepolia address
    
    console.log("🔍 Debugging missing campaigns...");
    console.log("Contract address:", CONTRACT_ADDRESS);
    
    try {
        // Get contract instance
        const VestEDCrowdfunding = await ethers.getContractFactory("VestEDCrowdfunding");
        const contract = VestEDCrowdfunding.attach(CONTRACT_ADDRESS);
        
        console.log("\n📊 Contract Stats:");
        try {
            const stats = await contract.getContractStats();
            console.log("Total campaigns:", stats.totalCampaigns.toString());
            console.log("Active campaigns:", stats.activeCampaigns.toString());
            console.log("Deleted campaigns count:", stats.deletedCampaignsCount.toString());
            console.log("Contract paused:", stats.contractPaused);
        } catch (error) {
            console.error("❌ Failed to get contract stats:", error.message);
        }
        
        console.log("\n📋 Trying getAllCampaigns (including deleted):");
        try {
            const allCampaigns = await contract.getAllCampaigns(1, 50);
            console.log("All campaigns count:", allCampaigns[0].length);
            if (allCampaigns[0].length > 0) {
                console.log("First campaign:", {
                    id: allCampaigns[0][0].id.toString(),
                    title: allCampaigns[0][0].title,
                    isDeleted: allCampaigns[0][0].isDeleted,
                    status: allCampaigns[0][0].status.toString()
                });
            }
        } catch (error) {
            console.error("❌ Failed to get all campaigns:", error.message);
        }
        
        console.log("\n✅ Trying getActiveCampaigns (only non-deleted):");
        try {
            const activeCampaigns = await contract.getActiveCampaigns(1, 50);
            console.log("Active campaigns count:", activeCampaigns[0].length);
            if (activeCampaigns[0].length > 0) {
                console.log("First active campaign:", {
                    id: activeCampaigns[0][0].id.toString(),
                    title: activeCampaigns[0][0].title,
                    isDeleted: activeCampaigns[0][0].isDeleted,
                    status: activeCampaigns[0][0].status.toString()
                });
            } else {
                console.log("⚠️ No active campaigns found!");
            }
        } catch (error) {
            console.error("❌ Failed to get active campaigns:", error.message);
        }
        
        // Check next ID
        console.log("\n🔢 Checking nextId:");
        try {
            const nextId = await contract.nextId();
            console.log("Next ID:", nextId.toString());
        } catch (error) {
            console.error("❌ Failed to get nextId:", error.message);
        }
        
        // Check if contract is paused
        console.log("\n⏸️ Checking if contract is paused:");
        try {
            const isPaused = await contract.paused();
            console.log("Contract paused:", isPaused);
        } catch (error) {
            console.error("❌ Failed to check pause status:", error.message);
        }
        
        // Check if there are any campaigns manually by ID
        console.log("\n🔍 Manually checking first few campaign IDs:");
        for (let i = 1; i <= 5; i++) {
            try {
                const campaign = await contract.getCampaign(i);
                if (campaign.id > 0) {
                    console.log(`Campaign ${i}:`, {
                        id: campaign.id.toString(),
                        title: campaign.title || "No title",
                        isDeleted: campaign.isDeleted,
                        status: campaign.status.toString(),
                        creator: campaign.creator
                    });
                }
            } catch (error) {
                console.log(`Campaign ${i}: Not found or error (${error.message.split(' ')[0]})`);
            }
        }
        
    } catch (error) {
        console.error("❌ Failed to connect to contract:", error.message);
        console.log("\n🔍 Network info:");
        const network = await ethers.provider.getNetwork();
        console.log("Network name:", network.name);
        console.log("Chain ID:", network.chainId.toString());
        
        console.log("\n🔍 Checking if contract exists at address:");
        const code = await ethers.provider.getCode(CONTRACT_ADDRESS);
        console.log("Contract code length:", code.length);
        if (code === '0x') {
            console.log("⚠️ No contract deployed at this address!");
        }
    }
}

main().catch((error) => {
    console.error("❌ Script failed:", error);
    process.exitCode = 1;
});
