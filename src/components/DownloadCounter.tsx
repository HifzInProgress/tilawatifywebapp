import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Download, Radio } from "lucide-react";
import {
  fetchDownloadCount,
  subscribeDownloadCount,
} from "../lib/downloadCounter";

function useDownloadCount() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    void fetchDownloadCount().then((value) => {
      if (alive) setCount(value);
    });
    const unsubscribe = subscribeDownloadCount(setCount);
    return () => {
      alive = false;
      unsubscribe();
    };
  }, []);
  return count;
}

/**
 * Live counter fed by every Download button on the site.
 * Driven by a permanent app-wide key — it survives APK link changes.
 */
export function DownloadCounter({ compact = false }: { compact?: boolean }) {
  const count = useDownloadCount();
  const formatted = count === null ? "···" : count.toLocaleString("en-US");

  if (compact) {
    return (
      <p className="download-counter-compact" role="status" aria-live="polite">
        <Radio size={12} aria-hidden="true" />
        <span>
          <motion.strong
            key={count ?? "loading"}
            initial={{ y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
          >
            {formatted}
          </motion.strong>{" "}
          people have downloaded Tilawatify
        </span>
      </p>
    );
  }

  return (
    <div className="download-counter-banner" role="status" aria-live="polite">
      <span className="counter-live">
        <i aria-hidden="true" />
        LIVE
      </span>
      <span className="counter-body">
        <span className="counter-number">
          <motion.span
            key={count ?? "loading"}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            {formatted}
          </motion.span>
        </span>
        <span className="counter-text">
          people have downloaded Tilawatify
          <small>
            <Download size={11} aria-hidden="true" />
            Live count · follows every download button, not the APK link
          </small>
        </span>
      </span>
    </div>
  );
}
