import { useState, useEffect } from 'react';
import { useContract } from '../hooks/useContract';
import { useContractContext } from '../context/ContractContext';
import NetworkSwitcher from './NetworkSwitcher';
import TroubleshootingGuide from './TroubleshootingGuide';

export default function ContractTest() {
  const { contract, account, loading, error, chainId, connectWallet } = useContractContext();
  const { getAllCampaigns, getContractStats, isAdmin } = useContract();
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState(false);

  const runTests = async () => {
    setTesting(true);
    const results = {};

    // Test 1: Check basic contract info
    try {
      results.contractAddress = contract?.target || 'Not available';
      results.accountConnected = !!account;
      results.chainId = chainId;
      results.contractAvailable = !!contract;
    } catch (err) {
      results.basicInfo = `Error: ${err.message}`;
    }

    // Test 2: Try getContractStats
    try {
      const stats = await getContractStats();
      results.contractStats = stats;
    } catch (err) {
      results.contractStats = `Error: ${err.message}`;
    }

    // Test 3: Try isAdmin check
    if (account) {
      try {
        const adminStatus = await isAdmin(account);
        results.isAdmin = adminStatus;
      } catch (err) {
        results.isAdmin = `Error: ${err.message}`;
      }
    }

    // Test 4: Try getAllCampaigns
    try {
      const campaigns = await getAllCampaigns(1, 5);
      results.campaigns = {
        count: campaigns.length,
        data: campaigns.slice(0, 2) // Only show first 2 for brevity
      };
    } catch (err) {
      results.campaigns = `Error: ${err.message}`;
    }

    setTestResults(results);
    setTesting(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto p-6">
      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6">
        <h2 className="text-2xl font-bold mb-4">Contract Connection Test</h2>
        
        {/* Network Switcher */}
        <NetworkSwitcher 
          currentChainId={chainId} 
          onNetworkChanged={(network) => {
            console.log('Switched to network:', network);
            // Page will reload automatically due to chain change event
          }} 
        />
      </div>
      
      <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-6">
      
      <div className="mb-4 space-y-2">
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${loading ? 'bg-yellow-500' : contract ? 'bg-green-500' : 'bg-red-500'}`}></span>
          <span>Contract Status: {loading ? 'Loading...' : contract ? 'Connected' : 'Not Connected'}</span>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`w-3 h-3 rounded-full ${account ? 'bg-green-500' : 'bg-red-500'}`}></span>
          <span>Wallet: {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not Connected'}</span>
        </div>
        
        {chainId && (
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${chainId === '31337' || chainId === '11155111' ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
            <span>Network: Chain ID {chainId} {
              chainId === '31337' ? '(Hardhat Local)' :
              chainId === '11155111' ? '(Sepolia Testnet)' :
              '(Unsupported Network)'
            }</span>
          </div>
        )}
        
        {error && (
          <div className="p-3 bg-red-100 dark:bg-red-900 rounded border border-red-300 dark:border-red-700">
            <strong>Error:</strong> {error}
          </div>
        )}
      </div>

      <div className="flex gap-3 mb-4">
        {!account && (
          <button
            onClick={connectWallet}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Connect Wallet
          </button>
        )}
        
        <button
          onClick={runTests}
          disabled={testing || !contract}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {testing ? 'Running Tests...' : 'Run Contract Tests'}
        </button>
      </div>

      {Object.keys(testResults).length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Test Results:</h3>
          <div className="bg-white dark:bg-gray-700 p-4 rounded border space-y-3">
            
            <div>
              <strong>Basic Info:</strong>
              <ul className="ml-4 mt-1">
                <li>Contract Address: {testResults.contractAddress}</li>
                <li>Account Connected: {testResults.accountConnected ? '✅ Yes' : '❌ No'}</li>
                <li>Chain ID: {testResults.chainId}</li>
                <li>Contract Available: {testResults.contractAvailable ? '✅ Yes' : '❌ No'}</li>
              </ul>
            </div>

            <div>
              <strong>Contract Stats:</strong>
              {typeof testResults.contractStats === 'object' ? (
                <ul className="ml-4 mt-1">
                  <li>Total Campaigns: {testResults.contractStats.totalCampaigns}</li>
                  <li>Active Campaigns: {testResults.contractStats.activeCampaigns}</li>
                  <li>Deleted Campaigns: {testResults.contractStats.deletedCampaignsCount}</li>
                  <li>Contract Paused: {testResults.contractStats.contractPaused ? 'Yes' : 'No'}</li>
                </ul>
              ) : (
                <div className="ml-4 mt-1 text-red-600">{testResults.contractStats}</div>
              )}
            </div>

            <div>
              <strong>Admin Status:</strong>
              <div className="ml-4 mt-1">
                {typeof testResults.isAdmin === 'boolean' 
                  ? (testResults.isAdmin ? '✅ You are an admin' : '❌ You are not an admin')
                  : testResults.isAdmin || 'Not tested'
                }
              </div>
            </div>

            <div>
              <strong>Campaigns:</strong>
              {typeof testResults.campaigns === 'object' ? (
                <div className="ml-4 mt-1">
                  <div>Found {testResults.campaigns.count} campaigns</div>
                  {testResults.campaigns.data.length > 0 && (
                    <div className="mt-2">
                      <strong>Sample campaigns:</strong>
                      <pre className="text-xs bg-gray-100 dark:bg-gray-600 p-2 rounded mt-1 overflow-auto">
                        {JSON.stringify(testResults.campaigns.data, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="ml-4 mt-1 text-red-600">{testResults.campaigns}</div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Show troubleshooting guide if there are errors */}
      {Object.keys(testResults).length > 0 && (
        <TroubleshootingGuide />
      )}
      
      </div>
    </div>
  );
}
