# Infrastructure Setup Feature

This feature sets up the basic infrastructure for the ERC-4337 Gasless IPNS Profile POC.

## Directory Structure

The project uses the following structure:

```
frontend/                    # React + TypeScript + Vite app
├── src/
│   ├── App.tsx             # Main application component
│   ├── App.css             # Styling
│   ├── main.tsx            # React entry point
│   ├── vite-env.d.ts       # Vite TypeScript definitions
│   └── ProfileRegistry.abi.json  # Contract ABI
├── public/
├── package.json            # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── tsconfig.app.json       # App-specific TypeScript config
├── tsconfig.node.json      # Node-specific TypeScript config
├── vite.config.ts          # Vite configuration
└── .env                    # Environment variables
```

## Environment Configuration

### Create frontend/.env

Create the environment file with the correct Vite variables:

```env
# Alchemy Configuration
VITE_ALCHEMY_API_KEY=your_alchemy_api_key_here

# Gas Manager Policy ID
VITE_ALCHEMY_GAS_POLICY_ID=your_policy_id_here

# ProfileRegistry Contract Address (already deployed)
VITE_PROFILE_REGISTRY=0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6
```

## Alchemy Setup Guide

### Getting Alchemy Credentials

1. **Create Alchemy Account**:
   - Go to https://alchemy.com and sign up
   - Verify your email address

2. **Create New App**:
   - Click 'Create App' in dashboard
   - Name: 'ERC4337-IPNS-POC'
   - Chain: Polygon
   - Network: Polygon Amoy (testnet)

3. **Get API Key**:
   - Go to your app dashboard
   - Navigate to 'Keys' section
   - Copy the API Key for VITE_ALCHEMY_API_KEY

4. **Enable Account Abstraction**:
   - In your app, go to 'Account Abstraction'
   - Enable 'Account Kit'
   - Enable 'Gas Manager'

5. **Create Gas Manager Policy**:
   - Go to Gas Manager section
   - Click 'Create Policy'
   - Name: 'IPNS-Profile-Updates'
   - Spending limit: $5 USD
   - Allowed contracts: `0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6`
   - Copy the Policy ID for VITE_ALCHEMY_GAS_POLICY_ID

## Quick Start Commands

```bash
# Install dependencies
cd frontend
npm install

# Start development server
npm run dev

# Open browser to http://localhost:5173
```

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_ALCHEMY_API_KEY` | Your Alchemy API key | `alch_xyz123...` |
| `VITE_ALCHEMY_GAS_POLICY_ID` | Gas Manager Policy ID | `policy_abc123...` |
| `VITE_PROFILE_REGISTRY` | ProfileRegistry contract address | `0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6` |

## Tech Stack Details

- **Build Tool**: Vite (fast development server)
- **Framework**: React 18 + TypeScript
- **Account Abstraction**: Alchemy Account Kit v4.63.1
- **Blockchain Client**: Viem v2.21.0
- **Network**: Polygon Amoy testnet (Chain ID: 80002)
- **Port**: localhost:5173 (Vite default)

## Summary

This infrastructure setup provides the foundation for a working ERC-4337 gasless transaction POC using:

1. **Modern Build Tools**: Vite for fast development
2. **TypeScript**: Full type safety
3. **Latest Dependencies**: Account Kit v4.63.1 with modern hooks
4. **Correct Environment**: Vite-compatible environment variables
5. **Simplified Setup**: Direct npm commands, no shell scripts needed

The infrastructure matches the actual working implementation.