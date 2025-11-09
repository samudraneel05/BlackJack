const hre = require("hardhat");

async function main() {
  console.log("🚀 Deploying MEVDetector contract...");

  // Get the contract factory
  const MEVDetector = await hre.ethers.getContractFactory("MEVDetector");

  // Deploy the contract
  console.log("⏳ Deployment in progress...");
  const mevDetector = await MEVDetector.deploy();

  // Wait for deployment to finish
  await mevDetector.deployed();

  console.log("✅ MEVDetector deployed successfully!");
  console.log("📍 Contract address:", mevDetector.address);
  console.log("\n📋 Next steps:");
  console.log("1. Add the contract address to your .env file:");
  console.log(`   MEV_DETECTOR_CONTRACT_ADDRESS=${mevDetector.address}`);
  console.log("\n2. Verify the contract on Etherscan (optional):");
  console.log(`   npx hardhat verify --network sepolia ${mevDetector.address}`);
  
  // Save deployment info
  const fs = require('fs');
  const deploymentInfo = {
    contractAddress: mevDetector.address,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
    deployer: (await hre.ethers.getSigners())[0].address
  };
  
  fs.writeFileSync(
    'mev-deployment.json',
    JSON.stringify(deploymentInfo, null, 2)
  );
  
  console.log("\n💾 Deployment info saved to mev-deployment.json");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });
