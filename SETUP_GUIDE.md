# 🚀 Quick Setup Guide for BlackJack

## ✅ Environment Files Created

I've set up your environment files with the necessary configuration:

### **Frontend** (`/frontend/.env`) ✅ 
- Created with Supabase credentials from your README
- Backend API pointing to `http://localhost:3001`
- Using Sepolia testnet (Chain ID: 11155111)

### **Root** (`/.env`) ✅
- Updated with Pyth Network configuration
- Added bot detection parameters

---

## 🔧 What You Need To Do

### **1. Get Infura/Alchemy API Key** (Optional but recommended)

The app can run without blockchain interaction for testing the UI, but for full functionality:

1. Go to [Infura](https://infura.io/) or [Alchemy](https://www.alchemy.com/)
2. Create a free account
3. Create a new project
4. Copy your Project ID

**Update in `/frontend/.env`:**
```bash
VITE_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID_HERE
```

**Update in `/.env`:**
```bash
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/YOUR_PROJECT_ID_HERE
SEPOLIA_WSS_URL=wss://sepolia.infura.io/ws/v3/YOUR_PROJECT_ID_HERE
```

### **2. (Optional) Add Wallet Private Key**

Only needed if you want to deploy contracts or submit transactions from the backend.

**Update in `/.env`:**
```bash
PRIVATE_KEY=your_private_key_without_0x_prefix
```

⚠️ **WARNING:** Never commit this file or share your private key!

---

## 🎬 Running the Application

### **Option 1: Frontend Only (UI Demo)**

If you just want to see the multi-page UI:

```bash
cd frontend
npm install
npm run dev
```

Visit: `http://localhost:5173`

**Note:** Without the backend running, you'll see mock data and some API errors in the console (that's okay for UI testing).

---

### **Option 2: Full Stack (Recommended)**

#### **Terminal 1: Start Backend**
```bash
cd backend
npm install
npm start
```

Backend will start on `http://localhost:3001`

**Expected output:**
```
🚀 Starting Bot Detection System...
📡 Starting Pyth Hermes price stream...
✅ All services started successfully!
```

#### **Terminal 2: Start Frontend**
```bash
cd frontend
npm install
npm run dev
```

Frontend will start on `http://localhost:5173`

---

## 📱 Using the Application

### **1. Landing Page**
- Navigate to `http://localhost:5173`
- You'll see the cover page

### **2. Connect Wallet (Optional)**
- Click "Connect Wallet" 
- Or go directly to `/payment` to see pricing page
- You can also bypass auth for testing

### **3. Access Dashboard**
- After connecting wallet, you'll be redirected to `/dashboard`
- Use the sidebar to navigate between pages:
  - **Dashboard** - Overview with statistics
  - **Detected Bots** - Full list of flagged addresses
  - **Live Feed** - Real-time trade monitoring
  - **Scanner** - Address analysis tool
  - **Settings** - User preferences

---

## 🐛 Troubleshooting

### **Blank Screen / Supabase Error**
✅ **FIXED!** I created the `/frontend/.env` file with Supabase credentials.

### **Backend Connection Errors**
If you see "Failed to fetch" in console:
1. Make sure backend is running on port 3001
2. Check `VITE_API_URL=http://localhost:3001` in `/frontend/.env`

### **Infura/RPC Errors**
If you haven't set up Infura yet:
- The Pyth price feed will still work (it doesn't need Infura)
- Blockchain event listening won't work
- UI will still function with mock data

### **TypeScript Warnings**
Minor type warnings are normal and won't prevent the app from running.

---

## 🎯 Current Status

✅ **Environment files created**
✅ **Supabase configured**  
✅ **Multi-page UI ready**
✅ **Routing configured**
✅ **Backend API endpoints ready**
⏳ **Infura API** (optional - add when ready)
⏳ **Smart Contract** (optional - deploy when ready)

---

## 🎨 What You'll See

### **Dashboard** (`/dashboard`)
- 4 stats cards (Total Scanned, Bots Detected, Bad Bots, Good Bots)
- Classification breakdown chart
- Quick action buttons
- Recent detections list

### **Live Feed** (`/live-feed`)
- Real-time blockchain trades
- Pause/Resume functionality
- Filter tabs
- Live metrics

### **Detected Bots** (`/detected-bots`)
- Searchable data table
- Classification filters
- Export to CSV
- Stats overview

### **Scanner** (`/scanner`)
- Address input
- Scan results
- Bot detection metrics
- Analysis tools

---

## 🔥 Next Steps

1. **Start the frontend** (see Option 1 above) to see the UI
2. **Start the backend** (optional) for live data
3. **Add Infura API key** (optional) for blockchain features
4. **Deploy smart contract** (optional) for on-chain features

---

## 💡 Tips

- You can test the **entire UI** without backend/blockchain setup
- The **Supabase** integration is pre-configured (using credentials from README)
- The **multi-page navigation** works immediately
- **Mock data** is used when backend is offline

---

## 📞 Support

If you encounter issues:
1. Check that ports 3001 (backend) and 5173 (frontend) are free
2. Ensure `node_modules` are installed (`npm install`)
3. Check the browser console for specific errors
4. Verify `.env` files exist in both `/frontend/` and root

---

**You're all set! Run `npm run dev` in the frontend folder to see your multi-page dashboard! 🎉**
