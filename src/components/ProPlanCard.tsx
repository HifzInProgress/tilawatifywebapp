import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDownToLine,
  ArrowRight,
  BadgeCheck,
  CircleAlert,
  ClipboardCheck,
  Copy,
  Crown,
  ListMusic,
  Moon,
  Music,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { usePro } from "./ProContext";

const PRO_BENEFITS = [
  { icon: ArrowDownToLine, text: "Offline Surah audio downloads" },
  { icon: ListMusic, text: "Unlimited personal playlists" },
  { icon: Moon, text: "Ad-free, distraction-free listening" },
  { icon: Music, text: "Manual seeking, rewind & scrubbing" },
];

/**
 * The Pro Plan experience: a hidden-by-default offer view (no codes are shown
 * until the visitor asks for them), the plan price with the online 10% code,
 * and a working redeem input. Buyer-only codes unlock Pro on this device.
 */
export function ProPlanCard() {
  const { pro, discount, price, applyCode } = usePro();
  const [revealed, setRevealed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [justDiscounted, setJustDiscounted] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hint, setHint] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (pro || discount) setRevealed(true); // Returning visits show their applied state.
  }, [pro, discount]);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = applyCode(code);
    setSubmitted(true);
    if (result === "pro") {
      setError("");
      setCode("");
      return;
    }
    if (result === "discount") {
      setError("");
      setJustDiscounted(true);
      setCode("");
      window.setTimeout(() => setJustDiscounted(false), 3500);
      return;
    }
    setShakeKey((key) => key + 1);
    setError("That code doesn’t look right. Check it and try again.");
  };

  const copyDiscountCode = async () => {
    try {
      await navigator.clipboard.writeText("Tilawatify10");
      setCopied(true);
    } catch {
      // Clipboard unavailable — the code is plainly visible for manual copy.
      setCopied(false);
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  if (pro) {
    return (
      <div className="pro-plan-card is-pro" aria-label="Tilawatify Pro is active">
        <div className="plan-success">
          <div className="plan-success-icon">
            <BadgeCheck size={36} strokeWidth={1.3} aria-hidden="true" />
          </div>
          <span className="eyebrow">TILAWATIFY PRO</span>
          <h3>
            Welcome to
            <br />
            <span className="gradient-text">Tilawatify Pro.</span>
          </h3>
          <p>
            You’re all set. Seeking, audio downloads, unlimited playlists and
            an ad-free experience are unlocked on this device.
          </p>
          <ul className="plan-benefits compact">
            {PRO_BENEFITS.map(({ text }) => (
              <li key={text}>
                <BadgeCheck size={15} aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <Link to="/reciters" className="button button-primary">
            Keep listening
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <p className="plan-fineprint">
            In the Android app, Pro lives under Profile → Tilawatify Pro.
          </p>
        </div>
      </div>
    );
  }

  if (!revealed) {
    return (
      <div className="pro-plan-card" aria-label="Introducing Tilawatify Pro">
        <div className="plan-teaser">
          <div className="plan-halo" aria-hidden="true" />
          <div className="plan-orbit" aria-hidden="true" />
          <div className="plan-crown">
            <Crown size={38} strokeWidth={1.1} aria-hidden="true" />
          </div>
          <span className="eyebrow">TILAWATIFY PRO</span>
          <h3>
            Your Quran.
            <br />
            <span className="gradient-text">Without limits.</span>
          </h3>
          <p>
            Offline listening sessions, unlimited playlists, an ad-free
            experience — and seek wherever you like.
          </p>
          <button
            className="button button-primary plan-view-button"
            onClick={() => setRevealed(true)}
          >
            <Crown size={18} aria-hidden="true" />
            View Pro Plan
          </button>
          <span className="plan-teaser-note">
            Monthly plan &amp; redeem options appear on request
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="pro-plan-card is-revealed" aria-label="Tilawatify Pro plan">
      <div className="plan-body">
        <div className="plan-head">
          <span className="plan-icon">
            <Crown size={23} strokeWidth={1.3} aria-hidden="true" />
          </span>
          <div>
            <span className="eyebrow">TILAWATIFY PRO</span>
            <h3>Everything. Everywhere.</h3>
          </div>
        </div>

        <div className="plan-price-row">
          <div
            className="plan-price"
            aria-label={
              discount
                ? "450 per month, 10 percent off the 500 per month plan"
                : "500 per month"
            }
          >
            <span className="plan-price-current" aria-hidden="true">
              {discount ? 450 : 500}
            </span>
            <span className="plan-price-terms" aria-hidden="true">
              per month
            </span>
          </div>
          {discount && (
            <div className="plan-price-original">
              <s>500 per month</s>
              <span>Tilawatify10 · 10% off applied</span>
            </div>
          )}
        </div>
        <p className="plan-includes">
          <BadgeCheck size={15} aria-hidden="true" />
          Audio downloads included
        </p>

        <ul className="plan-benefits">
          {PRO_BENEFITS.map(({ icon: Icon, text }) => (
            <li key={text}>
              <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>

        <button
          className="button button-primary plan-get-button"
          onClick={() => setHint((value) => !value)}
          aria-expanded={hint}
        >
          <Crown size={17} aria-hidden="true" />
          Get Pro — {price} per month
        </button>
        <AnimatePresence initial={false}>
          {hint && (
            <motion.p
              className="plan-get-hint"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <ShieldCheck size={14} aria-hidden="true" />
              Open Tilawatify → Profile → Tilawatify Pro to complete your
              purchase. We never take card payments on this website.
            </motion.p>
          )}
        </AnimatePresence>

        <div className="plan-divider" aria-hidden="true">
          <span />
          or redeem code
          <span />
        </div>

        <form className="plan-redeem" onSubmit={apply} noValidate={false}>
          <label className="sr-only" htmlFor="pro-redeem-code">
            Redeem code
          </label>
          <motion.div
            key={shakeKey}
            className="plan-redeem-field"
            animate={shakeKey ? { x: [0, -10, 10, -7, 7, -3, 3, 0] } : undefined}
            transition={{ duration: 0.45 }}
          >
            <input
              id="pro-redeem-code"
              name="pro-redeem-code"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={40}
              placeholder="Enter your redeem code"
              value={code}
              onChange={(event) => {
                setCode(event.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "pro-redeem-error" : undefined}
            />
            <button type="submit" className="button button-secondary plan-apply">
              Apply
            </button>
          </motion.div>
        </form>
        {error && (
          <p className="plan-redeem-error" id="pro-redeem-error" role="alert">
            <CircleAlert size={13} aria-hidden="true" />
            {error}
          </p>
        )}
        {justDiscounted && (
          <p className="plan-redeem-success" role="status">
            <BadgeCheck size={13} aria-hidden="true" />
            10% off applied — enjoy Pro at 450 per month.
          </p>
        )}

        <div className="plan-discount-ticket">
          <Ticket size={18} strokeWidth={1.5} aria-hidden="true" />
          <div className="plan-discount-copy">
            <strong>Redeem code for 10 percent off</strong>
            <span>Enter this with your plan purchase:</span>
          </div>
          <button
            className="code-chip"
            onClick={copyDiscountCode}
            aria-label="Copy the 10 percent off redeem code"
          >
            <code>Tilawatify10</code>
            {copied ? (
              <ClipboardCheck size={14} aria-hidden="true" />
            ) : (
              <Copy size={14} aria-hidden="true" />
            )}
          </button>
        </div>

        <p className="plan-fineprint">
          Codes apply on this device as you enter them. In the Android app, Pro
          lives under Profile → Tilawatify Pro.
          {submitted && ""}
        </p>
      </div>
    </div>
  );
}
