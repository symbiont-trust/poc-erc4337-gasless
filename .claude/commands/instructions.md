# POC ERC-4337 Gasless IPNS Profile Updates on Polygon Amoy

## About this file

This file lives here:
```
<project-dir>/.claude/commands/instructions.md
```

I will later run this file using Claude as follows:
```
/instructions
```

When I later run this file in Claude it will generate a file here:
```
<project-dir>/.claude/commands/steps.md
```

I will later be running steps.md to generate this POC:
```
/steps
```

So in summary, after you have read this file I want you to generate steps.md which will later be used to generate the feature.md files for each component of this POC.

## Overview

I want to create a complete ERC-4337 Account Abstraction POC that demonstrates gasless transactions. The POC will allow users to update their IPNS profile name on the blockchain without needing a wallet or paying gas fees.

I thought the user flow could be like this:

(i) The user visits the React web application running on localhost:3000

(ii) The user enters their email address to sign in (no MetaMask or crypto wallet needed)

(iii) Behind the scenes, Alchemy's Account Kit creates a hidden EOA (Externally Owned Account) for the user

(iv) A Smart Account address is calculated for the user using CREATE2 (deterministic address generation) - but the Smart Account contract is NOT deployed yet

(v) The user sees their Smart Account address on the dashboard

(vi) The user enters their IPNS name (like "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG") in a form

(vii) When the user clicks "Update Profile", the frontend creates a UserOperation (not a regular transaction)

