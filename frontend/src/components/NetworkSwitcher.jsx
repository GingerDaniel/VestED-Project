import { useState } from 'react';

const NETWORKS = {
  hardhat: {
    chainId: '0x7a69', // 31337 in hex
    chainName: 'Hardhat Local',
    rpcUrls: ['http://127.0.0.1:8545'],
    blockExplorerUrls: [''],
    nativeCurrency: {
      name: 'Ethereum',
      symbol: 'ETH',
      decimals: 18,
    },
    contractAddress: '0x5FbDB2315678afecb367f032d93F642f64180aa3'
  },
  sepolia: {
    chainId: '0xaa36a7', // 11155111 in hex
    chainName: 'Sepolia',
    rpcUrls: [
      'https://eth-sepolia.g.alchemy.com/v2/k54UQ8DT-PJN1Nae9Jdi4zAbdcja4gBT',
      'https://ethereum-sepolia-rpc.publicnode.com',
      'https://sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161'
    ],
    blockExplorerUrls: ['https://sepolia.etherscan.io/'],
    nativeCurrency: {
      name: 'Ethereum',
      symbol: 'ETH',
      decimals: 18,
    },
    contractAddress: '0xdE3842322B1e9023a2B898dAf3168Cd45B447143' // Deployed!
  }
};

export default function NetworkSwitcher({ currentChainId, onNetworkChanged }) {
  const [switching, setSwitching] = useState(false);
  
  const switchToNetwork = async (networkKey) => {
    if (!window.ethereum) {
      alert('MetaMask not found! Please install MetaMask.');
      return;
    }
    
    setSwitching(true);
    const network = NETWORKS[networkKey];
    
    try {
      // Try to switch to the network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: network.chainId }],
      });
      
      console.log(`✅ Switched to ${network.chainName}`);
      if (onNetworkChanged) onNetworkChanged(networkKey);
      
    } catch (switchError) {
      console.log('Switch failed, trying to add network...', switchError);
      
      // If network doesn't exist, add it (mainly for Hardhat)
      if (switchError.code === 4902 || switchError.code === -32603) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [network],
          });
          
          console.log(`✅ Added and switched to ${network.chainName}`);
          if (onNetworkChanged) onNetworkChanged(networkKey);
          
        } catch (addError) {
          console.error('Failed to add network:', addError);
          alert(`Failed to add ${network.chainName} network. Please add it manually.`);
        }
      } else {
        console.error('Failed to switch network:', switchError);
        alert(`Failed to switch to ${network.chainName}. Please switch manually.`);
      }
    }
    
    setSwitching(false);
  };

  const getCurrentNetwork = () => {
    if (currentChainId === '31337') return 'hardhat';
    if (currentChainId === '11155111') return 'sepolia';
    return 'unknown';
  };

  const currentNetwork = getCurrentNetwork();
  const isWrongNetwork = currentNetwork === 'unknown';

  return (
    <div className="p-4 bg-yellow-50 dark:bg-yellow-900 border border-yellow-200 dark:border-yellow-700 rounded-lg">
      <h3 className="text-lg font-semibold mb-2 text-yellow-800 dark:text-yellow-200">
        🌐 Network Selection
      </h3>
      
      <div className="mb-3">
        <p className="text-sm text-yellow-700 dark:text-yellow-300">
          Current Network: <strong>{currentChainId ? `Chain ID ${currentChainId}` : 'Not Connected'}</strong>
        </p>
        
        {isWrongNetwork && (
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">
            ⚠️ Contract not available on this network!
          </p>
        )}
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded border">
          <div>
            <div className="font-medium">Hardhat Local Network</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Chain ID: 31337 • Contract: ✅ Deployed
            </div>
          </div>
          <button
            onClick={() => switchToNetwork('hardhat')}
            disabled={switching || currentNetwork === 'hardhat'}
            className={`px-3 py-1 rounded text-sm font-medium ${
              currentNetwork === 'hardhat'
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'
            }`}
          >
            {currentNetwork === 'hardhat' ? '✅ Connected' : switching ? 'Switching...' : 'Connect'}
          </button>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded border">
          <div>
            <div className="font-medium">Sepolia Testnet</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Chain ID: 11155111 • Contract: ✅ Deployed
            </div>
          </div>
          <button
            onClick={() => switchToNetwork('sepolia')}
            disabled={switching || currentNetwork === 'sepolia'}
            className={`px-3 py-1 rounded text-sm font-medium ${
              currentNetwork === 'sepolia'
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                : 'bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50'
            }`}
          >
            {currentNetwork === 'sepolia' ? '✅ Connected' : switching ? 'Switching...' : 'Connect'}
          </button>
        </div>
      </div>
      
      <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
        <p><strong>Current Status:</strong> Contract deployed to both networks</p>
        <p>• <strong>Hardhat Local:</strong> For development (requires local node)</p>
        <p>• <strong>Sepolia:</strong> For production testing (3 test campaigns available)</p>
        <p>📱 <strong>Tip:</strong> Switch to Sepolia for the best testing experience</p>
      </div>
    </div>
  );
}
