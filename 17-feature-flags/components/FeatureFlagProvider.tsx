"use client";

import React, { createContext, useContext } from "react";
import type { FeatureFlagRule } from "../types/flags";
import { evaluateFlag } from "../lib/flags/evaluator";

interface FlagContextValue {
  flags: Record<string, FeatureFlagRule>;
  userId?: string | null;
}

const FlagContext = createContext<FlagContextValue>({ flags: {}, userId: null });

export function FeatureFlagProvider({
  flags,
  userId,
  children,
}: {
  flags: Record<string, FeatureFlagRule>;
  userId?: string | null;
  children: React.ReactNode;
}) {
  return <FlagContext.Provider value={{ flags, userId }}>{children}</FlagContext.Provider>;
}

export function useFlag(key: string): boolean {
  const { flags, userId } = useContext(FlagContext);
  return evaluateFlag(flags[key], userId);
}
