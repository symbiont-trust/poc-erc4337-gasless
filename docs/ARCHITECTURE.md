# Architecture Overview

## ERC-4337 Account Abstraction Flow

```
User Email → Hidden EOA → Smart Account → UserOperation → Bundler → EntryPoint → ProfileRegistry
```

### Components

1. **User Interface** (React App)
   - Email authentication
   - IPNS profile form
   - Transaction status

2. **Account Kit** (Alchemy SDK)
   - Hidden EOA management
   - Smart Account address calculation
   - UserOperation creation

3. **Gas Manager** (Alchemy Paymaster)
   - Transaction sponsorship
   - Policy enforcement
   - Gas cost coverage

4. **Bundler** (Alchemy Rundler)
   - UserOperation batching
   - EntryPoint submission
   - MEV protection

5. **EntryPoint Contract** (ERC-4337 Standard)
   - Smart Account deployment
   - Transaction execution
   - Gas payment handling

6. **ProfileRegistry Contract** (Custom)
   - IPNS name storage
   - Timestamp validation
   - Profile updates

## Smart Account Lifecycle

### First Transaction
1. User signs UserOperation with hidden EOA
2. UserOperation includes initCode for Smart Account deployment
3. EntryPoint deploys Smart Account and executes profile update
4. Gas sponsored by Paymaster

### Subsequent Transactions
1. User signs UserOperation with hidden EOA
2. UserOperation targets existing Smart Account
3. EntryPoint executes profile update directly
4. Gas sponsored by Paymaster

## Key Benefits

- **Gasless UX**: Users never pay transaction fees
- **No Wallet**: Email authentication only
- **Instant Onboarding**: Smart Account address available immediately
- **Web2 Feel**: Familiar email-based sign-in flow