import { Star, ChevronRight, Sparkles } from 'lucide-react';
import { GOLD, MUST_TRY, SIGNATURE } from './config';

// Best sellers from the printed menu; tapping one jumps to its page.
export default function MustTryPanel({ onJump }) {
  return (
    <div>
      <button
        type="button"
        onClick={() => onJump(SIGNATURE.page)}
        className="w-full text-left rounded-2xl p-4 mb-4 flex items-center gap-3 text-black"
        style={{ background: 'linear-gradient(135deg, #E9C27D 0%, #DBA554 50%, #B9853A 100%)' }}
      >
        <Sparkles size={22} className="shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block font-serif font-black text-base">{SIGNATURE.name}</span>
          <span className="block text-[12px] font-semibold opacity-75">
            {SIGNATURE.kind} · {SIGNATURE.price}
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0" />
      </button>

      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#8f908a] mb-2">Guest favourites</p>
      <ul className="divide-y divide-white/10">
        {MUST_TRY.map((item) => (
          <li key={item.name}>
            <button type="button" onClick={() => onJump(item.page)} className="w-full py-3 flex items-center gap-3 text-left">
              <Star size={16} fill={GOLD} color={GOLD} className="shrink-0" />
              <span className="flex-1 min-w-0">
                <span className="block text-sm font-bold truncate">{item.name}</span>
                <span className="block text-[12px] text-[#8f908a]">{item.kind}</span>
              </span>
              <span className="text-[12px] font-bold shrink-0" style={{ color: GOLD }}>
                {item.price}
              </span>
              <ChevronRight size={16} className="text-[#8f908a] shrink-0" />
            </button>
          </li>
        ))}
      </ul>
      <p className="text-[11px] text-[#8f908a] mt-3 text-center">★ marks the best sellers on our menu</p>
    </div>
  );
}
