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
    chain: polygonAmoy,
    transport: http()
  });

  // Load current profile from contract
  const loadProfile = async () => {
    if (!address || !PROFILE_REGISTRY_ADDRESS) return;

    setIsLoadingProfile(true);
    try {
      const result = await publicClient.readContract({
        address: PROFILE_REGISTRY_ADDRESS,
        abi: ProfileRegistryABI,
        functionName: 'profiles',
        args: [address],
      }) as [string, bigint];

      console.log('Profile data from contract:', result);

      if (result[0]) { // If ipnsName exists
        setCurrentProfile({
          ipnsName: result[0],
          lastUpdated: result[1]
        });
      } else {
        setCurrentProfile(null);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      setCurrentProfile(null);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  // Load profile when address changes
  useEffect(() => {
    if (address && isConnected) {
      loadProfile();
    }
  }, [address, isConnected]);

  // Handle email sign in
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsSigningIn(true);
    setStatus('Signing in...');

    try {
      await authenticate({
        type: 'email',
        email: email,
      });
      setStatus('Signing in!');
    } catch (error) {
      console.error('Sign in error:', error);
      setStatus('Error signing in. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  // Handle IPNS profile update
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipnsName || !address) return;

    // Validate required variables
    if (!PROFILE_REGISTRY_ADDRESS) {
      setStatus('Error: Profile Registry contract address not set');
      return;
    }

    if (!client) {
      setStatus('Error: Smart account client not available');
      return;
    }

    setStatus('Updating profile (gasless)...');
    console.log('Smart Account:', address);
    console.log('Profile Registry:', PROFILE_REGISTRY_ADDRESS);
    console.log('IPNS Name:', ipnsName);

    try {
      // Encode the updateProfile function call
      const callData = encodeFunctionData({
        abi: ProfileRegistryABI,
        functionName: 'updateProfile',
        args: [ipnsName, BigInt(Date.now())],
      });

      console.log('Encoded call data:', callData);

      // Send the gasless transaction with explicit value
      const result = await sendUserOperationAsync({
        uo: {
          target: PROFILE_REGISTRY_ADDRESS,
          data: callData,
          value: 0n, // Explicitly set value to 0
        },
      });

      console.log('Transaction result:', result);

      // Verify the transaction was successful
      if (result?.hash) {
        setStatus(`Success! Transaction: ${result.hash.slice(0, 10)}... Gas paid: $0.00`);
      } else {
        setStatus('Success! Gas paid: $0.00');
      }

      setIpnsName(''); // Clear the input

      // Reload profile to show updated data
      setTimeout(() => {
        loadProfile();
      }, 2000); // Wait 2 seconds for blockchain to update
    } catch (error) {
      console.error('Update error:', error);
      setStatus(`Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`);
    }
  };

  // Not signed in view
  if (!isConnected) {
    return (
      <div className="container">
        <h1>ERC-4337 Gasless IPNS Profile POC</h1>
        <p className="subtitle">Update your IPNS profile without paying gas!</p>
        
        <form onSubmit={handleSignIn} className="auth-form">
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={isSigningIn}
          />
          <button type="submit" disabled={isSigningIn}>
            {isSigningIn ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {status && <div className="status">{status}</div>}

        <div className="info">
          <p>Network: Polygon Amoy Testnet</p>
          <p>Contract: {PROFILE_REGISTRY_ADDRESS}</p>
        </div>
      </div>
    );
  }

  // Signed in view
  return (
    <div className="container">
      <h1>ERC-4337 Gasless IPNS Profile POC</h1>
      <p className="subtitle">Your Smart Account is ready!</p>

      <div className="account-info">
        <strong>Smart Account:</strong> {address}
        <button
          onClick={() => navigator.clipboard.writeText(address || '')}
          style={{ marginLeft: '10px', padding: '2px 8px', fontSize: '12px' }}
        >
          Copy
        </button>
      </div>

      {/* Current Profile Display */}
      <div className="profile-info">
        <h3>Current Profile</h3>
        {isLoadingProfile ? (
          <p>Loading profile...</p>
        ) : currentProfile ? (
          <div>
            <p><strong>IPNS Name:</strong> {currentProfile.ipnsName}</p>
            <p><strong>Last Updated:</strong> {new Date(Number(currentProfile.lastUpdated)).toLocaleString()}</p>
          </div>
        ) : (
          <p>No profile set yet</p>
        )}
      </div>

      <form onSubmit={handleUpdateProfile} className="update-form">
        <input
          type="text"
          placeholder="Enter IPNS name (e.g., QmYwAPJ...)"
          value={ipnsName}
          onChange={(e) => setIpnsName(e.target.value)}
          required
          disabled={isSendingUserOperation}
        />
        <button type="submit" disabled={isSendingUserOperation}>
          {isSendingUserOperation ? 'Updating (gasless)...' : 'Update Profile'}
        </button>
      </form>

      {status && <div className="status">{status}</div>}

      <div className="info">
        <p>✨ All transactions are gasless!</p>
        <p>Network: Polygon Amoy Testnet</p>
      </div>
    </div>
  );
}

export default App;