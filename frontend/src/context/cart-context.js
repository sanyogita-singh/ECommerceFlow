import { createContext, useContext } from "react";

export const CardContext = createContext(null);

export function useCart() {
    const context = useContext(CardContext);

    if (!context) {
        throw new Error("useCart must be used inside CardProvider");
    }

    return context;
}