import { useContractContext } from "../context/ContractContext";
import { ethers } from "ethers";
import { useCallback } from "react";

export const useContract = () => {
  const { contract, readOnlyContract, loading, account } = useContractContext();

  const getAllCampaigns = useCallback(async (cursor = 1, size = 20, retryCount = 0) => {
    // Use full contract if available, otherwise fallback to read-only contract
    const contractToUse = contract || readOnlyContract;
    
    if (!contractToUse || loading) {
      console.warn("No contract available (neither full nor read-only) or still loading");
      return [];
    }

    try {
      const contractType = contract ? 'full contract' : 'read-only contract';
      console.log(`📡 Fetching campaigns using ${contractType} with cursor: ${cursor}, size: ${size} (attempt ${retryCount + 1})`);
      console.log('🔗 Contract address:', contractToUse.target || 'unknown');
      console.log('🌐 Contract runner:', contractToUse.runner ? 'available' : 'missing');
      
      // Use getActiveCampaigns to exclude deleted campaigns for regular users
      // Make sure parameters are BigInt/Number types
      const result = await contractToUse.getActiveCampaigns(BigInt(cursor), BigInt(size));
      const [items] = result;
      
      console.log("Raw campaigns from contract:", items);

      return items.map((c) => ({
        id: Number(c.id),
        creator: c.creator,
        title: c.title,
        story: c.story,
        image: c.image,
        goal: Number(ethers.formatEther(c.goal)), // Convert from wei to ETH
        deadline: Number(c.deadline),
        amountRaised: Number(ethers.formatEther(c.amountRaised)), // Convert from wei to ETH
        status: Number(c.status),
        party: Number(c.party),
        partyName: c.partyName,
        donorCount: Number(c.donorCount),
        topDonor: c.topDonor,
        topDonation: Number(ethers.formatEther(c.topDonation)), // Convert from wei to ETH
        recentDonor: c.recentDonor,
        createdAt: Number(c.createdAt),
        isDeleted: Boolean(c.isDeleted),
        refundIfGoalNotMet: Boolean(c.refundIfGoalNotMet),
        refundIfCancelled: Boolean(c.refundIfCancelled)
      }));
    } catch (err) {
      console.error("❌ getAllCampaigns failed:", err);
      throw err; // Re-throw for caller handling
    }
  }, [contract, readOnlyContract, loading]);

  // Admin function to get all campaigns including deleted ones
  const getAllCampaignsIncludingDeleted = useCallback(async (cursor = 1, size = 20) => {
    if (!contract || loading) {
      console.warn("Contract not available or still loading");
      return [];
    }

    try {
      console.log(`📡 Fetching ALL campaigns (including deleted) with cursor: ${cursor}, size: ${size}`);
      const [items] = await contract.getAllCampaigns(cursor, size);
      
      console.log("Raw campaigns from contract (including deleted):", items);

      return items.map((c) => ({
        id: Number(c.id),
        creator: c.creator,
        title: c.title,
        story: c.story,
        image: c.image,
        goal: Number(ethers.formatEther(c.goal)),
        deadline: Number(c.deadline),
        amountRaised: Number(ethers.formatEther(c.amountRaised)),
        status: Number(c.status),
        party: Number(c.party),
        partyName: c.partyName,
        donorCount: Number(c.donorCount),
        topDonor: c.topDonor,
        topDonation: Number(ethers.formatEther(c.topDonation)),
        recentDonor: c.recentDonor,
        createdAt: Number(c.createdAt),
        isDeleted: Boolean(c.isDeleted),
        refundIfGoalNotMet: Boolean(c.refundIfGoalNotMet),
        refundIfCancelled: Boolean(c.refundIfCancelled)
      }));
    } catch (err) {
      console.error("❌ getAllCampaignsIncludingDeleted failed:", err);
      throw err;
    }
  }, [contract, loading]);

  const getCampaign = useCallback(async (campaignId) => {
    // Use full contract if available, otherwise fallback to read-only contract
    const contractToUse = contract || readOnlyContract;
    
    if (!contractToUse || loading) {
      console.warn("No contract available (neither full nor read-only) or still loading");
      return null;
    }

    try {
      const contractType = contract ? 'full contract' : 'read-only contract';
      console.log(`📡 Fetching campaign ${campaignId} using ${contractType}`);
      const campaign = await contractToUse.getCampaign(campaignId);
      
      return {
        id: Number(campaign.id),
        creator: campaign.creator,
        title: campaign.title,
        story: campaign.story,
        image: campaign.image,
        goal: Number(ethers.formatEther(campaign.goal)),
        deadline: Number(campaign.deadline),
        amountRaised: Number(ethers.formatEther(campaign.amountRaised)),
        status: Number(campaign.status),
        party: Number(campaign.party),
        partyName: campaign.partyName,
        donorCount: Number(campaign.donorCount),
        topDonor: campaign.topDonor,
        topDonation: Number(ethers.formatEther(campaign.topDonation)),
        recentDonor: campaign.recentDonor,
        refundIfGoalNotMet: Boolean(campaign.refundIfGoalNotMet),
        refundIfCancelled: Boolean(campaign.refundIfCancelled),
      };
    } catch (err) {
      console.error(`❌ getCampaign failed for ID ${campaignId}:`, err);
      throw err;
    }
  }, [contract, readOnlyContract, loading]);

  const createCampaign = useCallback(async (data) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log("📝 Creating campaign with data:", data);
      
      // Convert ETH to wei for goal
      const goalInWei = ethers.parseEther(data.goal.toString());
      
      const tx = await contract.startCampaign(
        data.title,
        data.story,
        data.image,
        goalInWei,
        data.deadline,
        data.refundIfGoalNotMet || true,
        data.refundIfCancelled || true
      );
      
      console.log("⏳ Waiting for transaction confirmation...");
      const receipt = await tx.wait();
      console.log("✅ Campaign created successfully:", receipt);
      
      return receipt;
    } catch (err) {
      console.error("❌ createCampaign failed:", err);
      throw err;
    }
  }, [contract, account]);

  const donateWithName = useCallback(async (campaignId, donorName, amountETH) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`💰 Donating ${amountETH} ETH to campaign ${campaignId} as ${donorName}`);
      
      const amountInWei = ethers.parseEther(amountETH.toString());
      
      const tx = await contract.donateWithName(campaignId, donorName, {
        value: amountInWei
      });
      
      console.log("⏳ Waiting for donation confirmation...");
      const receipt = await tx.wait();
      console.log("✅ Donation successful:", receipt);
      
      return receipt;
    } catch (err) {
      console.error("❌ donateWithName failed:", err);
      throw err;
    }
  }, [contract, account]);

  const withdrawFunds = useCallback(async (campaignId) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`💸 Withdrawing funds from campaign ${campaignId}`);
      
      const tx = await contract.withdrawFunds(campaignId);
      
      console.log("⏳ Waiting for withdrawal confirmation...");
      const receipt = await tx.wait();
      console.log("✅ Withdrawal successful:", receipt);
      
      return receipt;
    } catch (err) {
      console.error("❌ withdrawFunds failed:", err);
      throw err;
    }
  }, [contract, account]);

  const claimRefund = useCallback(async (campaignId) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`🔄 Claiming refund from campaign ${campaignId}`);
      
      const tx = await contract.claimRefund(campaignId);
      
      console.log("⏳ Waiting for refund confirmation...");
      const receipt = await tx.wait();
      console.log("✅ Refund successful:", receipt);
      
      return receipt;
    } catch (err) {
      console.error("❌ claimRefund failed:", err);
      throw err;
    }
  }, [contract, account]);

  // Admin functions
  const getContractStats = useCallback(async () => {
    if (!contract || loading) {
      console.warn("Contract not available or still loading");
      return null;
    }

    try {
      console.log(`📊 Fetching contract stats`);
      const stats = await contract.getContractStats();
      
      return {
        totalCampaigns: Number(stats.totalCampaigns),
        activeCampaigns: Number(stats.activeCampaigns),
        deletedCampaignsCount: Number(stats.deletedCampaignsCount),
        contractPaused: Boolean(stats.contractPaused)
      };
    } catch (err) {
      console.error("❌ getContractStats failed:", err);
      throw err;
    }
  }, [contract, loading]);

  const isAdmin = useCallback(async (address) => {
    if (!contract || loading) {
      console.warn("Contract not available or still loading");
      return false;
    }

    try {
      const adminStatus = await contract.isAdmin(address);
      return Boolean(adminStatus);
    } catch (err) {
      console.error("❌ isAdmin failed:", err);
      return false;
    }
  }, [contract, loading]);

  const deleteCampaign = useCallback(async (campaignId) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`🗑️ Deleting campaign ${campaignId}`);
      const tx = await contract.deleteCampaign(campaignId);
      const receipt = await tx.wait();
      console.log("✅ Campaign deleted successfully:", receipt);
      return receipt;
    } catch (err) {
      console.error("❌ deleteCampaign failed:", err);
      throw err;
    }
  }, [contract, account]);

  const bulkDeleteCampaigns = useCallback(async (campaignIds) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`🗑️ Bulk deleting campaigns:`, campaignIds);
      const tx = await contract.bulkDeleteCampaigns(campaignIds);
      const receipt = await tx.wait();
      console.log("✅ Campaigns bulk deleted successfully:", receipt);
      return receipt;
    } catch (err) {
      console.error("❌ bulkDeleteCampaigns failed:", err);
      throw err;
    }
  }, [contract, account]);

  const restoreCampaign = useCallback(async (campaignId) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`🔄 Restoring campaign ${campaignId}`);
      const tx = await contract.restoreCampaign(campaignId);
      const receipt = await tx.wait();
      console.log("✅ Campaign restored successfully:", receipt);
      return receipt;
    } catch (err) {
      console.error("❌ restoreCampaign failed:", err);
      throw err;
    }
  }, [contract, account]);

  const pauseContract = useCallback(async () => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`⏸️ Pausing contract`);
      const tx = await contract.pauseContract();
      const receipt = await tx.wait();
      console.log("✅ Contract paused successfully:", receipt);
      return receipt;
    } catch (err) {
      console.error("❌ pauseContract failed:", err);
      throw err;
    }
  }, [contract, account]);

  const unpauseContract = useCallback(async () => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`▶️ Unpausing contract`);
      const tx = await contract.unpauseContract();
      const receipt = await tx.wait();
      console.log("✅ Contract unpaused successfully:", receipt);
      return receipt;
    } catch (err) {
      console.error("❌ unpauseContract failed:", err);
      throw err;
    }
  }, [contract, account]);

  const adminSetCampaignStatus = useCallback(async (campaignId, status) => {
    if (!contract || !account) {
      throw new Error("Contract not available or wallet not connected");
    }

    try {
      console.log(`🔄 Setting campaign ${campaignId} status to ${status}`);
      const tx = await contract.adminSetCampaignStatus(campaignId, status);
      const receipt = await tx.wait();
      console.log("✅ Campaign status updated successfully:", receipt);
      return receipt;
    } catch (err) {
      console.error("❌ adminSetCampaignStatus failed:", err);
      throw err;
    }
  }, [contract, account]);

  return { 
    getAllCampaigns,
    getAllCampaignsIncludingDeleted,
    getCampaign, 
    createCampaign, 
    donateWithName, 
    withdrawFunds, 
    claimRefund,
    // Admin functions
    getContractStats,
    isAdmin,
    deleteCampaign,
    bulkDeleteCampaigns,
    restoreCampaign,
    pauseContract,
    unpauseContract,
    adminSetCampaignStatus,
    // Contract properties
    contract,
    account,
    loading 
  };
};
