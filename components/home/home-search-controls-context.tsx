"use client";

import { createContext, useContext } from "react";

export type HomeSearchControls = {
  query: string;
  selectedCategory: string;
  openNowOnly: boolean;
  setQuery: (value: string) => void;
  setSelectedCategory: (value: string) => void;
  setOpenNowOnly: (value: boolean) => void;
  scrollToResultsArea: () => void;
};

export const HomeSearchControlsContext =
  createContext<HomeSearchControls | null>(null);

export function useHomeSearchControls(): HomeSearchControls | null {
  return useContext(HomeSearchControlsContext);
}
