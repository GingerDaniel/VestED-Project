@echo off
echo 🚀 Starting local Hardhat node and deploying enhanced VestEDCrowdfunding contract...
echo.

REM Start Hardhat node in background
echo 📡 Starting Hardhat node...
start /MIN cmd /k "npx hardhat node"

REM Wait for node to start
timeout /t 5 /nobreak >nul

echo 📦 Deploying contract to local network...
npx hardhat run scripts/deploy.js --network localhost

echo.
echo ✅ Deployment complete! 
echo.
echo 📝 Next steps:
echo 1. The contract address has been updated in the frontend
echo 2. You can now access the admin panel at http://localhost:5173/admin
echo 3. The deployer account (0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266) is the owner and admin
echo.
echo 🔧 Admin functions available:
echo - Delete campaigns
echo - Bulk delete campaigns
echo - Restore deleted campaigns
echo - Update campaign details
echo - Pause/unpause contract
echo - Add/remove admins
echo.
pause
