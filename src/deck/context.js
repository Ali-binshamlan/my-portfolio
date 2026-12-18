import { createContext, useContext } from "react";

export const DeckContext = createContext({ go: () => {}, index: 0 });
export const useDeck = () => useContext(DeckContext);
