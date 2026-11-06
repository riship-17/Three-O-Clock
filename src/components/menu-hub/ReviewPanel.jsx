import { useEffect, useMemo, useState } from 'react';
import { Sparkles, Copy, Check, MessageCircle, ExternalLink } from 'lucide-react';
import {
  GOOGLE_REVIEW_URL,
  WHATSAPP_NUMBER,
  REVIEW_DISHES,
  REVIEW_HIGHLIGHTS,
  REVIEW_COMPANY,
  FEEDBACK_ISSUES,
} from './config';
import { writeReview } from './reviewWriter';
import { GOLD, Label, inputClass } from './ui';
import StarPicker from './StarPicker';

const RATING_WORDS = ['', 'Disappointed', 'Not great', 'It was okay', 'Really good', 'Loved it!'];
const MAX_PICKS = 4;

// Rate-your-visit flow. 4-5 stars: tap what you had and liked, get a ready-to-post draft,
// copy it and open Google's review box. 1-3 stars: tell the manager privately on WhatsApp,
// with Google still offered. Every guest can reach Google, as Google's review policy requires.
export default function ReviewPanel({ initialRating = 0 }) {
  const [rating, setRating] = useState(initialRating);

  return (
    <div>
      <div className="text-center">
        <StarPicker value={rating} onChange={setRating} />
        <p className="mt-2 h-5 text-sm font-bold" style={{ color: GOLD }}>
          {RATING_WORDS[rating] || 'Tap a star to rate your visit'}
        </p>
      </div>
      {rating >= 4 && <ReviewHelper rating={rating} />}
      {rating > 0 && rating <= 3 && <PrivateFeedback rating={rating} />}
    </div>
  );
}

function ReviewHelper({ rating }) {
  const [dishes, setDishes] = useState([]);
  const [highlights, setHighlights] = useState([]);
  const [company, setCompany] = useState(null);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000));
  const [text, setText] = useState('');
  const [edited, setEdited] = useState(false);
  const [copied, setCopied] = useState(false);

  const draft = useMemo(
    () =>
      writeReview({
        rating,
        dishes: REVIEW_DISHES.filter((d) => dishes.includes(d.label)),
        highlights,
        company,
        seed,
      }),
    [rating, dishes, highlights, company, seed]
  );

  // Keep the draft in sync with the chips until the guest types their own changes.
  useEffect(() => {
    if (!edited) setText(draft);
  }, [draft, edited]);

  const toggle = (list, setList, value) =>
    setList(list.includes(value) ? list.filter((v) => v !== value) : list.length < MAX_PICKS ? [...list, value] : list);

  return (
    <div className="mt-6 space-y-5">
      <ChipGroup label="What did you have?">
        {REVIEW_DISHES.map(({ label }) => (
          <Chip key={label} active={dishes.includes(label)} onClick={() => toggle(dishes, setDishes, label)}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="What did you love?">
        {REVIEW_HIGHLIGHTS.map(({ id, label }) => (
          <Chip key={id} active={highlights.includes(id)} onClick={() => toggle(highlights, setHighlights, id)}>
            {label}
          </Chip>
        ))}
      </ChipGroup>
      <ChipGroup label="Who were you with?">
        {REVIEW_COMPANY.map(({ id, label }) => (
          <Chip key={id} active={company === id} onClick={() => setCompany(company === id ? null : id)}>
            {label}
          </Chip>
        ))}
      </ChipGroup>

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label htmlFor="review-text">Your review</Label>
          <button
            type="button"
            onClick={() => {
              setEdited(false);
              setSeed((s) => s + 1);
            }}
            className="-mt-2 flex items-center gap-1 text-[11px] font-bold"
            style={{ color: GOLD }}
          >
            <Sparkles size={13} /> Write another
          </button>
        </div>
        <textarea
          id="review-text"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setEdited(true);
          }}
          rows={7}
          className={`${inputClass} text-sm leading-relaxed resize-none`}
        />
        <p className="text-[11px] text-[#8f908a] mt-1">Written from your picks. Edit anything to make it yours.</p>
      </div>

      <a
        href={GOOGLE_REVIEW_URL}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => {
          copyText(text);
          setCopied(true);
        }}
        className="w-full rounded-full px-5 py-3.5 font-black uppercase text-[11px] tracking-[0.2em] flex items-center justify-center gap-2 text-black"
        style={{ backgroundColor: GOLD }}
      >
        {copied ? <Check size={15} /> : <Copy size={15} />} Copy &amp; post on Google
      </a>

      {copied && (
        <ol className="rounded-2xl border border-white/10 bg-white/5 p-4 text-[13px] text-[#cfcabd] space-y-1.5 list-decimal list-inside">
          <li>Your review is copied.</li>
          <li>On Google, tap {rating} star{rating > 1 ? 's' : ''}.</li>
          <li>Long-press the text box, tap <b>Paste</b>, then <b>Post</b>.</li>
        </ol>
      )}
    </div>
  );
}

function PrivateFeedback({ rating }) {
  const [issues, setIssues] = useState([]);
  const [note, setNote] = useState('');

  const message = [
    `Feedback from the table menu: ${rating}/5 stars`,
    issues.length ? `What went wrong: ${issues.join(', ')}` : '',
    note.trim(),
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="mt-6 space-y-5">
      <p className="text-sm text-[#cfcabd] leading-relaxed text-center">
        We're sorry we missed the mark. Tell our manager directly and we'll make it right.
      </p>
      <ChipGroup label="What went wrong?">
        {FEEDBACK_ISSUES.map((issue) => (
          <Chip
            key={issue}
            active={issues.includes(issue)}
            onClick={() => setIssues(issues.includes(issue) ? issues.filter((i) => i !== issue) : [...issues, issue])}
          >
            {issue}
          </Chip>
        ))}
      </ChipGroup>
      <div>
        <Label htmlFor="feedback-note">Anything else? (optional)</Label>
        <textarea
          id="feedback-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          maxLength={500}
          className={`${inputClass} text-sm resize-none`}
        />
      </div>
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full rounded-full px-5 py-3.5 font-black uppercase text-[11px] tracking-[0.2em] flex items-center justify-center gap-2 text-black"
        style={{ backgroundColor: GOLD }}
      >
        <MessageCircle size={15} /> Send to the manager
      </a>
      <a
        href={GOOGLE_REVIEW_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1 text-[11px] underline text-[#8f908a]"
      >
        Or write a review on Google <ExternalLink size={11} />
      </a>
    </div>
  );
}

function ChipGroup({ label, children }) {
  return (
    <div>
      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-[#8f908a] mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors ${
        active ? 'text-black border-transparent' : 'text-[#eeebe2] border-white/15 bg-white/5'
      }`}
      style={active ? { backgroundColor: GOLD } : undefined}
    >
      {children}
    </button>
  );
}

// Must run inside the tap handler: browsers only allow clipboard writes during a user gesture.
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).catch(() => {});
    return;
  }
  const el = document.createElement('textarea');
  el.value = text;
  el.setAttribute('readonly', '');
  el.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(el);
  el.select();
  document.execCommand('copy');
  el.remove();
}
