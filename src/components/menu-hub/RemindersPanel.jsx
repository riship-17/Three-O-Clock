import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { normalizePhone, saveReminders, removeReminders } from '../../loyalty';
import { getSavedPhone, savePhone } from './storage';
import { Button, ErrorText, Label, inputClass, friendlyError } from './ui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Opt-in birthday / anniversary reminders. Saved to Firestore (write-only from the site);
// staff read the list in the Firebase console and send offers on WhatsApp.
export default function RemindersPanel() {
  const [status, setStatus] = useState('idle'); // idle | saving | saved | removed
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = normalizePhone(form.get('phone'));
    if (!phone) return setError('Enter a valid 10-digit mobile number.');
    const birthday = monthDay(form, 'birthday');
    const anniversary = monthDay(form, 'anniversary');
    if (birthday === null || anniversary === null) return setError('Pick both a day and a month, or leave the date empty.');
    if (!birthday && !anniversary) return setError('Add at least one date so we know when to treat you.');

    setError('');
    setStatus('saving');
    try {
      await saveReminders(phone, { name: form.get('name'), birthday, anniversary });
      if (!getSavedPhone()) savePhone(phone);
      setStatus('saved');
    } catch (err) {
      setError(friendlyError(err));
      setStatus('idle');
    }
  };

  const optOut = async (e) => {
    const phone = normalizePhone(e.currentTarget.form.elements.phone.value);
    if (!phone) return setError('Enter your mobile number above, then tap stop reminders.');
    setError('');
    try {
      await removeReminders(phone);
      setStatus('removed');
    } catch (err) {
      setError(friendlyError(err));
    }
  };

  if (status === 'saved' || status === 'removed') {
    return (
      <div className="py-6 text-center">
        <CheckCircle2 size={40} className="mx-auto mb-3 text-[#DBA554]" />
        <p className="font-bold">{status === 'saved' ? "You're on the list!" : 'Reminders stopped.'}</p>
        <p className="text-sm text-[#8f908a] mt-1">
          {status === 'saved'
            ? "We'll send you a treat on WhatsApp around your special day."
            : "We've removed your details. You won't get any more reminders."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-[#cfcabd] leading-relaxed">
        Tell us your special days and we'll send you an offer on WhatsApp, plus a heads-up for live music
        nights and events.
      </p>

      <div>
        <Label htmlFor="rem-name">Name</Label>
        <input id="rem-name" name="name" autoComplete="given-name" maxLength={60} required className={inputClass} />
      </div>
      <div>
        <Label htmlFor="rem-phone">WhatsApp number</Label>
        <input
          id="rem-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          defaultValue={getSavedPhone() ?? ''}
          placeholder="98989 47333"
          required
          className={inputClass}
        />
      </div>
      <DateField name="birthday" label="Birthday" />
      <DateField name="anniversary" label="Anniversary (optional)" />

      <label className="flex items-start gap-3 text-[12px] text-[#cfcabd] leading-snug">
        <input type="checkbox" name="consent" required className="mt-0.5 accent-[#DBA554] w-4 h-4 shrink-0" />
        <span>
          I agree to receive offers and event updates from Three O'Clock on WhatsApp. I can stop anytime. See
          the <a href="/privacy-policy" className="underline">privacy policy</a>.
        </span>
      </label>

      <ErrorText>{error}</ErrorText>
      <Button type="submit" disabled={status === 'saving'}>
        {status === 'saving' ? 'Saving…' : 'Remind me'}
      </Button>
      <button type="button" onClick={optOut} className="w-full text-[11px] underline text-[#8f908a]">
        Already signed up? Stop reminders
      </button>
    </form>
  );
}

function DateField({ name, label }) {
  const select = `${inputClass} appearance-none`;
  return (
    <fieldset>
      <legend className="block text-[10px] font-black uppercase tracking-[0.25em] text-[#8f908a] mb-2">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <select name={`${name}-day`} aria-label={`${label} day`} defaultValue="" className={select}>
          <option value="">Day</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={String(i + 1).padStart(2, '0')}>{i + 1}</option>
          ))}
        </select>
        <select name={`${name}-month`} aria-label={`${label} month`} defaultValue="" className={select}>
          <option value="">Month</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={String(i + 1).padStart(2, '0')}>{m}</option>
          ))}
        </select>
      </div>
    </fieldset>
  );
}

// "MM-DD", "" when both selects are empty, or null when only one is filled in.
function monthDay(form, name) {
  const day = form.get(`${name}-day`);
  const month = form.get(`${name}-month`);
  if (!day && !month) return '';
  if (!day || !month) return null;
  return `${month}-${day}`;
}
