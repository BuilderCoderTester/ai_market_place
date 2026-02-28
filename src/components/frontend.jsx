import { useState, useEffect } from "react";
import { ethers } from "ethers";
import "./App.css";

// ==========================================
// FIXED: Constants - consistent naming and added missing ones
// ==========================================
const CONTRACT_ADDRESS = "0x45d75Bb6E330F5bEcA0d885e72723C543E5C55Ba";
const API_SERVER_URL = "http://localhost:5000"; // Adjust to your backend URL

const CONTRACT_ABI = [
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_initialFeePercent",
                "type": "uint256"
            }
        ],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "inputs": [],
        "name": "AlreadyFulfilled",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "AlreadyPurchased",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "AlreadyRated",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "emergencyWithdraw",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "FeeTooHigh",
        "type": "error"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_requestId",
                "type": "uint256"
            },
            {
                "internalType": "string",
                "name": "_outputCID",
                "type": "string"
            },
            {
                "internalType": "bytes32",
                "name": "_outputHash",
                "type": "bytes32"
            }
        ],
        "name": "fulfillInference",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "IncorrectPayment",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "InferenceNotFound",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "InvalidInput",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "InvalidPrice",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "InvalidRating",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "ModelNotFound",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "NoAccess",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "NoBalance",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "NotCreator",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "NotOracle",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "NotOwner",
        "type": "error"
    },
    {
        "inputs": [],
        "name": "TransferFailed",
        "type": "error"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "newFee",
                "type": "uint256"
            }
        ],
        "name": "InferenceFeeUpdated",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "requestId",
                "type": "uint256"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "outputCID",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "bytes32",
                "name": "outputHash",
                "type": "bytes32"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "processingTime",
                "type": "uint256"
            }
        ],
        "name": "InferenceFulfilled",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "user",
                "type": "address"
            }
        ],
        "name": "InferenceLogged",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "requestId",
                "type": "uint256"
            },
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "user",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "inputHash",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "payment",
                "type": "uint256"
            }
        ],
        "name": "InferenceRequested",
        "type": "event"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            }
        ],
        "name": "logInference",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "buyer",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "amount",
                "type": "uint256"
            }
        ],
        "name": "ModelPurchased",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            },
            {
                "indexed": true,
                "internalType": "address",
                "name": "creator",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "string",
                "name": "cid",
                "type": "string"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "price",
                "type": "uint256"
            }
        ],
        "name": "ModelRegistered",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            }
        ],
        "name": "ModelRemoved",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "address",
                "name": "newOracle",
                "type": "address"
            }
        ],
        "name": "OracleUpdated",
        "type": "event"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "newPrice",
                "type": "uint256"
            }
        ],
        "name": "PriceUpdated",
        "type": "event"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            }
        ],
        "name": "purchaseModel",
        "outputs": [],
        "stateMutability": "payable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            },
            {
                "internalType": "uint8",
                "name": "_rating",
                "type": "uint8"
            }
        ],
        "name": "rateModel",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "string",
                "name": "_cid",
                "type": "string"
            },
            {
                "internalType": "uint256",
                "name": "_price",
                "type": "uint256"
            }
        ],
        "name": "registerModel",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            }
        ],
        "name": "removeModel",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            },
            {
                "internalType": "string",
                "name": "_inputHash",
                "type": "string"
            }
        ],
        "name": "requestInference",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "requestId",
                "type": "uint256"
            }
        ],
        "stateMutability": "payable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_fee",
                "type": "uint256"
            }
        ],
        "name": "setInferenceFee",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "_oracle",
                "type": "address"
            }
        ],
        "name": "setOracle",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_fee",
                "type": "uint256"
            }
        ],
        "name": "setPlatformFee",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "_newPrice",
                "type": "uint256"
            }
        ],
        "name": "updatePrice",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "withdraw",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "anonymous": false,
        "inputs": [
            {
                "indexed": true,
                "internalType": "address",
                "name": "user",
                "type": "address"
            },
            {
                "indexed": false,
                "internalType": "uint256",
                "name": "amount",
                "type": "uint256"
            }
        ],
        "name": "Withdraw",
        "type": "event"
    },
    {
        "stateMutability": "payable",
        "type": "receive"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "name": "balances",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "_user",
                "type": "address"
            }
        ],
        "name": "checkAccess",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_requestId",
                "type": "uint256"
            }
        ],
        "name": "getInferenceDetails",
        "outputs": [
            {
                "components": [
                    {
                        "internalType": "uint256",
                        "name": "requestId",
                        "type": "uint256"
                    },
                    {
                        "internalType": "uint256",
                        "name": "modelId",
                        "type": "uint256"
                    },
                    {
                        "internalType": "address",
                        "name": "user",
                        "type": "address"
                    },
                    {
                        "internalType": "string",
                        "name": "inputHash",
                        "type": "string"
                    },
                    {
                        "internalType": "string",
                        "name": "outputCID",
                        "type": "string"
                    },
                    {
                        "internalType": "bytes32",
                        "name": "outputHash",
                        "type": "bytes32"
                    },
                    {
                        "internalType": "bool",
                        "name": "isFulfilled",
                        "type": "bool"
                    },
                    {
                        "internalType": "uint256",
                        "name": "timestamp",
                        "type": "uint256"
                    },
                    {
                        "internalType": "uint256",
                        "name": "payment",
                        "type": "uint256"
                    }
                ],
                "internalType": "struct Solution.InferenceRequest",
                "name": "",
                "type": "tuple"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_requestId",
                "type": "uint256"
            }
        ],
        "name": "getInferenceStatus",
        "outputs": [
            {
                "internalType": "bool",
                "name": "exists",
                "type": "bool"
            },
            {
                "internalType": "bool",
                "name": "isFulfilled",
                "type": "bool"
            },
            {
                "internalType": "string",
                "name": "outputCID",
                "type": "string"
            },
            {
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "user",
                "type": "address"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            }
        ],
        "name": "getModel",
        "outputs": [
            {
                "internalType": "string",
                "name": "cid",
                "type": "string"
            },
            {
                "internalType": "address",
                "name": "creator",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "price",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "usageCount",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "averageRating",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "getModelCount",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_modelId",
                "type": "uint256"
            }
        ],
        "name": "getModelInferenceHistory",
        "outputs": [
            {
                "internalType": "uint256[]",
                "name": "",
                "type": "uint256[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "_user",
                "type": "address"
            }
        ],
        "name": "getUserInferenceHistory",
        "outputs": [
            {
                "internalType": "uint256[]",
                "name": "",
                "type": "uint256[]"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "name": "hasAccess",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "name": "hasRated",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "inferenceCounter",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "inferenceFee",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "inferenceRequests",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "requestId",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "modelId",
                "type": "uint256"
            },
            {
                "internalType": "address",
                "name": "user",
                "type": "address"
            },
            {
                "internalType": "string",
                "name": "inputHash",
                "type": "string"
            },
            {
                "internalType": "string",
                "name": "outputCID",
                "type": "string"
            },
            {
                "internalType": "bytes32",
                "name": "outputHash",
                "type": "bytes32"
            },
            {
                "internalType": "bool",
                "name": "isFulfilled",
                "type": "bool"
            },
            {
                "internalType": "uint256",
                "name": "timestamp",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "payment",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "isOracleSet",
        "outputs": [
            {
                "internalType": "bool",
                "name": "",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "modelInferenceHistory",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "models",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "model_id",
                "type": "uint256"
            },
            {
                "internalType": "string",
                "name": "model_cid",
                "type": "string"
            },
            {
                "internalType": "address",
                "name": "model_creator",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "model_price",
                "type": "uint256"
            },
            {
                "internalType": "uint256",
                "name": "model_usageCount",
                "type": "uint256"
            },
            {
                "internalType": "bool",
                "name": "is_model_exists",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "oracleAddress",
        "outputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "platformFeePercent",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "platformOwner",
        "outputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "ratingCount",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "totalRatings",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "address",
                "name": "",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "userInferenceHistory",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];

// ==========================================
// FIXED: Added missing hashText utility function
// ==========================================
const hashText = (text) => {
  return ethers.keccak256(ethers.toUtf8Bytes(text));
};

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]); // FIXED: Added onClose to dependency array
  
  const icon = type === "success" ? "✓" : type === "error" ? "✕" : "ℹ";
  const color = type === "success" ? "#34d399" : type === "error" ? "#f87171" : "#6366f1";
  
  return (
    <div className="toast">
      <span style={{ color, fontWeight: 700, fontSize: 16 }}>{icon}</span>
      <span style={{ color: "#e8e8f0" }}>{message}</span>
    </div>
  );
}

