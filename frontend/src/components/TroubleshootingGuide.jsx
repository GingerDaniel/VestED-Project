import { useState } from 'react';

export default function TroubleshootingGuide() {
  const [expanded, setExpanded] = useState(false);

  const fixSteps = [
    {
      title: "Switch to Alchemy RPC",
      description: "Use the same RPC endpoint as our backend for better reliability",
      steps: [
        "1. Open MetaMask and click on the network dropdown",
        "2. Click 'Settings' at the bottom of the dropdown",
        "3. Click 'Networks' in the settings menu",
        "4. Find 'Sepolia test network' and click 'Edit'",
        "5. Replace the RPC URL with: https://eth-sepolia.g.alchemy.com/v2/k54UQ8DT-PJN1Nae9Jdi4zAbdcja4gBT",
        "6. Click 'Save' and refresh the page"
      ]
    },
    {
      title: "Add Sepolia Network Manually",
      description: "If Sepolia isn't in your MetaMask, add it manually with our settings",
      steps: [
        "1. Open MetaMask and click on the network dropdown",
        "2. Click 'Add network' or 'Custom RPC'",
        "3. Fill in the following details:",
        "   • Network Name: Sepolia",
        "   • RPC URL: https://eth-sepolia.g.alchemy.com/v2/k54UQ8DT-PJN1Nae9Jdi4zAbdcja4gBT",
        "   • Chain ID: 11155111",
        "   • Currency Symbol: ETH",
        "   • Block Explorer: https://sepolia.etherscan.io/",
        "4. Click 'Save' and switch to the new network"
      ]
    },
    {
      title: "Clear MetaMask Cache",
      description: "Sometimes MetaMask needs a fresh start",
      steps: [
        "1. Open MetaMask settings",
        "2. Go to 'Advanced' settings",
        "3. Click 'Reset Account' (this only clears transaction history, not your funds)",
        "4. Refresh the page and reconnect your wallet"
      ]
    },
    {
      title: "Use Network Switcher",
      description: "Our app can automatically configure the network for you",
      steps: [
        "1. Scroll up to the 'Network Selection' section",
        "2. Click 'Connect' next to 'Sepolia Testnet'",
        "3. Accept the network addition/switch in MetaMask",
        "4. Refresh the page and try the contract tests again"
      ]
    }
  ];

  return (
    <div className="p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
      <div 
        className="flex items-center justify-between cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200">
          🔧 Getting BAD_DATA Errors? Try These Fixes
        </h3>
        <button className="text-blue-600 dark:text-blue-300 hover:text-blue-800">
          {expanded ? '▼' : '▶'}
        </button>
      </div>
      
      <p className="text-sm text-blue-700 dark:text-blue-300 mt-2">
        The contract works perfectly, but MetaMask might be using a different RPC endpoint.
      </p>

      {expanded && (
        <div className="mt-4 space-y-4">
          {fixSteps.map((fix, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 p-4 rounded border">
              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                {fix.title}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                {fix.description}
              </p>
              <div className="space-y-1">
                {fix.steps.map((step, stepIndex) => (
                  <div key={stepIndex} className="text-sm text-gray-700 dark:text-gray-300">
                    {step.startsWith('   •') ? (
                      <div className="ml-4 text-xs text-gray-600 dark:text-gray-400">
                        {step}
                      </div>
                    ) : (
                      <div className={step.startsWith(' ') ? 'ml-2' : ''}>{step}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          <div className="bg-green-50 dark:bg-green-900 p-3 rounded border border-green-200 dark:border-green-700">
            <h4 className="font-semibold text-green-800 dark:text-green-200 mb-1">
              ✅ Why This Happens
            </h4>
            <p className="text-sm text-green-700 dark:text-green-300">
              Our backend uses Alchemy RPC which is very reliable, but MetaMask might default to 
              a different RPC endpoint that doesn't sync as quickly. Using the same RPC ensures 
              consistent results.
            </p>
          </div>
          
          <div className="bg-yellow-50 dark:bg-yellow-900 p-3 rounded border border-yellow-200 dark:border-yellow-700">
            <h4 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-1">
              🎯 Quick Test
            </h4>
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              After trying any fix, click "Run Contract Tests" above to see if the issue is resolved.
              You should see 3 test campaigns if everything is working correctly.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
