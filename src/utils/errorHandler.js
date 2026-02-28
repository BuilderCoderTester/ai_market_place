const ERROR_MAP = {
  "AlreadyPurchased": "You already own this model",
  "AlreadyRated": "You already rated this model",
  "NoAccess": "Purchase required to access this model",
  "NotCreator": "Only the creator can perform this action",
  "InvalidPrice": "Price must be greater than 0",
  "IncorrectPayment": "Incorrect ETH amount sent",
  "AlreadyFulfilled": "Request already fulfilled",
  "InferenceNotFound": "Inference request not found",
  "ModelNotFound": "Model does not exist",
  "InvalidRating": "Rating must be between 1 and 5",
  "NoBalance": "Insufficient balance",
  "NotOracle": "Only oracle can fulfill requests",
  "NotOwner": "Only owner can perform this action",
  "FeeTooHigh": "Platform fee too high",
  "TransferFailed": "Token transfer failed"
};

export const parseError = (error) => {
  if (error?.reason) return error.reason;
  
  const message = error?.message || "";
  
  for (const [key, value] of Object.entries(ERROR_MAP)) {
    if (message.includes(key)) return value;
  }
  
  return message || "Transaction failed";
};