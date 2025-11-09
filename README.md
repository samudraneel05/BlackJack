# 🛡️ Blackjack

A comprehensive blockchain-based system for detecting and categorizing trading bots using real-time price feeds from Pyth Network. This system analyzes trading patterns, reaction times, and behavioral signals to identify automated trading bots and classify them into categories (Human, Good Bot, Bad Bot). It also includes components to detect and mitigate MEV (Maximal Extractable Value) attacks.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.19-blue.svg)](https://soliditylang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18.x-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3-blue.svg)](https://reactjs.org/)

## 📋 Table of Contents

- [🛡️ Blackjack](#️-blackjack)
  - [📋 Table of Contents](#-table-of-contents)
  - [🎯 Overview](#-overview)
    - [Key Capabilities](#key-capabilities)
  - [✨ Features](#-features)
    - [Detection Signals](#detection-signals)
  - [🏗️ Architecture](#️-architecture)
    - [Component Breakdown](#component-breakdown)
  - [ML Architecture](#ml-architecture)
    - [Base Models](#base-models)
    - [Meta-Model (Stacking Ensemble)](#meta-model-stacking-ensemble)
    - [Production Pipeline](#production-pipeline)
  - [MEV Detection \& Mitigation](#mev-detection--mitigation)
    - [MEV Detection (`contracts/MEVDetector.sol`)](#mev-detection-contractsmevdetectorsol)
    - [Protection Mechanisms](#protection-mechanisms)
    - [Monitoring](#monitoring)
  - [🛠️ Tech Stack](#️-tech-stack)
    - [Frontend](#frontend)
    - [Backend](#backend)
    - [Smart Contracts](#smart-contracts)
    - [Infrastructure](#infrastructure)
  - [📦 Prerequisites](#-prerequisites)
    - [Optional](#optional)
  - [🚀 Installation](#-installation)
    - [1. Clone the Repository](#1-clone-the-repository)
    - [2. Install Root Dependencies](#2-install-root-dependencies)
    - [3. Install Backend Dependencies](#3-install-backend-dependencies)
    - [4. Install Frontend Dependencies](#4-install-frontend-dependencies)
  - [⚙️ Configuration](#️-configuration)
    - [1. Root Environment Variables](#1-root-environment-variables)
    - [2. Backend Configuration](#2-backend-configuration)
    - [3. Frontend Configuration](#3-frontend-configuration)
    - [Important Notes](#important-notes)
  - [🎮 Running the Application](#-running-the-application)
    - [Step 1: Deploy Smart Contract (First Time Only)](#step-1-deploy-smart-contract-first-time-only)
    - [Step 2: Start the Backend Server](#step-2-start-the-backend-server)
    - [Step 3: Start the Frontend](#step-3-start-the-frontend)
    - [Step 4: Access the Application](#step-4-access-the-application)
    - [Development Mode](#development-mode)

## 🎯 Overview

The Trading Bot Detection System is a full-stack decentralized application (dApp) that monitors blockchain trading activity in real-time and uses advanced algorithms to detect automated trading bots. The system leverages:

- **Pyth Network** for real-time, high-frequency price feeds
- **Smart Contracts** on Ethereum (Sepolia testnet) for on-chain bot detection and flagging
- **Machine Learning-inspired algorithms** for pattern recognition and behavioral analysis (experiments and scripts live in `ML/`)
- **React Frontend** with wallet integration for user interaction
- **Express.js Backend** for API services and WebSocket streaming

### Key Capabilities

- **Real-time Trade Monitoring**: Listens to blockchain events and analyzes trades as they occur
- **Bot Classification**: Categorizes traders into Human, Good Bot (market makers, arbitrage), and Bad Bot (manipulative, front-running)
- **Behavioral Analysis**: Analyzes reaction times, trade patterns, frequency, and timing
- **Live Price Streaming**: Uses Pyth Network's Hermes WebSocket for sub-second price updates
- **User Dashboard**: Provides analytics, trade history, and bot detection insights
- **Subscription System**: Integrates with Supabase for user management and premium features

## ✨ Features

- ✅ **Real-time Bot Detection**: Instant analysis of trading behavior
- ✅ **Multi-category Classification**: Human, Good Bot, Bad Bot categorization
- ✅ **Behavioral Scoring**: 0-100 bot score based on multiple signals
- ✅ **Price Feed Integration**: Live BTC/USD, ETH/USD, SOL/USD prices from Pyth Network
- ✅ **Blockchain Event Listening**: Monitors smart contract events in real-time
- ✅ **Historical Analysis**: Review past trades and detection results
- ✅ **User Analytics Dashboard**: Visualize trading patterns and statistics
- ✅ **Wallet Integration**: MetaMask and other Web3 wallet support
- ✅ **MEV Detection & Mitigation**: Tools and contract components to detect and respond to MEV patterns

### Detection Signals

The system analyzes multiple signals to determine bot behavior:

1. **Reaction Time Analysis**: Measures time between price updates and trades
2. **Trade Frequency**: Detects abnormally high trading frequency
3. **Pattern Recognition**: Identifies repetitive trading patterns
4. **Timing Analysis**: Detects trades clustered around price movements
5. **Volume Analysis**: Analyzes trade sizes and consistency
6. **Liquidity Provision**: Identifies market-making behavior

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  - User Dashboard  - Wallet Connection  - Analytics Charts  │
└────────────────────────┬────────────────────────────────────┘
								 │ HTTP/WebSocket
┌────────────────────────▼────────────────────────────────────┐
│                    Backend (Express.js)                      │
│  - REST API  - Bot Detection Service  - Price Streaming     │
└──────┬──────────────────┬──────────────────────┬────────────┘
		 │                  │                      │
		 │                  │                      │
┌──────▼─────┐   ┌───────▼────────┐   ┌─────────▼──────────┐
│  Ethereum  │   │ Pyth Network   │   │    Supabase        │
│  (Sepolia) │   │ (Hermes API)   │   │  (User Database)   │
│  Contract  │   │ Price Feeds    │   │  Subscriptions     │
└────────────┘   └────────────────┘   └────────────────────┘
```

### Component Breakdown

**Frontend (React + TypeScript + Vite)**
- Modern React 18 with TypeScript
- TailwindCSS for styling
- Recharts for data visualization
- Ethers.js for blockchain interaction
- React Router for navigation

**Backend (Node.js + Express)**
- RESTful API endpoints
- WebSocket for real-time updates
- Pyth Hermes client for price streaming
- Ethers.js for contract interaction
- Winston for logging

**Smart Contracts (Solidity)**
- BotDetectorWithPyth contract
- MEVDetector / MEV-related contract components
- Pyth Network integration
- On-chain bot flagging and evidence storage

## ML Architecture

The system uses a stacking ensemble architecture with three base models plus a meta-model for final classification. This approach achieves ~92% accuracy in bot detection.

### Base Models

1. **Random Forest (Supervised)** - `services/supervised_bot_detector.py`
   - Multi-class classifier (Human/Good Bot/Bad Bot)
   - Uses 9 core features (reaction time, trade frequency, etc.)
   - ~90% accuracy with balanced class weights
   - Provides confidence scores and class probabilities

2. **Isolation Forest (Anomaly)** - `services/ml_bot_detector.py`
   - Unsupervised anomaly detection
   - Detects unusual trading patterns
   - Outputs anomaly scores (0-100)
   - Particularly effective for new bot patterns

3. **Rule-Based Scoring** - `services/rule_based_detector.py`
   - Domain-expert rules with weighted scoring
   - Key signals:
     - Reaction time (<100ms → 30pts, <300ms → 20pts)
     - Pattern consistency (CV based)
     - Precision (decimal places)
     - Activity windows (24/7 coverage)
     - Trade frequency thresholds

### Meta-Model (Stacking Ensemble)

The meta-model (`services/meta_model.py`) combines outputs from all three base models:
- Uses logistic regression to learn optimal weights
- Input: Confidences and probabilities from base models
- Output: Final classification with combined confidence score
- Achieves higher accuracy (~94%) than any single model

### Production Pipeline

1. Trade data flows through all three base models in parallel
2. Meta-model combines their predictions
3. System includes fallbacks:
   - Models can run independently if needed
   - Rule-based system provides minimum guarantees
   - Sub-second latency for real-time detection

Key files:
```
services/
├── supervised_bot_detector.py   # Random Forest
├── ml_bot_detector.py          # Isolation Forest
├── rule_based_detector.py      # Rule-Based
└── meta_model.py               # Meta-Model (Stacking)
```

## MEV Detection & Mitigation

The system includes specialized components for detecting and protecting against MEV (Maximal Extractable Value) attacks. The approach combines on-chain detection with preventative measures.

### MEV Detection (`contracts/MEVDetector.sol`)

- Monitors transaction ordering and sandwich patterns
- Tracks gas price manipulations and frontrunning attempts
- Integrates with main `BotDetector` for shared evidence storage
- Uses Pyth price feeds to validate fair market prices

### Protection Mechanisms

1. **Smart Contract Guards**
   - Slippage protection with Pyth price validation
   - Time-weighted execution options
   - Configurable transaction ordering rules

2. **Private Transaction Handling**
   - Integration with private relay services
   - Protected mempool submissions
   - Optional Flashbots support for critical transactions

### Monitoring

The backend provides real-time MEV analytics via:
- WebSocket streams for live monitoring
- REST API endpoints for historical analysis
- Integration with bot detection signals for combined threat assessment

Core files:
```
contracts/
├── MEVDetector.sol      # On-chain detection
├── BotDetector.sol      # Shared evidence storage
└── PriceValidator.sol   # Pyth integration
```

## 🛠️ Tech Stack

### Frontend
- **React 18.3** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Utility-first CSS
- **Ethers.js 6.x** - Ethereum library
- **Lucide React** - Icon library
- **Recharts** - Charting library
- **React Router** - Client-side routing
- **Supabase Client** - Authentication and database

### Backend
- **Node.js 18+** - Runtime environment
- **Express 4.x** - Web framework
- **Ethers.js 6.x** - Blockchain interaction
- **Pyth Hermes Client** - Price feed streaming
- **Winston** - Logging
- **Morgan** - HTTP request logging
- **WebSocket (ws)** - Real-time communication
- **Axios** - HTTP client
- **dotenv** - Environment configuration

### Smart Contracts
- **Solidity 0.8.19** - Smart contract language
- **Hardhat** - Development environment
- **Pyth SDK** - Oracle integration
- **OpenZeppelin** - Contract libraries

### Infrastructure
- **Ethereum Sepolia** - Test network
- **Infura/Alchemy** - RPC provider
- **Pyth Network** - Price oracle
- **Supabase** - Backend as a Service

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.x or higher) - [Download](https://nodejs.org/)
- **npm** (v9.x or higher) - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)
- **MetaMask** or another Web3 wallet - [Install](https://metamask.io/)
- **Infura/Alchemy Account** - For RPC access
- **Sepolia ETH** - Get from [Sepolia Faucet](https://sepoliafaucet.com/)

### Optional
- **Hardhat** - For smart contract development
- **Supabase Account** - For user management features

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/Trading_Bot_Detection.git
cd Trading_Bot_Detection
```

### 2. Install Root Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

## ⚙️ Configuration

### 1. Root Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Network Configuration
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID
SEPOLIA_WSS_URL=wss://sepolia.infura.io/ws/v3/YOUR_INFURA_PROJECT_ID
PRIVATE_KEY=your_wallet_private_key_without_0x_prefix
ETHERSCAN_API_KEY=your_etherscan_api_key

# Chain Configuration
CHAIN_ID=11155111

# Pyth Network (Optional - defaults provided)
HERMES_URL=https://hermes.pyth.network
HERMES_WS_URL=wss://hermes-beta.pyth.network/ws
BTC_PRICE_ID=0xe62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43
ETH_PRICE_ID=0xff61491a931112ddf1bd8147cd1b641375f79f5825126d665480874634fd0ace
SOL_PRICE_ID=0xef0d8b6fda2ceba41da15d4095d1da392a0d2f8ed0c6c7bc0f4cfac8c280b56d

# Bot Detection Parameters (Optional)
BOT_SCORE_THRESHOLD=60
REACTION_TIME_THRESHOLD=1
```

### 2. Backend Configuration

The backend uses the root `.env` file. Ensure the contract address is updated in `backend/src/config/contract.json` after deployment.

### 3. Frontend Configuration

Create `frontend/.env`:

```env
# API Configuration
VITE_API_URL=http://localhost:3001
VITE_WS_URL=ws://localhost:3001

# Blockchain Configuration
VITE_CONTRACT_ADDRESS=your_deployed_contract_address
VITE_CHAIN_ID=11155111
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_INFURA_PROJECT_ID

# Supabase Configuration 
VITE_SUPABASE_URL=[your_supabase_project_url](https://usdsediywkxbaebqxtkb.supabase.co)
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

### Important Notes

- **Never commit `.env` files** to version control
- **Private Key Security**: Keep your private key secure and never share it
- **Testnet Only**: Use Sepolia testnet for development
- **RPC Limits**: Be aware of RPC provider rate limits

## 🎮 Running the Application

### Step 1: Deploy Smart Contract (First Time Only)

Deploy the BotDetector contract to Sepolia:

```bash
# From root directory
npx hardhat run scripts/deploy.js --network sepolia
```

After deployment:
1. Copy the contract address from the output
2. Update `backend/src/config/contract.json` with the new address
3. Update `frontend/.env` with `VITE_CONTRACT_ADDRESS`

### Step 2: Start the Backend Server

```bash
cd backend
npm start
```

The backend will start on `http://localhost:3001` and:
- Connect to Pyth Network for price streaming
- Listen to blockchain events
- Start the REST API server

### Step 3: Start the Frontend

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:5173`

### Step 4: Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

### Development Mode

For development with auto-reload:

**Backend:**
```bash
cd backend
npm run dev  # Uses nodemon for auto-restart
```

**Frontend:**
```bash
cd frontend
npm run dev  # Vite dev server with HMR
```

