import { useEffect, useCallback, useState } from 'react';
import './App.css';

// Hooks
import { useContract } from './hooks/useContract';
import { useModels } from './hooks/useModels';
import { useToast } from './hooks/useToast';

// Utils
import { parseError } from './utils/errorHandler';
// No need to import Pinata utils here anymore - CreatorPanel handles it

// Components
import Toast from './components/ui/Toast';
import Header from './components/layouts/Header';
import EntrySection from './components/sections/EntrySection';
import CreatorPanel from './components/sections/CreatorPanel';
import BuyerPanel from './components/sections/BuyerPanel';
import InferenceModal from './components/modals/InferenceModal';

function App() {
  const [userRole, setUserRole] = useState(null);
  const [selectedModel, setSelectedModel] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { toast, notify, dismissToast } = useToast();
  const { account, contract, connect, isConnecting } = useContract();
  
  const {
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
    withdraw
  } = useModels(contract, account);

  // Load models when connected
  useEffect(() => {
    if (contract) loadModels();
  }, [contract, loadModels]);

  // Handle account changes
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", () => window.location.reload());
    }
  }, []);
  useEffect(() => {
  if (contract && account) {
    loadModels();
  }
}, [contract, account, loadModels]); // Add account dependency

  const handleSelectRole = useCallback(async (role) => {
    setUserRole(role);
    if (!account) {
      try {
        await connect();
        notify("Wallet connected", "success");
      } catch (error) {
        notify(error.message, "error");
      }
    }
  }, [account, connect, notify]);

  const handleBack = useCallback(() => {
    setUserRole(null);
    setSelectedModel(null);
    setIsModalOpen(false);
  }, []);

  const handleUseModel = useCallback((model) => {
    setSelectedModel(model);
    setIsModalOpen(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedModel(null);
  }, []);

  // Blockchain registration only - CreatorPanel handles Pinata upload
  const handleRegister = useCallback(async (cid, price) => {
    if (!cid || !price || parseFloat(price) <= 0) {
      notify("Valid CID and price required", "error");
      return;
    }
    
    // CID validation (should start with Qm and be at least 46 chars)
    if (!cid.startsWith("Qm") || cid.length < 46) {
      notify("Invalid CID format", "error");
      return;
    }
    
    try {
      await registerModel(cid, price);
      notify("Model registered successfully!", "success");
    } catch (error) {
      notify("Registration failed: " + parseError(error), "error");
    }
  }, [registerModel, notify]);

  // Wrapped actions with error handling
  const wrapAction = useCallback((action) => async (...args) => {
    try {
      await action(...args);
    } catch (error) {
      notify(parseError(error), "error");
    }
  }, [notify]);

  const handleCheckAccess = useCallback(async (id) => {
    try {
      const hasAccess = await checkAccess(id);
      notify(
        hasAccess ? "✓ Access confirmed" : "✕ No access — purchase required",
        hasAccess ? "success" : "error"
      );
    } catch (error) {
      notify(parseError(error), "error");
    }
  }, [checkAccess, notify]);

  const handleWithdraw = useCallback(async () => {
    if (parseFloat(balance) <= 0) {
      notify("No balance to withdraw", "error");
      return;
    }
    try {
      await withdraw();
      notify(`Withdrew ${balance} ETH!`, "success");
    } catch (error) {
      notify(parseError(error), "error");
    }
  }, [balance, withdraw, notify]);

  // Entry screen
  if (!userRole) {
    return (
      <>
        <div className="noise" />
        <div className="glow-orb orb1" />
        <div className="glow-orb orb2" />
        <EntrySection onSelectRole={handleSelectRole} />
        {toast && <Toast {...toast} onClose={dismissToast} />}
      </>
    );
  }

  return (
    <>
      <div className="noise" />
      <div className="glow-orb orb1" />
      <div className="glow-orb orb2" />

      <div className="app">
        <Header
          userRole={userRole}
          account={account}
          balance={balance}
          isLoading={isConnecting || isLoading}
          onBack={handleBack}
          onConnect={connect}
          onWithdraw={handleWithdraw}
        />

        {userRole === 'creator' ? (
          <CreatorPanel
            account={account}
            models={models}
            isLoading={isLoading}
            balance={balance}
            onRegister={handleRegister} // Just blockchain registration
            onUpdatePrice={wrapAction(updatePrice)}
            onRemove={wrapAction(removeModel)}
            onPurchase={wrapAction(purchaseModel)}
            onCheckAccess={handleCheckAccess}
            onLogInference={wrapAction(logInference)}
            onRate={wrapAction(rateModel)}
            onUseModel={handleUseModel}
            onWithdraw={handleWithdraw}
            notify={notify} // Pass notify for CreatorPanel to use
          />
        ) : (
          <BuyerPanel
            models={models}
            isLoading={isLoading}
            account={account}
            onPurchase={wrapAction(purchaseModel)}
            onCheckAccess={handleCheckAccess}
            onLogInference={wrapAction(logInference)}
            onRate={wrapAction(rateModel)}
            onUseModel={handleUseModel}
          />
        )}
      </div>

      {isModalOpen && selectedModel && (
        <InferenceModal
          model={selectedModel}
          account={account}
          onClose={handleCloseModal}
          onNotify={notify}
        />
      )}

      {toast && <Toast {...toast} onClose={dismissToast} />}
    </>
  );
}

export default App;