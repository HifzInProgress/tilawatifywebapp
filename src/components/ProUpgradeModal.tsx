import { Link } from "react-router-dom";
import { ArrowRight, Crown } from "lucide-react";
import { Modal } from "./Shared";
import { usePro } from "./ProContext";

/**
 * Shown to free listeners the moment they try to seek, scrub,
 * rewind or jump ahead — the listening itself stays frictionless.
 */
export function ProUpgradeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { price } = usePro();
  if (!open) return null;
  return (
    <Modal onClose={onClose} labelledBy="pro-upgrade-title">
      <div className="pro-upgrade">
        <div className="pro-upgrade-icon">
          <Crown size={30} strokeWidth={1.2} aria-hidden="true" />
        </div>
        <span className="eyebrow">A QUIET SUPERPOWER</span>
        <h2 id="pro-upgrade-title">
          Scrubbing is a
          <br />
          <span className="gradient-text">Pro superpower.</span>
        </h2>
        <p>
          Free listening means leaning back and letting the recitation carry
          you. Want to find a specific ayah? Jump to a favorite moment or
          rewind? That’s Tilawatify Pro —{" "}
          <strong>{price} per month</strong>, audio downloads included.
        </p>
        <div className="pro-upgrade-price">
          <span className="pro-upgrade-amount">{price}</span>
          <span className="pro-upgrade-terms">
            per month
            <small>Audio downloads included</small>
          </span>
        </div>
        <div className="pro-upgrade-actions">
          <Link to="/pro" className="button button-primary" onClick={onClose}>
            Get Tilawatify Pro
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <button className="button button-secondary" onClick={onClose}>
            Keep listening freely
          </button>
        </div>
        <Link to="/pro#redeem" className="pro-upgrade-code" onClick={onClose}>
          Have a redeem code? Enter it on the Pro page
        </Link>
      </div>
    </Modal>
  );
}
