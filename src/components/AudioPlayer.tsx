import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import { LoaderCircle, Lock, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { type Reciter, surahs } from "../data";
import { usePro } from "./ProContext";
import { ProUpgradeModal } from "./ProUpgradeModal";

type Track = { reciter: Reciter; surah: number; name: string };
type AudioContextValue = {
  track: Track | null;
  playing: boolean;
  loading: boolean;
  toggle: (reciter: Reciter, surah?: number) => void;
};

const AudioContext = createContext<AudioContextValue | null>(null);
export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context)
    throw new Error("Audio controls must be used within AudioProvider");
  return context;
};

const formatTime = (time: number) =>
  `${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}`;

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const requestRef = useRef(0);
  const [track, setTrack] = useState<Track | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState("");
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { pro } = usePro();

  const toggle = async (reciter: Reciter, surah = 1) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (
      track?.reciter.id === reciter.id &&
      track.surah === surah &&
      !audio.paused
    ) {
      audio.pause();
      return;
    }
    const request = ++requestRef.current;
    setError("");
    if (track?.reciter.id !== reciter.id || track.surah !== surah) {
      audio.src = `https://cdn.mp3quran.net/audio/${reciter.server}/${String(surah).padStart(3, "0")}.mp3`;
      setTrack({
        reciter,
        surah,
        name:
          surahs.find((item) => item.id === surah)?.name || "Quran recitation",
      });
      setTime(0);
      setDuration(0);
    }
    setLoading(true);
    try {
      await audio.play();
    } catch (cause) {
      if (request !== requestRef.current) return;
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      setError(
        "This preview could not load. Please try again or listen in the app.",
      );
      setLoading(false);
      setPlaying(false);
    }
  };

  const close = () => {
    requestRef.current += 1;
    audioRef.current?.pause();
    audioRef.current?.removeAttribute("src");
    audioRef.current?.load();
    setTrack(null);
    setLoading(false);
    setError("");
  };

  return (
    <AudioContext.Provider value={{ track, playing, loading, toggle }}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        muted={muted}
        onPlaying={() => {
          setPlaying(true);
          setLoading(false);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => {
          setPlaying(false);
          setLoading(false);
        }}
        onTimeUpdate={() => setTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
        onError={() => {
          if (audioRef.current?.getAttribute("src")) {
            setError(
              "This preview could not load. Please try again or listen in the app.",
            );
            setLoading(false);
            setPlaying(false);
          }
        }}
      />
      <AnimatePresence>
        {track && (
          <motion.aside
            className={`audio-player ${error ? "has-error" : ""}`}
            aria-label="Recitation preview player"
            initial={{ y: 110, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 110, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 250 }}
          >
            <img src={track.reciter.image} alt="" className="player-portrait" />
            <div className="player-info">
              <strong>{track.name}</strong>
              <span>{track.reciter.shortName}</span>
            </div>
            <button
              className="player-play icon-button"
              aria-label={playing ? "Pause recitation" : "Play recitation"}
              onClick={() => toggle(track.reciter, track.surah)}
            >
              {loading ? (
                <LoaderCircle className="spin" size={21} />
              ) : playing ? (
                <Pause size={21} fill="currentColor" />
              ) : (
                <Play size={21} fill="currentColor" />
              )}
            </button>
            <div className="player-timeline">
              <span>{formatTime(time)}</span>
              {pro ? (
                <input
                  aria-label="Recitation progress"
                  type="range"
                  min="0"
                  max={duration || 1}
                  step="0.1"
                  value={time}
                  onChange={(event) => {
                    if (audioRef.current) {
                      audioRef.current.currentTime = Number(event.target.value);
                      setTime(Number(event.target.value));
                    }
                  }}
                />
              ) : (
                <button
                  type="button"
                  className="seek-lock"
                  aria-label="Seeking is a Pro feature. Activate to see how to unlock Tilawatify Pro."
                  aria-haspopup="dialog"
                  onClick={() => setUpgradeOpen(true)}
                  onKeyDown={(event) => {
                    if (
                      ["ArrowLeft", "ArrowRight", "Home", "End"].includes(
                        event.key,
                      )
                    ) {
                      event.preventDefault();
                      setUpgradeOpen(true);
                    }
                  }}
                >
                  <span className="seek-lock-track" aria-hidden="true">
                    <span
                      className="seek-lock-fill"
                      style={{
                        width: `${duration > 0 ? (time / duration) * 100 : 0}%`,
                      }}
                    />
                  </span>
                  <span className="seek-lock-badge" aria-hidden="true">
                    <Lock size={10} strokeWidth={2} />
                    PRO
                  </span>
                </button>
              )}
              <span>{formatTime(duration)}</span>
            </div>
            <button
              className="icon-button player-volume"
              onClick={() => setMuted(!muted)}
              aria-label={muted ? "Unmute recitation" : "Mute recitation"}
            >
              {muted ? <VolumeX size={19} /> : <Volume2 size={19} />}
            </button>
            <button
              className="icon-button player-close"
              onClick={close}
              aria-label="Close audio player"
            >
              <X size={19} />
            </button>
            <p className="player-error" role="status">
              {error}
            </p>
          </motion.aside>
        )}
      </AnimatePresence>
      <ProUpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </AudioContext.Provider>
  );
}

export function ReciterPlayButton({
  reciter,
  surah = 1,
  className = "",
}: {
  reciter: Reciter;
  surah?: number;
  className?: string;
}) {
  const { track, playing, loading, toggle } = useAudio();
  const active = track?.reciter.id === reciter.id && track.surah === surah;
  return (
    <button
      className={`reciter-play ${active && playing ? "is-playing" : ""} ${className}`}
      aria-label={`${active && playing ? "Pause" : "Play"} ${surahs.find((item) => item.id === surah)?.name || "preview"} by ${reciter.name}`}
      onClick={(event) => {
        event.stopPropagation();
        toggle(reciter, surah);
      }}
    >
      {active && loading ? (
        <LoaderCircle size={19} className="spin" />
      ) : active && playing ? (
        <Pause size={18} fill="currentColor" />
      ) : (
        <Play size={18} fill="currentColor" />
      )}
    </button>
  );
}