(viii) The UserOperation includes both:
  - The deployment code for the Smart Account (if it's the first transaction)
  - The call to updateProfile function on my ProfileRegistry contract

(ix) Alchemy's Gas Manager (Paymaster) reviews the UserOperation and agrees to sponsor the gas

(x) The user unknowingly signs the UserOperation with their hidden EOA

(xi) The signed UserOperation is sent to Alchemy's Bundler (Rundler)

(xii) The Bundler packages multiple UserOperations together and submits them to the EntryPoint contract

(xiii) The EntryPoint contract on Polygon Amoy:
  - Deploys the user's Smart Account (if first transaction)
  - Calls updateProfile on my ProfileRegistry contract
  - Pays the Bundler using funds from the Paymaster

(xiv) The user sees "Transaction successful! Gas paid: $0.00"

(xv) The user can view their transaction history showing all gasless transactions

## My Existing Smart Contract

I have already deployed and verified a ProfileRegistry contract on Polygon Amoy testnet. Here are the details:

**Contract Address**: `0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6`

**Polygonscan Link**: https://amoy.polygonscan.com/address/0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6

**Contract Source Code**:
```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract ProfileRegistry {
    struct ProfileRecord {
        string ipnsName;
        uint256 lastUpdated;
    }

    mapping(address => ProfileRecord) public profiles;

    function updateProfile(
        string calldata ipnsName,
        uint256 timestamp
    ) external {
        require(timestamp > profiles[msg.sender].lastUpdated, "Stale update");
        profiles[msg.sender] = ProfileRecord(ipnsName, timestamp);
    }
}
```

**Contract ABI** (extracted from Polygonscan):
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
        "type": "string"
      }
    ],
    "name": "updateProfile",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  }
]
```

Note that I do NOT need to deploy any new contracts. I will use this existing ProfileRegistry contract.

## Tech Stack

### Blockchain Network
- **Network Name**: Polygon Amoy Testnet
- **Chain ID**: 80002
- **RPC URL**: https://rpc-amoy.polygon.technology/
- **Block Explorer**: https://amoy.polygonscan.com
- **Native Token**: MATIC (test MATIC for testnet)

### ERC-4337 Infrastructure (Already Deployed by Alchemy/Protocol)
- **EntryPoint Contract**: `0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789` (same on all EVM chains)
- **Account Factory**: Alchemy's Light Account Factory (already deployed on Amoy)
- **Bundler**: Alchemy's Rundler (written in Rust, high performance)
- **Paymaster**: Alchemy's Gas Manager (will sponsor our transactions)

### Frontend Stack
- **Framework**: React 18+
- **Language**: JavaScript/JSX (not TypeScript for simplicity)
- **Account Abstraction SDK**: @account-kit/react (Alchemy's official SDK)
- **Additional SDK packages**:
  - @account-kit/core
  - @account-kit/infra
  - @account-kit/signer
- **Blockchain Libraries**:
  - viem (for encoding function calls)
  - ethers v5.7.2 (for utilities if needed)
- **Styling**: Plain CSS (keep it simple)
- **Package Manager**: npm

### Development Environment
- **Node.js**: Version 22 or higher
- **Code Editor**: VS Code with Claude extension
- **Browser**: Chrome/Firefox/Brave for testing

## Directory Structure

I want the final project structure to look like this:

```
<project-dir>/
├── frontend/
│   ├── src/
│   │   ├── App.js                     # Main React component
│   │   ├── App.css                    # Styling
│   │   ├── index.js                   # React entry point
│   │   ├── config.js                  # Alchemy configuration
│   │   ├── ProfileRegistry.abi.json   # Contract ABI
│   │   └── components/
│   │       ├── EmailAuth.js           # Email authentication component
│   │       ├── Dashboard.js           # User dashboard
│   │       ├── IPNSProfileEditor.js   # IPNS update form
│   │       └── TransactionHistory.js  # Gasless tx history
│   ├── public/
│   │   └── index.html                 # HTML template
│   ├── package.json                    # Dependencies
│   └── .env                           # Environment variables
│
├── scripts/
│   ├── setup-alchemy.sh               # Guide for Alchemy setup
│   ├── start-frontend.sh              # Start React dev server
│   └── test-gasless.sh                # Test the complete flow
│
├── docs/
│   ├── ARCHITECTURE.md                # System architecture
│   ├── SETUP.md                       # Setup instructions
│   └── TESTING.md                     # Testing guide
│
├── .claude/
│   └── commands/
│       ├── instructions.md            # This file
│       ├── steps.md                   # Will be generated
│       └── features/
│           ├── infrastructure-feature.md  # Will be generated
│           └── frontend-feature.md        # Will be generated
│
└── README.md                          # Project overview
```

## How Smart Accounts Work in This POC

### Address Calculation (CREATE2)
When a user signs up, their Smart Account address is calculated using:
- The Account Factory address
- The user's EOA address (owner)
- A salt (usually 0)
- The bytecode of the Smart Account implementation

This gives us a deterministic address that:
- Can be calculated before deployment
- Can receive tokens even before the contract exists
- Will be the same address when eventually deployed

### Lazy Deployment
The Smart Account contract is NOT deployed when the user signs up. It's only deployed on their first transaction. This saves gas and makes onboarding instant.

### UserOperation Flow
Traditional transaction: User → Signs with wallet → Pays gas → Blockchain

ERC-4337 UserOperation:
1. User → Signs with hidden EOA
2. Creates UserOperation (includes initCode if first tx)
3. Paymaster sponsors gas
4. Bundler packages multiple UserOps
5. Submits to EntryPoint
6. EntryPoint executes everything
7. User pays $0.00

## Feature Files to Generate

steps.md should instruct to create two feature files in sequence:

### 1. infrastructure-feature.md
This feature file should create all the setup and configuration needed:

- **Alchemy Account Setup**:
  - Instructions to create an Alchemy account
  - How to create a new app for Polygon Amoy
  - Enabling Account Abstraction services
  - Getting the API key

- **Gas Manager Configuration**:
  - Setting up a Gas Manager policy
  - Configuring spending limits
  - Getting the Policy ID
  - Testing sponsorship

- **Environment Configuration**:
  - Creating .env file with all necessary variables
  - Explanation of each environment variable
  - Security best practices

- **Shell Scripts**:
  - setup-alchemy.sh for guided setup
  - start-frontend.sh for running the app
  - test-gasless.sh for testing

### 2. frontend-feature.md
This feature file should create the complete React application:

- **Core Configuration Files**:
  - config.js with Alchemy setup
  - ProfileRegistry.abi.json with the contract ABI
  - package.json with all dependencies

- **Main Application**:
  - App.js with routing and state management
  - Integration with Alchemy Account Kit Provider

- **Components**:
  - EmailAuth.js for email-based authentication
  - Dashboard.js showing Smart Account details
  - IPNSProfileEditor.js for updating IPNS names
  - TransactionHistory.js showing gasless transactions

- **Gasless Transaction Logic**:
  - Creating UserOperations
  - Handling Smart Account deployment
  - Interacting with ProfileRegistry contract
  - Showing transaction status

## Environment Variables

The frontend/.env file should contain:

```env
# Alchemy Configuration
REACT_APP_ALCHEMY_API_KEY=<api_key_from_alchemy_dashboard>

# Gas Manager Policy ID
REACT_APP_POLICY_ID=<policy_id_from_gas_manager>

# ProfileRegistry Contract Address (already deployed)
REACT_APP_PROFILE_REGISTRY=0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6

