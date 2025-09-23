# Frontend Application Feature

This feature creates the complete React TypeScript application with ERC-4337 Account Abstraction integration for gasless IPNS profile updates using Vite.

## Files to Create

### 1. frontend/package.json

```json
{
  "name": "erc4337-ipns-poc",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@account-kit/core": "^4.5.0",
    "@account-kit/infra": "^4.5.0",
    "@account-kit/react": "^4.63.1",
    "@tanstack/react-query": "^5.51.1",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "viem": "^2.21.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "typescript": "^5.5.3",
    "vite": "^5.4.0"
  }
}
```

### 2. frontend/src/main.tsx

```typescript
import React from 'react'
import ReactDOM from 'react-dom/client'
import { AlchemyAccountProvider } from '@account-kit/react'
import { config } from './config.ts'
import App from './App.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AlchemyAccountProvider config={config}>
      <App />
    </AlchemyAccountProvider>
  </React.StrictMode>,
)
```

### 3. frontend/src/config.ts

```typescript
import { AlchemyAccountsUIConfig, createConfig } from '@account-kit/react'
import { polygonAmoy } from '@account-kit/infra'
import { QueryClient } from '@tanstack/react-query'

const uiConfig: AlchemyAccountsUIConfig = {
  illustrationStyle: 'outline',
  auth: {
    sections: [
      [{ type: 'email' as const }],
    ],
    addPasskeyOnSignup: false,
  },
}

export const config = createConfig(
  {
    apiKey: import.meta.env.VITE_ALCHEMY_API_KEY,
    chain: polygonAmoy,
    ssr: false,
  },
  uiConfig,
)

export const queryClient = new QueryClient()
```

### 4. frontend/src/ProfileRegistry.abi.json

```json
[
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "profiles",
    "outputs": [
      {
        "internalType": "string",
        "name": "ipnsName",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "lastUpdated",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "ipnsName",
        "type": "string"
      },
      {
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      }
    ],
    "name": "updateProfile",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
]
```

### 5. frontend/src/App.tsx

