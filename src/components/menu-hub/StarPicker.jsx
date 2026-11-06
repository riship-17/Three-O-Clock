import { Star } from 'lucide-react';
import { GOLD } from './config';

// Five tappable stars, shared by the menu hero and the review sheet.
export default function StarPicker({ value, onChange, size = 40 }) {
  return (
    <div className="inline-flex gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          onClick={() => onChange(n)}
          className="p-1 transition-transform active:scale-90"
        >
          <Star
            size={size}
            strokeWidth={1.5}
            color={n <= value ? GOLD : 'rgba(238,235,226,0.35)'}
            fill={n <= value ? GOLD : 'transparent'}
          />
        </button>
      ))}
    </div>
  );
}
