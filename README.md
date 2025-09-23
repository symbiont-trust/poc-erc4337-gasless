# POC ERC-4337 Gasless IPNS Profile Updates

A proof-of-concept demonstrating gasless transactions using ERC-4337 Account Abstraction on Polygon Amoy testnet.

## Features

- **Gasless Transactions**: Users pay $0.00 for profile updates
- **Email Authentication**: No crypto wallet required
- **Smart Account**: Automatically deployed on first transaction using Alchemy's LightAccount
- **IPNS Profile Updates**: Update your IPNS name on the blockchain
- **Real-time Profile Loading**: View current and historical profile data
- **TypeScript Support**: Full type safety with React 18

## Quick Start

1. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```

2. Configure environment variables:
   ```bash
   # Create .env file in frontend/ directory with:
   VITE_ALCHEMY_API_KEY=your_alchemy_api_key
   VITE_ALCHEMY_GAS_POLICY_ID=your_policy_id
   VITE_PROFILE_REGISTRY=0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:5173 and test the gasless flow

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Account Abstraction**: Alchemy Account Kit (@account-kit/react v4.63.1)
- **Blockchain**: Polygon Amoy testnet (Chain ID: 80002)
- **Smart Contract**: ProfileRegistry at `0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6`
- **Smart Account**: Alchemy LightAccount with ERC-4337 UserOperations
- **Blockchain Client**: Viem v2.21.0

## How It Works

1. User signs in with email (no wallet needed)
2. Smart Account address is calculated using CREATE2
3. User updates IPNS profile name
4. Frontend creates a UserOperation
5. Alchemy Gas Manager sponsors the transaction
6. Smart Account deploys (if first transaction) and updates profile
7. User sees "Transaction successful! Gas paid: $0.00"

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)

## Contract Details

- **Network**: Polygon Amoy Testnet
- **Contract**: ProfileRegistry
- **Address**: `0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6`
- **Explorer**: https://amoy.polygonscan.com/address/0x9CdB446ac3e46a7ed177e8c12b84Bd53C27e72a6