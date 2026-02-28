import { useState } from 'react';

function StarRating({ rating, onRate, hasAccess, hasRated, disabled }) {
  const [hover, setHover] = useState(0);

  if (!hasAccess || hasRated) {
    return (
      <div className="star-rating disabled">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={star <= rating ? "filled" : "empty"}>
            ★
          </span>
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
          disabled={disabled}
          type="button"
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default StarRating;