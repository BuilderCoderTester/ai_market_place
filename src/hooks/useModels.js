import { useState, useCallback } from 'react';
import { ethers } from 'ethers';

export function useModels(contract, account) {
  const [models, setModels] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [balance, setBalance] = useState("0");

  const fetchBalance = useCallback(async () => {
    if (!contract || !account) return;
    try {
      const bal = await contract.balances(account);
      setBalance(ethers.formatEther(bal));
    } catch (error) {
      console.error("Failed to load balance:", error);
    }
  }, [contract, account]);

  const loadModels = useCallback(async () => {
    if (!contract || !account) return;
    
    setIsLoading(true);
    try {
      const count = await contract.getModelCount();
      const loaded = [];

      for (let i = 1; i <= Number(count); i++) {
        try {
          const [cid, creator, price, usage, avgRating] = await contract.getModel(i);
          const [hasAccess, hasRated] = await Promise.all([
            contract.checkAccess(i, account),
            contract.hasRated(i, account)
          ]);

          loaded.push({
            id: i,
            cid,
            creator,
            price: ethers.formatEther(price),
            usage: usage.toString(),
            avgRating: Number(avgRating),
            userHasAccess: hasAccess,
            userHasRated: hasRated
          });
        } catch (err) {
          console.error(`Failed to load model ${i}:`, err);
        }
      }

      setModels(loaded);
      await fetchBalance();
    } catch (error) {
      console.error("Failed to load models:", error);
    } finally {
      setIsLoading(false);
    }
  }, [contract, account, fetchBalance]);

  const registerModel = useCallback(async (cid, price) => {
    const tx = await contract.registerModel(cid, ethers.parseEther(price));
    await tx.wait();
    await loadModels();
  }, [contract, loadModels]);

  const purchaseModel = useCallback(async (id, price) => {
    const tx = await contract.purchaseModel(id, { value: ethers.parseEther(price) });
    await tx.wait();
    await loadModels();
  }, [contract, loadModels]);

  const updatePrice = useCallback(async (id, newPrice) => {
    const tx = await contract.updatePrice(id, ethers.parseEther(newPrice));
    await tx.wait();
    await loadModels();
  }, [contract, loadModels]);

  const removeModel = useCallback(async (id) => {
    const tx = await contract.removeModel(id);
    await tx.wait();
    await loadModels();
  }, [contract, loadModels]);

  const rateModel = useCallback(async (id, rating) => {
    const tx = await contract.rateModel(id, rating);
    await tx.wait();
    await loadModels();
  }, [contract, loadModels]);

  const logInference = useCallback(async (id) => {
    const tx = await contract.logInference(id);
    await tx.wait();
    await loadModels();
  }, [contract, loadModels]);

  const checkAccess = useCallback(async (id) => {
    return await contract.checkAccess(id, account);
  }, [contract, account]);

  const withdraw = useCallback(async () => {
    const tx = await contract.withdraw();
    await tx.wait();
    await fetchBalance();
  }, [contract, fetchBalance]);

  return {
    models,
    isLoading,
    balance,
    loadModels,
    registerModel,
    purchaseModel,
    updatePrice,
    removeModel,
    rateModel,
    logInference,
    checkAccess,
    withdraw,
    refresh: loadModels
  };
}