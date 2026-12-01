"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type IntroState = {
  /** True once the preloader curtain starts lifting — page intros key off this. */
  introDone: boolean;
  setIntroDone: (v: boolean) => void;
};

const IntroContext = createContext<IntroState>({
  introDone: true,
  setIntroDone: () => {},
});

export function IntroProvider({ children }: { children: ReactNode }) {
  const [introDone, setIntroDone] = useState(false);
  const value = useMemo(() => ({ introDone, setIntroDone }), [introDone]);
  return <IntroContext.Provider value={value}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);
