import { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';
import { CONTRACT_ABI, CONTRACT_ADDRESS } from '../utils/constants';

export function useContract() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      throw new Error("MetaMask not installed");
    }

    setIsConnecting(true);
    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      
      // Request account access
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      
      if (accounts.length === 0) {
        throw new Error("No accounts found");
      }
      
      const signer = await browserProvider.getSigner();
      const userAddress = await signer.getAddress();
      
      const marketplaceContract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      setProvider(browserProvider);
      setAccount(userAddress);
      setContract(marketplaceContract);
      
      return { account: userAddress, contract: marketplaceContract };
    } catch (error) {
      console.error("Connection error:", error);
      throw error;
    } finally {
      setIsConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setContract(null);
    setProvider(null);
  }, []);

  // Listen for account changes
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        // User disconnected all accounts
        disconnect();
      } else if (accounts[0] !== account) {
        // Account switched - reload to ensure clean state
        window.location.reload();
      }
    };

    const handleChainChanged = () => {
      // Chain changed - reload to ensure clean state
      window.location.reload();
    };

    // Subscribe to events
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    // Check if already connected on mount
    const checkConnection = async () => {
      try {
        const browserProvider = new ethers.BrowserProvider(window.ethereum);
        const accounts = await browserProvider.send("eth_accounts", []);
        
        if (accounts.length > 0 && !account) {
          // Auto-connect if previously connected
          const signer = await browserProvider.getSigner();
          const userAddress = await signer.getAddress();
          
          const marketplaceContract = new ethers.Contract(
            CONTRACT_ADDRESS,
            CONTRACT_ABI,
            signer
          );

          setProvider(browserProvider);
          setAccount(userAddress);
          setContract(marketplaceContract);
        }
      } catch (error) {
        console.error("Auto-connect error:", error);
      }
    };

    checkConnection();

    // Cleanup
    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [account, disconnect]);

  return {
    account,
    contract,
    provider,
    isConnecting,
    connect,
    disconnect,
    isConnected: !!account
  };
}