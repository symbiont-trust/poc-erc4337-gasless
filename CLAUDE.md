# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **completed** POC showcasing ERC-4337 account abstraction with sponsored (gasless) transactions using Alchemy's infrastructure. The project is fully functional with a React + TypeScript frontend.

## Current Implementation

This ERC-4337 implementation includes:

- **Frontend Application**: React 18 + TypeScript + Vite with Account Kit v4.63.1
- **Smart Account**: Alchemy LightAccount with automatic deployment
- **Gas Sponsorship**: Alchemy Gas Manager with policy-based sponsorship
- **ProfileRegistry Contract**: Already deployed on Polygon Amoy at `0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6`

## Development Framework

The project uses:
- **Frontend**: Vite + React 18 + TypeScript for fast development
- **Account Abstraction**: Alchemy Account Kit v4.63.1 with modern hooks
- **Blockchain Client**: Viem v2.21.0 for type-safe blockchain interactions
- **Network**: Polygon Amoy testnet (Chain ID: 80002)

## Key ERC-4337 Components (Already Implemented)

The working POC includes:
- **Alchemy LightAccount**: Smart contract wallet with CREATE2 deployment
- **Account Kit Hooks**: `useAccount`, `useAuthenticate`, `useSendUserOperation`
- **Gas Manager**: Alchemy's paymaster sponsoring all transactions
- **UserOperations**: Created automatically via `sendUserOperationAsync`

## Working Features

The POC currently supports:
- **Email Authentication**: No wallet needed, uses Account Kit auth
- **Gasless Transactions**: All gas costs sponsored by Alchemy Gas Manager
- **Real-time Profile Loading**: Reads current IPNS data from blockchain
- **Smart Account Management**: Automatic deployment on first transaction
- **TypeScript Safety**: Full type checking with Viem and Account Kit

## Environment Setup

```bash
cd frontend
npm install
npm run dev
# Opens on localhost:5173
```

Required environment variables (frontend/.env):
```env
VITE_ALCHEMY_API_KEY=your_api_key
VITE_ALCHEMY_GAS_POLICY_ID=your_policy_id
VITE_PROFILE_REGISTRY=0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6
```