"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { EditorState } from "@/types";
import { pickSample } from "@/lib/samples";
import { DEFAULT_STATE, hashToState, stateToHash } from "@/lib/url-state";

type EditorStore = {
  state: EditorState;
  /** True until the client has restored state from the URL hash. */
  hydrated: boolean;
  /** True while the user has not typed anything over the seeded sample. */
  isSample: boolean;
  update: <K extends keyof EditorState>(key: K, value: EditorState[K]) => void;
  setCode: (code: string) => void;
  reset: () => void;
  shareUrl: () => string;
};

const EditorStateContext = createContext<EditorStore | null>(null);

export function EditorStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EditorState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [isSample, setIsSample] = useState(true);
  const skipHashWrite = useRef(true);

  // Restore from the URL hash (or seed a sample) after mount so SSR markup and the
  // first client render always match.
  useEffect(() => {
    const fromHash = hashToState(window.location.hash);
    if (Object.keys(fromHash).length > 0) {
      setState({ ...DEFAULT_STATE, ...fromHash });
      setIsSample(false);
    } else {
      const sample = pickSample();
      setState({ ...DEFAULT_STATE, code: sample.code, title: sample.title });
      setIsSample(true);
    }
    setHydrated(true);
  }, []);

  // Mirror state into the hash, debounced so typing does not thrash history.
  useEffect(() => {
    if (!hydrated) return;
    if (skipHashWrite.current) {
      skipHashWrite.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      const hash = stateToHash(state);
      const url = `${window.location.pathname}${window.location.search}${hash ? `#${hash}` : ""}`;
      window.history.replaceState(null, "", url);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [state, hydrated]);

  const update = useCallback<EditorStore["update"]>((key, value) => {
    setState((previous) => (previous[key] === value ? previous : { ...previous, [key]: value }));
  }, []);

  const setCode = useCallback((code: string) => {
    setIsSample(false);
    setState((previous) => (previous.code === code ? previous : { ...previous, code }));
  }, []);

  const reset = useCallback(() => {
    setIsSample(false);
    setState((previous) => ({ ...DEFAULT_STATE, code: "", title: previous.title }));
  }, []);

  const shareUrl = useCallback(() => {
    const hash = stateToHash(state);
    return `${window.location.origin}${window.location.pathname}${hash ? `#${hash}` : ""}`;
  }, [state]);

  const value = useMemo<EditorStore>(
    () => ({ state, hydrated, isSample, update, setCode, reset, shareUrl }),
    [state, hydrated, isSample, update, setCode, reset, shareUrl],
  );

  return <EditorStateContext.Provider value={value}>{children}</EditorStateContext.Provider>;
}

export function useEditorState(): EditorStore {
  const context = useContext(EditorStateContext);
  if (!context) {
    throw new Error("useEditorState must be used inside an EditorStateProvider");
  }
  return context;
}
