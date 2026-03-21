import { useState } from 'react';
import { Star } from 'lucide-react';

export function ReviewStars({
  rating = 0,
  interactive = false,
  onRate,
  total,
  size = 'md',
  showLabel = true,
  className = '',
}) {
  const [hovered, setHovered] = useState(0);

  const sizeMap = { sm: 'w-3.5 h-3.5', md: 'w-5 h-5', lg: 'w-7 h-7' };
  const starSize = sizeMap[size] || sizeMap.md;

  const displayRating = interactive ? (hovered || rating) : rating;

  const handleClick = (n) => {
    if (!interactive) return;
    if (onRate) onRate(n);
  };

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(displayRating);
        return (
          <button
            key={n}
            type="button"
            disabled={!interactive}
            onClick={() => handleClick(n)}
            onMouseEnter={() => interactive && setHovered(n)}
            onMouseLeave={() => interactive && setHovered(0)}
            className={`transition-colors ${interactive ? 'cursor-pointer hover:scale-110 focus:outline-none' : 'cursor-default pointer-events-none'}`}
            aria-label={interactive ? `Rate ${n} star${n > 1 ? 's' : ''}` : undefined}
          >
            <Star
              className={`${starSize} transition-colors ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-300'
              }`}
            />
          </button>
        );
      })}

      {showLabel && rating > 0 && (
        <span className="text-sm font-semibold text-slate-600 ml-1">
          {Number(rating).toFixed(1)}
          {typeof total === 'number' && (
            <span className="font-normal text-slate-400 ml-1">({total})</span>
          )}
        </span>
      )}

      {showLabel && rating === 0 && typeof total === 'number' && total === 0 && (
        <span className="text-sm text-slate-400 ml-1">No reviews yet</span>
      )}
    </span>
  );
}

export default ReviewStars;
