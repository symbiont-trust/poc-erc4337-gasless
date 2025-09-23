# ERC-4337 Gasless IPNS Profile POC - Implementation Steps

## Overview

This document outlines the implementation steps for creating a simple ERC-4337 Account Abstraction POC that demonstrates gasless transactions for IPNS profile updates on Polygon Amoy testnet.

The POC will be built in two phases:
1. **Infrastructure Setup** - Basic Alchemy configuration and environment setup
2. **Frontend Application** - Simple React application with Account Kit integration

## Expected Outcome

After completing both phases, users will be able to:
- Sign in with email only (no wallet needed)
- Update their IPNS profile name gaslessly
- See their Smart Account address
- View basic transaction confirmation

## Phase 1: Infrastructure Setup

Generate the infrastructure feature file:

```
/claude/commands/features/infrastructure-feature.md
```

This feature file should create:

### Basic Directory Structure
- Use existing frontend/ directory with Vite + TypeScript setup
- Maintain docs/ directory for architecture documentation

### Alchemy Setup Guide
- **Manual Alchemy Configuration**: Step-by-step instructions for:
  - Creating Alchemy account
  - Setting up Polygon Amoy app
  - Creating Gas Manager policy
  - Getting API key and Policy ID

### Environment Configuration
- **frontend/.env**: Direct environment file creation with VITE_ variables
- Use README.md for setup instructions (no separate SETUP.md)

### Development Commands
- `npm run dev` to start Vite development server
- `npm install` for dependency installation
- No shell scripts needed - direct npm commands

## Phase 2: Frontend Application

Generate the frontend feature file:

```
/claude/commands/features/frontend-feature.md
```

This feature file should create:

### Core Configuration
- **frontend/package.json**: Essential dependencies (@account-kit packages, viem)
- **frontend/src/config.js**: Alchemy Account Kit configuration
- **frontend/src/ProfileRegistry.abi.json**: Contract ABI

### Main Application
- **frontend/src/App.js**: Single main component with all functionality
- **frontend/src/App.css**: Basic styling
- **frontend/src/index.js**: React entry point
- **frontend/public/index.html**: HTML template

### Simple Components (all in App.js for simplicity)
- Email authentication section
- Smart Account address display
- IPNS profile update form
- Basic transaction status

## Implementation Requirements

### Phase 1 Infrastructure Requirements
1. **Modern Alchemy Setup**:
   - Guide for account creation with latest Account Kit
   - Gas Manager policy configuration for v4.63.1
   - Vite environment variable setup

2. **Modern Development Environment**:
   - Node.js 18+ with Vite build tool
   - TypeScript support and dependencies
   - Account Kit v4.63.1 package installation

### Phase 2 Frontend Requirements
1. **Account Kit v4.63.1 Integration**:
   - Configure for Polygon Amoy (Chain ID: 80002)
   - Email authentication with modern hooks
   - LightAccount Smart Account integration
   - Gas Manager sponsorship

2. **ProfileRegistry Integration**:
   - Use existing contract at `0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6`
   - TypeScript-safe updateProfile function calls
   - Real-time profile loading and timestamp handling

3. **Modern UserOperation Flow**:
   - Create UserOperations with sendUserOperationAsync
   - Handle Smart Account deployment automatically
   - Show detailed transaction status with hashes

## Environment Variables Required

```env
# Alchemy Configuration
VITE_ALCHEMY_API_KEY=<from_alchemy_dashboard>
VITE_ALCHEMY_GAS_POLICY_ID=<from_gas_manager>

# Contract Configuration
VITE_PROFILE_REGISTRY=0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6
```

## Key Technical Details

### Smart Account Flow
1. User signs in with email → Smart Account address calculated
2. First transaction deploys Smart Account + updates profile
3. Subsequent transactions just update profile
4. All gas costs sponsored by Paymaster

### Simple UserOperation
- Account Kit handles most complexity
- We just need to encode updateProfile calls
- Show "Transaction successful! Gas paid: $0.00"

## Success Criteria

The POC is successful when:
1. User can sign in with email (modern Account Kit flow)
2. User can update IPNS name with TypeScript safety
3. Transaction shows "Gas paid: $0.00" with transaction hash
4. Profile update appears on blockchain with real-time loading
5. Vite dev server runs on localhost:5173

## Execution Order

1. **Generate infrastructure-feature.md** (Vite + TypeScript setup)
2. **Follow modern Alchemy setup guide** (Account Kit v4.63.1)
3. **Configure .env file** (VITE_ environment variables)
4. **Generate frontend-feature.md** (React 18 + TypeScript)
5. **Start development server** (`npm run dev`)
6. **Test modern flow: email auth → IPNS update → verify gasless tx**

## Next Steps

Generate the two feature files in this order:

1. **First**: `/claude/commands/features/infrastructure-feature.md`
2. **Second**: `/claude/commands/features/frontend-feature.md`

Keep everything simple and focused on the core gasless transaction demonstration.