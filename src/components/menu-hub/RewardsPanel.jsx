import { useEffect, useState } from 'react';
import { Coffee, Gift, Star, ShieldCheck, Bell } from 'lucide-react';
import { normalizePhone, getCard, addStamp, redeemReward } from '../../loyalty';
import { REWARD_GOAL, REWARD_TEXT } from './config';
import { getSavedPhone, savePhone, cacheStamps } from './storage';
import { GOLD, Button, ErrorText, Label, PhoneForm, inputClass, friendlyError } from './ui';

// Digital stamp card. The guest identifies with their mobile number; staff add a stamp
// (or redeem a full card) by typing the staff PIN on the guest's phone after billing.
export default function RewardsPanel({ onRate, onOpenReminders, onStampsChange }) {
  const [phone, setPhone] = useState(getSavedPhone);
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(Boolean(phone));
  const [error, setError] = useState('');
  const [justStamped, setJustStamped] = useState(false);

  // Remember the count on this device so the menu page can show progress instantly.
  useEffect(() => {
    if (!card) return;
    cacheStamps(card.stamps);
    onStampsChange?.(card.stamps);
  }, [card, onStampsChange]);

  useEffect(() => {
    if (!phone) return;
    let cancelled = false;
    setLoading(true);
    getCard(phone)
      .then((data) => !cancelled && setCard(data))
      .catch((err) => !cancelled && setError(friendlyError(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [phone]);

  const signIn = (value) => {
    const normalized = normalizePhone(value);
    if (!normalized) return setError('Enter a valid 10-digit mobile number.');
    setError('');
    savePhone(normalized);
    setPhone(normalized);
  };

  const signOut = () => {
    savePhone(null);
    cacheStamps(null);
    onStampsChange?.(null);
    setPhone(null);
    setCard(null);
    setJustStamped(false);
  };

  if (!phone) {
    return (
      <div>
        <Intro />
        <PhoneForm onSubmit={signIn} error={error} cta="Open my stamp card" />
        <p className="text-[11px] text-[#8f908a] mt-4 text-center">
          We only use your number to keep your stamps. See our{' '}
          <a href="/privacy-policy" className="underline">privacy policy</a>.
        </p>
      </div>
    );
  }

  if (loading || !card) {
    return (
      <div className="py-10 text-center text-sm text-[#8f908a]">
        {error ? <ErrorText>{error}</ErrorText> : 'Loading your stamp card…'}
      </div>
    );
  }

  const full = card.stamps >= REWARD_GOAL;
  const remaining = REWARD_GOAL - card.stamps;

  return (
    <div>
      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#2d2721] to-[#1a1714] p-5">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <p className="text-[10px] font-black tracking-[0.35em] uppercase" style={{ color: GOLD }}>
              Three O'Clock Rewards
            </p>
            <p className="text-sm text-[#8f908a] mt-1">+91 ••••• {phone.slice(5)}</p>
          </div>
          <button onClick={signOut} className="text-[11px] underline text-[#8f908a] shrink-0">
            Not you?
          </button>
        </div>

        <div className="grid grid-cols-6 gap-2" aria-label={`${card.stamps} of ${REWARD_GOAL} stamps`}>
          {Array.from({ length: REWARD_GOAL }, (_, i) => {
            const filled = i < card.stamps;
            const last = i === REWARD_GOAL - 1;
            return (
              <div
                key={i}
                className={`aspect-square rounded-full flex items-center justify-center border-2 ${
                  filled ? 'border-transparent text-black' : 'border-dashed border-white/20 text-white/25'
                }`}
                style={filled ? { backgroundColor: GOLD } : undefined}
              >
                {last ? <Gift size={16} /> : <Coffee size={16} />}
              </div>
            );
          })}
        </div>

        <p className="mt-4 text-sm font-medium">
          {full ? (
            <>🎉 Reward unlocked: <b>{REWARD_TEXT}</b>! Show this screen to our staff.</>
          ) : (
            <>
              <b>{remaining}</b> more {remaining === 1 ? 'visit' : 'visits'} to unlock <b>{REWARD_TEXT}</b>.
            </>
          )}
        </p>
        {card.rewardsRedeemed > 0 && (
          <p className="text-[11px] text-[#8f908a] mt-1">
            Rewards enjoyed so far: {card.rewardsRedeemed}
          </p>
        )}
      </div>

      {justStamped && (
        <button
          type="button"
          onClick={onRate}
          className="mt-4 w-full text-left flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
        >
          <Star size={20} style={{ color: GOLD }} className="shrink-0" />
          <span className="text-sm">
            <b>Stamp added, thank you!</b> How was your visit? Rate us in 10 seconds.
          </span>
        </button>
      )}

      <StaffAction
        key={`${card.stamps}-${card.rewardsRedeemed}`}
        mode={full ? 'redeem' : 'stamp'}
        onSubmit={async (pin) => {
          const updated = await (full ? redeemReward(phone, pin) : addStamp(phone, pin));
          setCard(updated);
          setJustStamped(!full);
        }}
      />

      <button
        onClick={onOpenReminders}
        className="mt-5 w-full flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#8f908a]"
      >
        <Bell size={14} /> Get birthday & anniversary treats
      </button>
    </div>
  );
}

function Intro() {
  return (
    <div className="mb-5">
      <p className="text-sm text-[#cfcabd] leading-relaxed">
        Collect a stamp every visit. After <b>{REWARD_GOAL} stamps</b> you get <b>{REWARD_TEXT}</b>.
        No app, no paper card.
      </p>
    </div>
  );
}

function StaffAction({ mode, onSubmit }) {
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const label = mode === 'redeem' ? 'Redeem reward' : 'Add stamp';

  if (!open) {
    return (
      <Button variant={mode === 'redeem' ? 'gold' : 'outline'} className="mt-5" onClick={() => setOpen(true)}>
        <ShieldCheck size={14} /> Staff: {label}
      </Button>
    );
  }

  return (
    <form
      className="mt-5 rounded-2xl border border-white/10 p-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
          await onSubmit(pin);
        } catch (err) {
          setError(friendlyError(err, 'Incorrect staff PIN.'));
          setBusy(false);
        }
      }}
    >
      <Label htmlFor="staff-pin">Staff PIN</Label>
      <input
        id="staff-pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
        className={`${inputClass} tracking-[0.5em] text-center`}
        autoFocus
        required
      />
      <ErrorText>{error}</ErrorText>
      <div className="flex gap-2 mt-4">
        <Button type="button" variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy || !pin}>
          {busy ? 'Saving…' : label}
        </Button>
      </div>
    </form>
  );
}
