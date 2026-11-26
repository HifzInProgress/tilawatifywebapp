import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type RedeemResult = "pro" | "discount" | "invalid";

type PersistedPro = { pro: boolean; discount: boolean; unlockedAt: number | null };

const STORAGE_KEY = "tilawatify:pro";
const BASE_PRICE = 500;
const DISCOUNT_RATE = 0.1;

function readPersisted(): PersistedPro {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { pro: false, discount: false, unlockedAt: null };
    const parsed = JSON.parse(raw) as Partial<PersistedPro>;
    return {
      pro: parsed.pro === true,
      discount: parsed.discount === true,
      unlockedAt:
        typeof parsed.unlockedAt === "number" ? parsed.unlockedAt : null,
    };
  } catch {
    return { pro: false, discount: false, unlockedAt: null };
  }
}

const ProContext = createContext<{
  pro: boolean;
  discount: boolean;
  price: number;
  /** Never returns or logs the codes themselves — only the outcome. */
  applyCode: (code: string) => RedeemResult;
  reset: () => void;
} | null>(null);

export function ProProvider({ children }: { children: ReactNode }) {
  // Lazy initializer: storage is read exactly once, before any write effect
  // can run — so persisted Pro state can never be clobbered on mount.
  const [state, setState] = useState<PersistedPro>(() => readPersisted());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* Storage may be unavailable — Pro still works for this session. */
    }
  }, [state]);

  const applyCode = useCallback((code: string): RedeemResult => {
    const normalized = code.trim();
    if (!normalized) return "invalid";
    // The master code is a buyer-only secret and is intentionally never
    // rendered, hinted at, or prefilled anywhere in the interface.
    if (/^tilawatifypro0$/i.test(normalized)) {
      setState((previous) => ({ ...previous, pro: true, unlockedAt: Date.now() }));
      return "pro";
    }
    if (/^tilawatify10$/i.test(normalized)) {
      setState((previous) => ({ ...previous, discount: true }));
      return "discount";
    }
    return "invalid";
  }, []);

  const reset = useCallback(
    () => setState({ pro: false, discount: false, unlockedAt: null }),
    [],
  );

  const price = state.discount
    ? Math.round(BASE_PRICE * (1 - DISCOUNT_RATE))
    : BASE_PRICE;

  return (
    <ProContext.Provider value={{ pro: state.pro, discount: state.discount, price, applyCode, reset }}>
      {children}
    </ProContext.Provider>
  );
}

export function usePro() {
  const context = useContext(ProContext);
  if (!context) throw new Error("usePro must be used within a ProProvider");
  return context;
}
