// Shared form bits for the /menu hub sheets.
import { GOLD } from './config';

export { GOLD };

export const inputClass =
  'w-full rounded-xl bg-black/30 border border-white/15 px-4 py-3 text-base text-[#eeebe2] placeholder:text-[#8f908a] focus:outline-none focus:border-[#DBA554]';

export function Button({ children, variant = 'gold', className = '', ...props }) {
  const styles =
    variant === 'gold'
      ? 'text-black disabled:opacity-50'
      : 'border border-white/20 text-[#eeebe2] disabled:opacity-50';
  return (
    <button
      {...props}
      className={`w-full rounded-full px-5 py-3 font-black uppercase text-[11px] tracking-[0.2em] flex items-center justify-center gap-2 ${styles} ${className}`}
      style={variant === 'gold' ? { backgroundColor: GOLD } : undefined}
    >
      {children}
    </button>
  );
}

export function Label({ children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} className="block text-[10px] font-black uppercase tracking-[0.25em] text-[#8f908a] mb-2">
      {children}
    </label>
  );
}

export function ErrorText({ children }) {
  return children ? <p role="alert" className="text-sm text-red-400 mt-2">{children}</p> : null;
}

export function PhoneForm({ initial = '', onSubmit, busy, error, cta }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(new FormData(e.currentTarget).get('phone'));
      }}
    >
      <Label htmlFor="hub-phone">Mobile number</Label>
      <input
        id="hub-phone"
        name="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        defaultValue={initial}
        placeholder="98989 47333"
        className={inputClass}
        required
      />
      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={busy} className="mt-4">
        {busy ? 'Please wait…' : cta}
      </Button>
    </form>
  );
}

// Firestore errors → something a guest (or staff member) can act on.
export function friendlyError(err, deniedMessage = 'That didn’t go through. Please try again.') {
  if (err?.code === 'permission-denied') return deniedMessage;
  if (err?.code === 'unavailable' || !navigator.onLine) return 'You seem to be offline. Check your connection and try again.';
  return 'Something went wrong. Please try again or ask our staff.';
}
