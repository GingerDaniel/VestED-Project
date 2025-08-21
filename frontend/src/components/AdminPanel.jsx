import React, { useState, useEffect } from "react";
import { useContract } from "../hooks/useContract";
import { useContractContext } from "../context/ContractContext";
import { 
  Shield, 
  Trash2, 
  Edit, 
  RotateCcw, 
  Users, 
  Pause, 
  Play, 
  Settings, 
  AlertTriangle,
  CheckCircle,
  XCircle
} from "lucide-react";

const AdminPanel = () => {
  const { contract } = useContract();
  const { account } = useContractContext();
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [contractStats, setContractStats] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    deletedCampaignsCount: 0,
    contractPaused: false
  });
  const [campaigns, setCampaigns] = useState([]);
  const [deletedCampaignIds, setDeletedCampaignIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedCampaigns, setSelectedCampaigns] = useState([]);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Check if user is admin and load data
  useEffect(() => {
    if (contract && account) {
      checkAdminStatus();
      loadData();
    }
  }, [contract, account]);

  const checkAdminStatus = async () => {
    try {
      const adminStatus = await contract.isAdmin(account);
      setIsAdmin(adminStatus);
      if (!adminStatus) {
        setError("Access denied. You are not an admin.");
      }
    } catch (err) {
      console.error("Error checking admin status:", err);
      setIsAdmin(false);
    }
  };

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Get contract stats
      const stats = await contract.getContractStats();
      setContractStats({
        totalCampaigns: Number(stats.totalCampaigns),
        activeCampaigns: Number(stats.activeCampaigns),
        deletedCampaignsCount: Number(stats.deletedCampaignsCount),
        contractPaused: stats.contractPaused
      });

      // Get all campaigns (including deleted ones)
      const [allCampaigns] = await contract.getAllCampaigns(1, 100);
      setCampaigns(allCampaigns.map(c => ({
        id: Number(c.id),
        title: c.title,
        creator: c.creator,
        status: Number(c.status),
        goal: Number(c.goal),
        isDeleted: c.isDeleted,
        createdAt: Number(c.createdAt)
      })));

      // Get deleted campaign IDs
      try {
        const deletedIds = await contract.getDeletedCampaigns();
        setDeletedCampaignIds(deletedIds.map(id => Number(id)));
      } catch (err) {
        // User might not be admin
        setDeletedCampaignIds([]);
      }

    } catch (err) {
      console.error("Error loading data:", err);
      setError("Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (action, params = {}) => {
    if (!isAdmin) {
      setError("Access denied. Admin privileges required.");
      return;
    }

    try {
      setActionLoading(true);
      setError(null);
      setSuccess(null);

      let tx;
      switch (action) {
        case 'deleteCampaign':
          tx = await contract.deleteCampaign(params.id);
          await tx.wait();
          setSuccess(`Campaign ${params.id} deleted successfully`);
          break;
          
        case 'bulkDelete':
          tx = await contract.bulkDeleteCampaigns(selectedCampaigns);
          await tx.wait();
          setSuccess(`${selectedCampaigns.length} campaigns deleted successfully`);
          setSelectedCampaigns([]);
          break;
          
        case 'restoreCampaign':
          tx = await contract.restoreCampaign(params.id);
          await tx.wait();
          setSuccess(`Campaign ${params.id} restored successfully`);
          break;
          
        case 'pauseContract':
          tx = await contract.pauseContract();
          await tx.wait();
          setSuccess("Contract paused successfully");
          break;
          
        case 'unpauseContract':
          tx = await contract.unpauseContract();
          await tx.wait();
          setSuccess("Contract unpaused successfully");
          break;
          
        case 'setStatus':
          tx = await contract.adminSetCampaignStatus(params.id, params.status);
          await tx.wait();
          setSuccess(`Campaign ${params.id} status updated`);
          break;
          
        default:
          throw new Error("Unknown action");
      }

      // Reload data
      await loadData();
      
    } catch (err) {
      console.error(`Error executing ${action}:`, err);
      setError(err.reason || err.message || `Failed to execute ${action}`);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statuses = {
      0: { label: "Active", color: "bg-green-100 text-green-800", icon: CheckCircle },
      1: { label: "Cancelled", color: "bg-red-100 text-red-800", icon: XCircle },
      2: { label: "Completed", color: "bg-blue-100 text-blue-800", icon: CheckCircle },
      3: { label: "Suspended", color: "bg-yellow-100 text-yellow-800", icon: Pause },
      4: { label: "Deleted", color: "bg-gray-100 text-gray-800", icon: Trash2 }
    };
    
    const statusInfo = statuses[status] || statuses[0];
    const Icon = statusInfo.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
        <Icon size={12} />
        {statusInfo.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading admin panel...</span>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="text-center py-12">
        <Shield className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Access Restricted</h3>
        <p className="text-gray-600">You need admin privileges to access this panel.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="text-blue-600" size={24} />
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
        </div>
        
        {/* Contract Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <p className="text-sm text-blue-600 font-medium">Total Campaigns</p>
            <p className="text-2xl font-bold text-blue-900">{contractStats.totalCampaigns}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-green-600 font-medium">Active Campaigns</p>
            <p className="text-2xl font-bold text-green-900">{contractStats.activeCampaigns}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <p className="text-sm text-red-600 font-medium">Deleted Campaigns</p>
            <p className="text-2xl font-bold text-red-900">{contractStats.deletedCampaignsCount}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <p className="text-sm text-yellow-600 font-medium">Contract Status</p>
            <p className="text-lg font-bold text-yellow-900">
              {contractStats.contractPaused ? "Paused" : "Active"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-red-600" size={16} />
            <p className="text-red-800 font-medium">Error</p>
          </div>
          <p className="text-red-700 mt-1">{error}</p>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="text-green-600" size={16} />
            <p className="text-green-800 font-medium">Success</p>
          </div>
          <p className="text-green-700 mt-1">{success}</p>
        </div>
      )}

      {/* Actions */}
      <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleAction(contractStats.contractPaused ? 'unpauseContract' : 'pauseContract')}
            disabled={actionLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
              contractStats.contractPaused 
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : 'bg-yellow-600 hover:bg-yellow-700 text-white'
            } disabled:opacity-50`}
          >
            {contractStats.contractPaused ? <Play size={16} /> : <Pause size={16} />}
            {contractStats.contractPaused ? 'Unpause Contract' : 'Pause Contract'}
          </button>
          
          <button
            onClick={() => loadData()}
            disabled={actionLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <RotateCcw size={16} />
            Refresh Data
          </button>
          
          {selectedCampaigns.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm(`Are you sure you want to delete ${selectedCampaigns.length} campaigns?`)) {
                  handleAction('bulkDelete');
                }
              }}
              disabled={actionLoading}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              <Trash2 size={16} />
              Delete Selected ({selectedCampaigns.length})
            </button>
          )}
        </div>
      </div>

      {/* Campaigns Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Campaign Management</h2>
          <p className="text-sm text-gray-600 mt-1">Manage all campaigns in the system</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedCampaigns.length === campaigns.filter(c => !c.isDeleted).length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedCampaigns(campaigns.filter(c => !c.isDeleted).map(c => c.id));
                      } else {
                        setSelectedCampaigns([]);
                      }
                    }}
                    className="rounded"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Creator
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Goal (ETH)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className={campaign.isDeleted ? "bg-gray-50 opacity-60" : ""}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {!campaign.isDeleted && (
                      <input
                        type="checkbox"
                        checked={selectedCampaigns.includes(campaign.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCampaigns([...selectedCampaigns, campaign.id]);
                          } else {
                            setSelectedCampaigns(selectedCampaigns.filter(id => id !== campaign.id));
                          }
                        }}
                        className="rounded"
                      />
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{campaign.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 max-w-xs truncate">
                    {campaign.title || "Untitled"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-mono">
                    {`${campaign.creator.slice(0, 6)}...${campaign.creator.slice(-4)}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(campaign.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    Ξ {(campaign.goal / 1e18).toFixed(3)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                    {campaign.isDeleted ? (
                      <button
                        onClick={() => handleAction('restoreCampaign', { id: campaign.id })}
                        disabled={actionLoading}
                        className="text-green-600 hover:text-green-900 disabled:opacity-50"
                        title="Restore Campaign"
                      >
                        <RotateCcw size={16} />
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete campaign #${campaign.id}?`)) {
                              handleAction('deleteCampaign', { id: campaign.id });
                            }
                          }}
                          disabled={actionLoading}
                          className="text-red-600 hover:text-red-900 disabled:opacity-50"
                          title="Delete Campaign"
                        >
                          <Trash2 size={16} />
                        </button>
                        
                        <select
                          onChange={(e) => {
                            const newStatus = parseInt(e.target.value);
                            if (newStatus !== campaign.status) {
                              handleAction('setStatus', { id: campaign.id, status: newStatus });
                            }
                          }}
                          value={campaign.status}
                          disabled={actionLoading}
                          className="text-xs border rounded px-1 py-1"
                          title="Change Status"
                        >
                          <option value={0}>Active</option>
                          <option value={1}>Cancelled</option>
                          <option value={2}>Completed</option>
                          <option value={3}>Suspended</option>
                        </select>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {campaigns.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No campaigns found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