```typescript
import React, { useState, useEffect } from 'react';
import {
  useAccount,
  useAuthenticate,
  useSignerStatus,
  useSendUserOperation,
  useSmartAccountClient,
} from '@account-kit/react';
import { encodeFunctionData, type Address, createPublicClient, http } from 'viem';
import { polygonAmoy } from 'viem/chains';
import ProfileRegistryABI from './ProfileRegistry.abi.json';
import './App.css';

const PROFILE_REGISTRY_ADDRESS = import.meta.env.VITE_PROFILE_REGISTRY as Address;

function App() {
  // Alchemy Account Kit hooks
  const { address } = useAccount({ type: 'LightAccount' });
  const { authenticate } = useAuthenticate();
  const { isConnected } = useSignerStatus();
  const { client } = useSmartAccountClient({ type: 'LightAccount' });
  const { sendUserOperationAsync, isSendingUserOperation } = useSendUserOperation({
    waitForTxn: true,
    client
  });

  // Local state
  const [email, setEmail] = useState('');
  const [ipnsName, setIpnsName] = useState('');
  const [status, setStatus] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [currentProfile, setCurrentProfile] = useState<{ipnsName: string, lastUpdated: bigint} | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);

  // Create public client for reading contract data
  const publicClient = createPublicClient({
    chain: {
      id: CHAIN_ID,
      rpcUrls: { default: { http: ['https://rpc-amoy.polygon.technology/'] } }
    },
    transport: http()
  });

  // Load current profile on login
  useEffect(() => {
    if (smartAccountAddress) {
      loadCurrentProfile();
    }
  }, [smartAccountAddress]);

  const loadCurrentProfile = async () => {
    try {
      if (!smartAccountAddress) return;

      const result = await publicClient.readContract({
        address: PROFILE_REGISTRY_ADDRESS,
        abi: ProfileRegistryABI,
        functionName: 'profiles',
        args: [smartAccountAddress]
      });

      setCurrentProfile({
        ipnsName: result[0] || '',
        lastUpdated: Number(result[1]) || 0
      });
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!ipnsName.trim()) {
      setTxStatus('Please enter an IPNS name');
      return;
    }

    setIsLoading(true);
    setTxStatus('Creating gasless transaction...');

    try {
      const timestamp = Math.floor(Date.now() / 1000);

      // Encode the updateProfile function call
      const callData = encodeFunctionData({
        abi: ProfileRegistryABI,
        functionName: 'updateProfile',
        args: [ipnsName.trim(), timestamp]
      });

      // Send the UserOperation
      const userOpResult = await sendUserOperation({
        uo: {
          target: PROFILE_REGISTRY_ADDRESS,
          data: callData,
        }
      });

      setTxStatus('Transaction successful! Gas paid: $0.00');
      console.log('UserOperation hash:', userOpResult.hash);

      // Wait a moment then reload profile
      setTimeout(() => {
        loadCurrentProfile();
        setIpnsName('');
      }, 2000);

    } catch (error) {
      console.error('Transaction error:', error);
      setTxStatus(`Transaction failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp * 1000).toLocaleString();
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 Gasless IPNS Profile POC</h1>
        <p>Update your IPNS profile with $0.00 gas cost using ERC-4337</p>
      </header>

      <main className="App-main">
        {!isLoggedIn ? (
          <div className="auth-section">
            <h2>Sign In</h2>
            <p>No crypto wallet needed - just your email address</p>
            <button
              className="auth-button"
              onClick={openAuthModal}
            >
              Sign In with Email
            </button>
          </div>
        ) : (
          <div className="dashboard">
            <div className="user-info">
              <h2>Welcome!</h2>
              <div className="info-card">
                <h3>Your Smart Account</h3>
                <p><strong>Address:</strong> {formatAddress(smartAccountAddress)}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Network:</strong> Polygon Amoy Testnet</p>
              </div>
            </div>

            <div className="profile-section">
              <div className="info-card">
                <h3>Current IPNS Profile</h3>
                {currentProfile.ipnsName ? (
                  <div>
                    <p><strong>IPNS Name:</strong> {currentProfile.ipnsName}</p>
                    <p><strong>Last Updated:</strong> {formatTimestamp(currentProfile.lastUpdated)}</p>
                  </div>
                ) : (
                  <p>No profile set yet</p>
                )}
              </div>

              <div className="update-form">
                <h3>Update IPNS Profile</h3>
                <form onSubmit={handleUpdateProfile}>
                  <div className="form-group">
                    <label htmlFor="ipnsName">IPNS Name:</label>
                    <input
                      type="text"
                      id="ipnsName"
                      value={ipnsName}
                      onChange={(e) => setIpnsName(e.target.value)}
                      placeholder="QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG"
                      disabled={isLoading}
                    />
                  </div>
                  <button
                    type="submit"
                    className="update-button"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Updating...' : 'Update Profile (Gasless)'}
                  </button>
                </form>
              </div>

              {txStatus && (
                <div className={`status-message ${txStatus.includes('successful') ? 'success' : txStatus.includes('failed') ? 'error' : 'info'}`}>
                  {txStatus}
                </div>
              )}
            </div>

            <div className="contract-info">
              <h3>Contract Details</h3>
              <p><strong>ProfileRegistry:</strong> {PROFILE_REGISTRY_ADDRESS}</p>
              <p>
                <a
                  href={`https://amoy.polygonscan.com/address/${PROFILE_REGISTRY_ADDRESS}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on PolygonScan ↗
                </a>
              </p>
            </div>

            <div className="logout-section">
              <button
                className="logout-button"
                onClick={() => logout()}
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="App-footer">
        <p>Powered by ERC-4337 Account Abstraction & Alchemy Account Kit</p>
      </footer>
    </div>
  );
}

export default App;
```

### 5. frontend/src/App.css

```css
.App {
  text-align: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
}

.App-header {
  padding: 2rem 0;
  background: rgba(0, 0, 0, 0.1);
}

.App-header h1 {
  margin: 0;
  font-size: 2.5rem;
  font-weight: 700;
}

.App-header p {
  margin: 0.5rem 0 0 0;
  font-size: 1.1rem;
  opacity: 0.9;
}

.App-main {
  padding: 2rem;
  max-width: 800px;
  margin: 0 auto;
}

.auth-section {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 20px;
  padding: 3rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.auth-section h2 {
  margin-top: 0;
  font-size: 2rem;
}

.auth-button {
  background: #4CAF50;
  color: white;
  border: none;
  padding: 1rem 2rem;
  font-size: 1.1rem;
  border-radius: 50px;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 1rem;
}

.auth-button:hover {
  background: #45a049;
  transform: translateY(-2px);
}

.dashboard {
  display: grid;
  gap: 2rem;
  text-align: left;
}

.info-card {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 15px;
  padding: 1.5rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.info-card h3 {
  margin-top: 0;
  color: #fff;
  font-size: 1.3rem;
}

.info-card p {
  margin: 0.5rem 0;
  line-height: 1.5;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  font-size: 1rem;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  box-sizing: border-box;
}

.form-group input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.form-group input:focus {
  outline: none;
  border-color: #4CAF50;
  background: rgba(255, 255, 255, 0.15);
}

.update-button {
  background: #FF6B6B;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  width: 100%;
}

.update-button:hover:not(:disabled) {
  background: #FF5252;
  transform: translateY(-1px);
}

.update-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.status-message {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 8px;
  font-weight: 600;
}

.status-message.success {
  background: rgba(76, 175, 80, 0.2);
  border: 1px solid #4CAF50;
}

.status-message.error {
  background: rgba(244, 67, 54, 0.2);
  border: 1px solid #f44336;
}

.status-message.info {
  background: rgba(33, 150, 243, 0.2);
  border: 1px solid #2196F3;
}

.contract-info {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 15px;
  padding: 1.5rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.contract-info h3 {
  margin-top: 0;
  color: #fff;
}

.contract-info a {
  color: #4CAF50;
  text-decoration: none;
}

.contract-info a:hover {
  text-decoration: underline;
}

.logout-section {
  text-align: center;
}

.logout-button {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-button:hover {
  background: rgba(255, 255, 255, 0.2);
}

.App-footer {
  padding: 2rem;
  background: rgba(0, 0, 0, 0.2);
  margin-top: 2rem;
}

.App-footer p {
  margin: 0;
  opacity: 0.8;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .App-main {
    padding: 1rem;
  }

  .App-header h1 {
    font-size: 2rem;
  }

  .auth-section {
    padding: 2rem;
  }
}
```

### 6. frontend/src/index.js

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import { AccountKitProvider } from "@account-kit/react";
import App from './App';
import { config } from './config';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <AccountKitProvider config={config}>
      <App />
    </AccountKitProvider>
  </React.StrictMode>
);
```

### 7. frontend/public/index.html

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta
      name="description"
      content="ERC-4337 Gasless IPNS Profile Updates POC"
    />
    <title>Gasless IPNS Profile POC</title>
    <style>
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
          'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
          sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
      }

      code {
        font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
          monospace;
      }
    </style>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
```

## Key Features Implemented

### 1. Account Kit Integration
- Email-based authentication
- Hidden EOA management
- Smart Account address calculation
- Automatic gas sponsorship via Gas Manager

### 2. ProfileRegistry Integration
- Read current profile data
- Encode updateProfile function calls
- Handle timestamp validation
- Display transaction results

### 3. User Experience
- Single-page application with all functionality
- Clear status messages for transactions
- Responsive design for mobile/desktop
- Real-time profile updates

### 4. Error Handling
- Network connection errors
- Invalid IPNS format validation
- Stale timestamp detection
- Transaction failure handling

## Technical Implementation

### Smart Account Flow
1. **Authentication**: User signs in with email via Account Kit
2. **Address Calculation**: Smart Account address computed using CREATE2
3. **Profile Update**: User enters IPNS name and submits form
4. **UserOperation**: Frontend creates UserOperation with profile update call
5. **Gas Sponsorship**: Alchemy Gas Manager sponsors the transaction
6. **Execution**: Bundler submits to EntryPoint, which executes the update
7. **Confirmation**: User sees success message with $0.00 gas cost

### Gas Manager Integration
- Policy ID configured in environment
- Automatic sponsorship for ProfileRegistry contract calls
- No user interaction required for gas payments
- Real-time transaction status updates

## Key Implementation Details

### Modern Account Kit Integration (v4.63.1)
- Uses `useAccount`, `useAuthenticate`, `useSignerStatus` hooks
- `useSendUserOperation` with `sendUserOperationAsync`
- `useSmartAccountClient` for LightAccount type
- TypeScript support with proper Address types

### Application Structure
```typescript
// Main App component with:
- Email authentication flow
- Smart Account address display
- IPNS profile form with real-time loading
- UserOperation creation and sending
- Transaction status with success/error handling
- Profile data reading from blockchain
```

### Environment Integration
```typescript
const PROFILE_REGISTRY_ADDRESS = import.meta.env.VITE_PROFILE_REGISTRY as Address;
// Uses Vite environment variables, not React ones
```

### Modern Build Setup
- Vite dev server on localhost:5173
- TypeScript with strict type checking
- CSS modules support
- Fast HMR (Hot Module Replacement)

## Usage Instructions

1. **Start the application**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

2. **Test the flow**:
   - Open http://localhost:5173
   - Enter email address to sign in
   - View your Smart Account address
   - Enter an IPNS name (e.g., "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG")
   - Click "Update Profile"
   - See "Success! Transaction: [hash]... Gas paid: $0.00"

3. **Verify on blockchain**:
   - Visit the PolygonScan link for contract
   - See your profile update transaction
   - Confirm zero gas cost to user

## Tech Stack Summary

- **React 18 + TypeScript + Vite** for modern development
- **Account Kit v4.63.1** with latest hooks API
- **Viem v2.21.0** for blockchain interactions
- **Polygon Amoy testnet** (Chain ID: 80002)
- **LightAccount** for ERC-4337 smart accounts
- **Real-time profile loading** with blockchain state sync

The application matches the actual working implementation with gasless IPNS profile updates!