function StarRating({ rating, onRate, hasAccess, hasRated, loading }) {
  const [hover, setHover] = useState(0);
  
  if (!hasAccess || hasRated) {
    return (
      <div className="star-rating disabled">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rating ? "filled" : "empty"}>★</span>
        ))}
        <span className="rating-text">{hasRated ? "Rated" : "Buy to rate"}</span>
      </div>
    );
  }

  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          className={star <= (hover || rating) ? "filled" : "empty"}
          onClick={() => onRate(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          disabled={loading}
        >
          ★
        </button>
      ))}
    </div>
  );
}

// ==========================================
// INFERENCE MODAL COMPONENT
// ==========================================
function InferenceModal({ model, account, contract, onClose, notify }) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [requestId, setRequestId] = useState(null);
  const [status, setStatus] = useState("idle"); // idle, requesting, processing, completed, error

  // FIXED: Guard against null contract/account
  if (!contract || !account) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Connection Required</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <p>Please connect your wallet first.</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (!inputText.trim()) {
      notify("Please enter some text", "error");
      return;
    }

    setLoading(true);
    setStatus("requesting");

    try {
      // Step 1: Get inference fee from contract
      const fee = await contract.inferenceFee();
      
      // Step 2: Hash the input text
      const inputHash = hashText(inputText);
      
      // Step 3: Call contract to request inference (pay fee)
      notify("Sending transaction to blockchain...", "info");
      const tx = await contract.requestInference(model.id, inputHash, { value: fee });
      const receipt = await tx.wait();
      
      // Step 4: Extract requestId from event
      const event = receipt.logs.find(
        log => log.fragment?.name === "InferenceRequested"
      );
      const reqId = event?.args?.requestId?.toString();
      setRequestId(reqId);
      setStatus("processing");
      
      notify(`Request #${reqId} submitted. Processing...`, "success");
      
      // Step 5: Poll for completion
      pollForResult(reqId);
      
    } catch (error) {
      console.error("Inference request failed:", error);
      notify("Failed: " + (error.reason || error.message), "error");
      setStatus("error");
      setLoading(false);
    }
  };

  const pollForResult = async (reqId) => {
    const maxAttempts = 30; // 30 seconds max
    let attempts = 0;
    
    const interval = setInterval(async () => {
      attempts++;
      
      try {
        // Check blockchain status
        const statusResult = await contract.getInferenceStatus(reqId);
        
        if (statusResult.isFulfilled) {
          clearInterval(interval);
          
          // Fetch result from IPFS via Python server
          try {
            const response = await fetch(`${API_SERVER_URL}/result/${reqId}`);
            if (response.ok) {
              const data = await response.json();
              setResult(data);
              setStatus("completed");
              notify("Inference completed!", "success");
            } else {
              // Fallback: show CID
              setResult({ 
                cid: statusResult.outputCID, 
                note: "View result on IPFS" 
              });
              setStatus("completed");
            }
          } catch (fetchError) {
            // Fallback if API server is down
            setResult({ 
              cid: statusResult.outputCID, 
              note: "View result on IPFS" 
            });
            setStatus("completed");
          }
          setLoading(false);
          return;
        }
        
        if (attempts >= maxAttempts) {
          clearInterval(interval);
          notify("Processing timeout. Check status later.", "error");
          setStatus("error");
          setLoading(false);
        }
        
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 1000); // Check every second
    
    // FIXED: Cleanup interval on component unmount
    return () => clearInterval(interval);
  };

  // Direct API call for testing (bypasses blockchain for free tier)
  const handleDirectInference = async () => {
    if (!inputText.trim()) {
      notify("Please enter some text", "error");
      return;
    }
    
    setLoading(true);
    setStatus("processing");
    
    try {
      const response = await fetch(`${API_SERVER_URL}/embed`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: inputText,
          model_id: model.id,
          user_address: account
        })
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || "API error");
      }
      
      const data = await response.json();
      setResult(data);
      setStatus("completed");
      notify("Direct inference completed!", "success");
      
    } catch (error) {
      notify("API Error: " + error.message, "error");
      setStatus("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Use Model #{model.id}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="model-info-bar">
          <span>Price: {model.price} ETH</span>
          <span>Usage: {model.usage} times</span>
          <span>Rating: {model.avgRating}/5</span>
        </div>

        <div className="inference-form">
          <label>Enter text for embedding:</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your paragraph here for text embedding..."
            rows={6}
            maxLength={10000}
            disabled={loading}
          />
          <div className="char-count">{inputText.length}/10000</div>
        </div>

        <div className="action-buttons">
          <button 
            className="btn btn-primary" 
            onClick={handleSubmit}
            disabled={loading || !inputText.trim()}
          >
            {loading && status === "requesting" ? (
              <><span className="spinner"></span> Confirming...</>
            ) : (
              `Pay & Get Embedding`
            )}
          </button>
          
          {/* For testing without blockchain fees */}
          <button 
            className="btn btn-secondary" 
            onClick={handleDirectInference}
            disabled={loading}
            title="Test mode - bypasses payment"
          >
            Test (Free)
          </button>
        </div>

        {status === "processing" && (
          <div className="status-message processing">
            <div className="spinner"></div>
            <span>Processing your request... (Request #{requestId})</span>
          </div>
        )}

        {result && (
          <div className="result-section">
            <h3>Result (384-dimensional vector):</h3>
            {result.embedding ? (
              <div className="embedding-result">
                <div className="vector-preview">
                  [{result.embedding.slice(0, 5).map(n => n.toFixed(4)).join(", ")} ... 
                  {result.embedding.slice(-3).map(n => n.toFixed(4)).join(", ")}]
                </div>
                <div className="result-meta">
                  <span>Dimension: {result.dimension}</span>
                  <span>Time: {result.processing_time_ms}ms</span>
                </div>
                <button 
                  className="btn btn-small"
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(result.embedding, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `embedding-${Date.now()}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                >
                  Download JSON
                </button>
              </div>
            ) : (
              <div className="ipfs-result">
                <p>Result stored on IPFS:</p>
                <code>{result.cid}</code>
                {/* FIXED: Removed extra space in IPFS URL */}
                <a 
                  href={`https://ipfs.io/ipfs/${result.cid}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-small"
                >
                  View on IPFS
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// UPDATED: ModelCard with Use Button
// ==========================================
function ModelCard({ model, loading, onPurchase, onCheckAccess, onLogInference, onRate, account, isCreator, onUpdatePrice, onRemove, onUseModel }) {
  const usagePct = Math.min(Number(model.usage) * 5, 100);
  
  return (
    <div className="model-card">
      <div className="model-id-badge">MODEL #{model.id}</div>
      <div className="model-price">{model.price}<span>ETH</span></div>
      
      <StarRating 
        rating={model.avgRating} 
        onRate={(r) => onRate(model.id, r)}
        hasAccess={model.userHasAccess}
        hasRated={model.userHasRated}
        loading={loading}
      />
      
      <div className="model-meta">
        <div className="meta-row">
          <span className="meta-key">CID</span>
          <span className="meta-val">{model.cid}</span>
        </div>
        <div className="meta-row">
          <span className="meta-key">Creator</span>
          <span className="meta-val">{model.creator.slice(0, 6)}…{model.creator.slice(-4)}</span>
        </div>
      </div>
      
      <div className="usage-bar-wrap">
        <div className="usage-label">
          <span>Usage</span>
          <span>{model.usage} inferences</span>
        </div>
        <div className="usage-bar-track">
          <div className="usage-bar-fill" style={{ width: `${usagePct}%` }} />
        </div>
      </div>
      
      <div className="card-actions">
        {!isCreator && (
          <>
            <button 
              className="btn btn-buy" 
              onClick={() => onPurchase(model.id, model.price)} 
              disabled={loading || model.userHasAccess}
            >
              {model.userHasAccess ? "Owned" : "Buy"}
            </button>
            
            {/* NEW: Use Model Button - Only for owners */}
            {model.userHasAccess && (
              <button 
                className="btn btn-use" 
                onClick={() => onUseModel(model)}
                disabled={loading}
                title="Get text embedding"
              >
                Use Model
              </button>
            )}
          </>
        )}
        
        <button className="btn btn-check" onClick={() => onCheckAccess(model.id)} disabled={loading}>
          Access
        </button>
        
        <button className="btn btn-log" onClick={() => onLogInference(model.id)} disabled={loading || !model.userHasAccess}>
          Log
        </button>
        
        {isCreator && (
          <>
            <button className="btn btn-edit" onClick={() => onUpdatePrice(model.id)} disabled={loading}>
              Edit
            </button>
            <button className="btn btn-danger" onClick={() => onRemove(model.id)} disabled={loading}>
              Remove
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function EntrySection({ onSelectRole }) {
  return (
    <div className="entry-container">
      <div className="entry-header">
        <div className="logo-icon large">⬡</div>
        <h1 className="entry-title">NeuralMesh</h1>
        <p className="entry-subtitle">Decentralized AI Model Marketplace</p>
      </div>
      
      <div className="entry-cards">
        <div className="entry-card creator" onClick={() => onSelectRole('creator')}>
          <div className="entry-card-icon">⚡</div>
          <h2 className="entry-card-title">Register Model</h2>
          <p className="entry-card-desc">
            Deploy your AI models to the blockchain. Set your price, upload to IPFS, and start earning ETH.
          </p>
          <ul className="entry-features">
            <li>Upload via IPFS</li>
            <li>Set custom pricing</li>
            <li>Earn royalties</li>
          </ul>
          <button className="entry-btn creator-btn">
            I'm a Creator →
          </button>
        </div>

        <div className="entry-card buyer" onClick={() => onSelectRole('buyer')}>
          <div className="entry-card-icon">🛒</div>
          <h2 className="entry-card-title">Purchase Model</h2>
          <p className="entry-card-desc">
            Browse and buy AI models from top creators. Get instant access and start using powerful ML models.
          </p>
          <ul className="entry-features">
            <li>Browse marketplace</li>
            <li>Instant access</li>
            <li>Pay per use</li>
          </ul>
          <button className="entry-btn buyer-btn">
            I'm a Buyer →
          </button>
        </div>
      </div>

      <div className="entry-footer">
        <p>Connect your wallet to get started</p>
      </div>
    </div>
  );
}

function App() {
  const [userRole, setUserRole] = useState(null);
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [models, setModels] = useState([]);
  const [cid, setCid] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [modelName, setModelName] = useState("");
  const [modelDescription, setModelDescription] = useState("");
  const [modelAccuracy, setModelAccuracy] = useState("");
  const [toast, setToast] = useState(null);
  const [balance, setBalance] = useState("0");
  const [editingModel, setEditingModel] = useState(null);
  const [newPrice, setNewPrice] = useState("");
  
  // NEW: Inference modal state
  const [selectedModel, setSelectedModel] = useState(null);
  const [showInferenceModal, setShowInferenceModal] = useState(false);

  const notify = (message, type = "info") => setToast({ message, type });

  const connectWallet = async () => {
    if (!window.ethereum) { 
      notify("Install MetaMask to continue", "error"); 
      return; 
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();
      // FIXED: Use correct constant names
      const marketplaceContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      setAccount(userAddress);
      setContract(marketplaceContract);
      notify("Wallet connected", "success");
    } catch (error) {
      notify("Connection failed: " + error.message, "error");
    }
  };

  const getErrorMessage = (error) => {
    if (error?.reason) return error.reason;
    if (error?.message?.includes("AlreadyPurchased")) return "You already own this model";
    if (error?.message?.includes("AlreadyRated")) return "You already rated this model";
    if (error?.message?.includes("NoAccess")) return "Purchase required";
    if (error?.message?.includes("NotCreator")) return "Only creator can perform this action";
    if (error?.message?.includes("InvalidPrice")) return "Price must be greater than 0";
    if (error?.message?.includes("IncorrectPayment")) return "Incorrect ETH amount";
    return error?.message || "Transaction failed";
  };

  const loadBalance = async () => {
    if (!contract || !account) return;
    try {
      const bal = await contract.balances(account);
      setBalance(ethers.formatEther(bal));
    } catch (error) {
      console.error("Failed to load balance:", error);
    }
  };

  const uploadToIPFS = async () => {
    const metadata = { 
      name: modelName || "Untitled Model", 
      description: modelDescription || "No description", 
      accuracy: modelAccuracy || "N/A" 
    };
    const response = await fetch(`${API_SERVER_URL}/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(metadata)
    });
    if (!response.ok) throw new Error("IPFS upload failed");
    const data = await response.json();
    return data.cid;
  };

  const registerModel = async () => {
    if (!price) { 
      notify("Enter a price in ETH", "error"); 
      return; 
    }
    if (!contract) { 
      notify("Connect wallet first", "error"); 
      return; 
    }
    setLoading(true);
    try {
      let finalCid = cid;
      if (!cid && modelName) finalCid = await uploadToIPFS();
      if (!finalCid) { 
        notify("Enter a CID or fill in model details", "error"); 
        setLoading(false); 
        return; 
      }
      const tx = await contract.registerModel(finalCid, ethers.parseEther(price));
      await tx.wait();
      notify("Model registered successfully!", "success");
      setCid(""); 
      setPrice(""); 
      setModelName(""); 
      setModelDescription(""); 
      setModelAccuracy("");
      loadModels();
    } catch (error) {
      notify("Registration failed: " + getErrorMessage(error), "error");
    } finally { 
      setLoading(false); 
    }
  };

  const loadModels = async () => {
    if (!contract || !account) return;
    setLoading(true);
    try {
      const modelCount = await contract.getModelCount();
      const loadedModels = [];
      for (let i = 1; i <= Number(modelCount); i++) {
        try {
          const model = await contract.getModel(i);
          const hasAccess = await contract.checkAccess(i, account);
          const hasRated = await contract.hasRated(i, account);
          loadedModels.push({ 
            id: i, 
            cid: model[0], 
            creator: model[1], 
            price: ethers.formatEther(model[2]), 
            usage: model[3].toString(),
            avgRating: Number(model[4]),
            userHasAccess: hasAccess,
            userHasRated: hasRated
          });
        } catch (err) { 
          console.error(`Failed to load model ${i}:`, err); 
        }
      }
      setModels(loadedModels);
      loadBalance();
    } catch (error) { 
      console.error("Failed to load models:", error); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const purchaseModel = async (modelId, modelPrice) => {
    if (!contract) { 
      notify("Connect wallet first", "error"); 
      return; 
    }
    setLoading(true);
    try {
      const tx = await contract.purchaseModel(modelId, { value: ethers.parseEther(modelPrice) });
      await tx.wait();
      notify("Purchase successful!", "success");
      loadModels();
    } catch (error) { 
      notify("Purchase failed: " + getErrorMessage(error), "error"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const logInference = async (modelId) => {
    if (!contract) { 
      notify("Connect wallet first", "error"); 
      return; 
    }
    setLoading(true);
    try {
      const tx = await contract.logInference(modelId);
      await tx.wait();
      notify("Inference logged!", "success");
      loadModels();
    } catch (error) { 
      notify("Failed: " + getErrorMessage(error), "error"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const checkAccess = async (modelId) => {
    if (!contract || !account) { 
      notify("Connect wallet first", "error"); 
      return; 
    }
    try {
      const hasAccessResult = await contract.checkAccess(modelId, account);
      notify(
        hasAccessResult ? "✓ Access confirmed for this model" : "✕ No access — purchase to unlock", 
        hasAccessResult ? "success" : "error"
      );
    } catch (error) { 
      notify("Check failed: " + getErrorMessage(error), "error"); 
    }
  };

  const rateModel = async (modelId, rating) => {
    if (!contract) { 
      notify("Connect wallet first", "error"); 
      return; 
    }
    setLoading(true);
    try {
      const tx = await contract.rateModel(modelId, rating);
      await tx.wait();
      notify(`Rated ${rating} stars!`, "success");
      loadModels();
    } catch (error) { 
      notify("Rating failed: " + getErrorMessage(error), "error"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const updatePrice = async (modelId) => {
    if (!newPrice || parseFloat(newPrice) <= 0) {
      notify("Enter a valid price", "error");
      return;
    }
    setLoading(true);
    try {
      const tx = await contract.updatePrice(modelId, ethers.parseEther(newPrice));
      await tx.wait();
      notify("Price updated!", "success");
      setEditingModel(null);
      setNewPrice("");
      loadModels();
    } catch (error) { 
      notify("Update failed: " + getErrorMessage(error), "error"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const removeModel = async (modelId) => {
    if (!confirm("Are you sure you want to remove this model?")) return;
    setLoading(true);
    try {
      const tx = await contract.removeModel(modelId);
      await tx.wait();
      notify("Model removed", "success");
      loadModels();
    } catch (error) { 
      notify("Removal failed: " + getErrorMessage(error), "error"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  const withdraw = async () => {
    if (parseFloat(balance) <= 0) { 
      notify("No balance to withdraw", "error"); 
      return; 
    }
    setLoading(true);
    try {
      const tx = await contract.withdraw();
      await tx.wait();
      notify(`Withdrew ${balance} ETH!`, "success");
      loadBalance();
    } catch (error) { 
      notify("Withdraw failed: " + getErrorMessage(error), "error"); 
    }
    finally { 
      setLoading(false); 
    }
  };

  // NEW: Handle opening inference modal
  const handleUseModel = (model) => {
    setSelectedModel(model);
    setShowInferenceModal(true);
  };

  useEffect(() => { 
    if (contract) loadModels(); 
  }, [contract]);

  // FIXED: Added proper cleanup for event listener
  useEffect(() => {
    if (window.ethereum) {
      const handleAccountsChanged = (accounts) => {
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          // FIXED: Handle wallet disconnect
          setAccount(null);
          setContract(null);
        }
      };
      
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      
      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      };
    }
  }, []);

  const handleSelectRole = (role) => {
    setUserRole(role);
    if (!account) connectWallet();
  };

  const handleBackToEntry = () => {
    setUserRole(null);
  };

  if (!userRole) {
    return (
      <>
        <div className="noise" />
        <div className="glow-orb orb1" />
        <div className="glow-orb orb2" />
        <EntrySection onSelectRole={handleSelectRole} />
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </>
    );
  }

  return (
    <>
      <div className="noise" />
      <div className="glow-orb orb1" />
      <div className="glow-orb orb2" />

      <div className="app">
        <header className="header">
          <div className="logo" onClick={handleBackToEntry} style={{ cursor: 'pointer' }}>
            <div className="logo-icon">⬡</div>
            <div>
              <div className="logo-text">NeuralMesh</div>
              <div className="logo-sub">
                {userRole === 'creator' ? 'Creator Portal' : 'Marketplace'}
              </div>
            </div>
          </div>
          <div className="header-actions">
            {parseFloat(balance) > 0 && (
              <div className="balance-pill" onClick={withdraw} style={{ cursor: 'pointer' }}>
                <span>💰 {parseFloat(balance).toFixed(4)} ETH</span>
                <button className="btn btn-small">Withdraw</button>
              </div>
            )}
            <button className="btn btn-secondary" onClick={handleBackToEntry}>
              ← Switch Role
            </button>
            <button className={`wallet-btn ${account ? "connected" : ""}`} onClick={connectWallet} disabled={loading}>
              {account ? (
                <><div className="status-dot" />{account.slice(0, 6)}…{account.slice(-4)}</>
              ) : (
                <>{loading ? <div className="spinner" /> : "⬡"} Connect Wallet</>
              )}
            </button>
          </div>
        </header>

        {userRole === 'creator' && (
          <div className="creator-view">
            <div className="panel">
              <div className="section-label">// Deploy</div>
              <div className="section-title">Register a Model</div>

              <div className="form-grid">
                <div className="form-group">
                  <label>Model Name</label>
                  <input 
                    type="text" 
                    placeholder="Sentiment Classifier" 
                    value={modelName} 
                    onChange={e => setModelName(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label>Accuracy</label>
                  <input 
                    type="text" 
                    placeholder="92%" 
                    value={modelAccuracy} 
                    onChange={e => setModelAccuracy(e.target.value)} 
                  />
                </div>
                <div className="form-group full">
                  <label>Description</label>
                  <input 
                    type="text" 
                    placeholder="Binary text classifier trained on 1M samples" 
                    value={modelDescription} 
                    onChange={e => setModelDescription(e.target.value)} 
                  />
                </div>
              </div>

              <div className="divider">or use CID directly</div>

              <div className="form-grid">
                <div className="form-group">
                  <label>IPFS CID</label>
                  <input 
                    type="text" 
                    placeholder="Qm..." 
                    value={cid} 
                    onChange={e => setCid(e.target.value)} 
                  />
                </div>
                <div className="form-group">
                  <label>Price (ETH) *</label>
                  <input 
                    type="text" 
                    placeholder="0.01" 
                    value={price} 
                    onChange={e => setPrice(e.target.value)} 
                  />
                </div>
              </div>

              <button className="btn btn-primary" onClick={registerModel} disabled={loading}>
                {loading ? <><div className="spinner" /> Processing…</> : "→ Register Model"}
              </button>
            </div>

            <div className="models-header">
              <div>
                <div className="section-label">// Your Models</div>
                <div className="section-title" style={{ marginBottom: 0 }}>My Deployments</div>
              </div>
            </div>
            
            {models.filter(m => m.creator.toLowerCase() === account?.toLowerCase()).length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📦</div>
                <div>You haven't registered any models yet</div>
              </div>
            ) : (
              <div className="models-grid">
                {models
                  .filter(m => m.creator.toLowerCase() === account?.toLowerCase())
                  .map(model => (
                    <div key={model.id}>
                      {editingModel === model.id ? (
                        <div className="model-card edit-mode">
                          <div className="section-label">Update Price</div>
                          <input 
                            type="text" 
                            placeholder="New price in ETH" 
                            value={newPrice} 
                            onChange={e => setNewPrice(e.target.value)} 
                          />
                          <div className="edit-actions">
                            <button 
                              className="btn btn-primary" 
                              onClick={() => updatePrice(model.id)} 
                              disabled={loading}
                            >
                              Save
                            </button>
                            <button 
                              className="btn btn-secondary" 
                              onClick={() => { setEditingModel(null); setNewPrice(""); }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <ModelCard
                          model={model}
                          loading={loading}
                          onPurchase={purchaseModel}
                          onCheckAccess={checkAccess}
                          onLogInference={logInference}
                          onRate={rateModel}
                          account={account}
                          isCreator={true}
                          onUpdatePrice={(id) => setEditingModel(id)}
                          onRemove={removeModel}
                          onUseModel={handleUseModel}
                        />
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {userRole === 'buyer' && (
          <div className="buyer-view">
            <div className="models-header">
              <div>
                <div className="section-label">// Marketplace</div>
                <div className="section-title" style={{ marginBottom: 0 }}>Available Models</div>
              </div>
              <div className="count-badge">{models.length} listed</div>
            </div>

            {models.length === 0 && !loading ? (
              <div className="empty-state">
                <div className="empty-icon">⬡</div>
                <div>No models available yet. Check back later!</div>
              </div>
            ) : (
              <div className="models-grid">
                {models.map(model => (
                  <ModelCard
                    key={model.id}
                    model={model}
                    loading={loading}
                    onPurchase={purchaseModel}
                    onCheckAccess={checkAccess}
                    onLogInference={logInference}
                    onRate={rateModel}
                    account={account}
                    isCreator={false}
                    onUseModel={handleUseModel}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* NEW: Inference Modal */}
      {showInferenceModal && selectedModel && (
        <InferenceModal
          model={selectedModel}
          account={account}
          contract={contract}
          onClose={() => {
            setShowInferenceModal(false);
            setSelectedModel(null);
          }}
          notify={notify}
        />
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}

export default App;