# Network Configuration
REACT_APP_CHAIN_ID=80002
REACT_APP_NETWORK_NAME=Polygon Amoy Testnet
```

## Key Implementation Details

### Email Authentication Flow
1. User enters email
2. Alchemy sends magic link (in production)
3. For POC, we can simulate this flow
4. Hidden EOA created and stored securely
5. User never sees private keys

### IPNS Profile Update
1. User enters IPNS hash (e.g., "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG")
2. Frontend gets current timestamp
3. Creates function call data using contract ABI
4. Wraps in UserOperation
5. Sends for gasless execution

### Smart Account Deployment
- Happens automatically on first transaction
- Bundled with the profile update in same UserOp
- User doesn't know this is happening
- Costs covered by Paymaster

### Transaction History
- Shows all UserOperations
- Displays "0 MATIC" for gas cost
- Links to Polygonscan for verification
- Updates in real-time

## Success Criteria

The POC is successful when:

1. **User Onboarding**:
   - User can sign in with just email
   - No wallet installation required
   - Smart Account address displayed immediately

2. **Gasless Transactions**:
   - User can update IPNS name
   - Transaction completes without user having MATIC
   - UI shows "$0.00" gas cost

3. **Smart Account Management**:
   - Smart Account deploys on first transaction
   - Subsequent transactions use deployed account
   - All transactions go through Smart Account

4. **User Experience**:
   - Feels like Web2 application
   - No crypto knowledge needed
   - Fast and responsive

5. **Technical Verification**:
   - Transactions visible on Polygonscan
   - ProfileRegistry contract updated correctly
   - Timestamp validation working

## Testing Requirements

The POC should be tested as follows:

1. **Initial Setup Test**:
   - Alchemy account created successfully
   - Gas Manager policy configured
   - Environment variables set correctly

2. **Authentication Test**:
   - Email sign-in works
   - Smart Account address calculated
   - No errors in console

3. **First Transaction Test**:
   - IPNS name update succeeds
   - Smart Account deployed
   - Gas sponsored correctly

4. **Subsequent Transaction Test**:
   - Second update works
   - No re-deployment
   - Timestamp validation works

5. **Error Handling Test**:
   - Stale timestamp rejected
   - Invalid IPNS format handled
   - Network errors gracefully handled

## Common Issues and Solutions

### Issue 1: "Paymaster not configured"
**Solution**: Ensure Policy ID is correct in .env file and policy is active in Gas Manager

### Issue 2: "Invalid API Key"
**Solution**: Verify API key is for Polygon Amoy network in Alchemy dashboard

### Issue 3: "Smart Account not found"
**Solution**: Account deploys on first transaction, address is just calculated initially

### Issue 4: "Stale update" error
**Solution**: Ensure timestamp is greater than last update time

### Issue 5: "Transaction failed"
**Solution**: Check ProfileRegistry address is correct and contract is on Amoy

## Shell Scripts

### setup-alchemy.sh
Should guide through:
1. Creating Alchemy account
2. Setting up Polygon Amoy app
3. Configuring Gas Manager
4. Getting API keys

### start-frontend.sh
Should:
1. Check Node.js version
2. Install dependencies
3. Start React dev server
4. Open browser to localhost:3000

### test-gasless.sh
Should:
1. Verify environment setup
2. Test API connectivity
3. Simulate user flow
4. Verify gasless transaction

## steps.md Details

steps.md should include:

1. **Overview Section**:
   - Brief description of the minimal POC
   - Two feature files to generate
   - Expected outcome

2. **Feature File Generation**:
   - Instructions to generate infrastructure-feature.md first
   - Instructions to generate frontend-feature.md second

3. **Execution Order**:
   - Run infrastructure setup first
   - Configure environment variables
   - Run frontend application

4. **Quick Validation**:
   - Sign in with email
   - Update IPNS name
   - Verify $0.00 gas cost

## Additional Notes

1. **Keep It Simple**: This is just a POC. One component, minimal UI, no fancy features.

2. **TypeScript**: Use it for type safety but don't overcomplicate.

3. **No Smart Contract Deployment**: We're using my existing ProfileRegistry contract.

4. **Polygon Amoy Specific**: Everything is for Polygon Amoy testnet.

5. **Gasless is the Goal**: The whole point is to show users pay $0.00.

6. **Minimal Files**: Just App.tsx, config.ts, and the ABI. That's it.

## Conclusion

You can now go ahead and generate steps.md to this directory:
```
<project-dir>/.claude/commands/steps.md
```

Note that steps.md lives in the same location as instructions.md. instructions.md is this file.

Note that I will later run steps.md using Claude as follows:
```
/steps
```

The steps.md file should then generate the two feature.md files which will contain all the code and configuration needed for this complete ERC-4337 gasless IPNS profile POC on Polygon Amoy testnet.