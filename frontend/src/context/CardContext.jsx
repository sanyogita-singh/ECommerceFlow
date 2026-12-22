import { authFetch, getToken, getSessionVersion } from '../utils/auth';
import { CardContext } from "./cart-context";
import { useAuth } from "./auth-context";
import { useCallback, useEffect, useRef, useState } from 'react';


async function readCartResponse(response) {
    const data = await response.json()
        .catch(() => null);
    if (!response.ok) {
        const message =
            data?.detail ||
            data?.quantity?.[0] ||
            data?.item_id?.[0] ||
            data?.product_id?.[0] ||
            `Cart request failed (${response.status})`;
        throw new Error(message);
    }
    if (!data) {
        throw new Error("Invalid cart response");
    }
    return data;
}

export const CardProvider = ({children}) => {
    const BASE_URL = window.location.origin;
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const { status, sessionVersion } = useAuth();
    const [cartLoading, setCartLoading] = useState(false);
    const [cartBusy, setCartBusy] = useState(false);
    const [cartError, setCartError] = useState("");
    const requestRef = useRef(0);
    const mutationRef = useRef(null);

    const applyCart = useCallback((cart) => {
        if (!cart || !Array.isArray(cart.items)) {
            throw new Error("Invalid cart data");
        }
        setCartItems(cart.items);
        setTotal(Number(cart.total || 0));
    }, []);

    //Fetch cart items from backend
    const fetchCart = useCallback(async (signal) => {
        if (!getToken()){
            return;
        }
        const version = getSessionVersion();
        const requestId = ++requestRef.current;
        const isCurrent = () =>
            version === getSessionVersion() &&
            requestId === requestRef.current &&
            !signal?.aborted;
        setCartLoading(true);
        setCartError("");

        try {
            const response = await authFetch(`${BASE_URL}/api/cart/`,{signal});
            const data = await readCartResponse(
                response
            );
            if (isCurrent()) {
                applyCart(data);
            }
        } catch (error) {
            if (error.name !== "AbortError" && isCurrent()){
            setCartError(error.message);
            }
        } finally {
            if (isCurrent()) {
                setCartLoading(false);
            }
        }
    },[BASE_URL,applyCart]);

    /* eslint-disable react-hooks/set-state-in-effect -- Reset cart state when the authentication session changes. */

    useEffect(() => {
        const controller = new AbortController();
        requestRef.current++;
        mutationRef.current = null;
        setCartItems([]);
        setTotal(0);
        setCartError("");
        setCartBusy(false);
        setCartLoading(false);
        if (status === "authenticated") {
            fetchCart(controller.signal);
        }
        return () => controller.abort();
    }, [status, sessionVersion, fetchCart]);

/* eslint-enable react-hooks/set-state-in-effect */

        const mutateCart = async (path, payload) => {
        if (!getToken()) return false;
        const version = getSessionVersion();
        if (mutationRef.current?.version === version) {
            return false;
        }
        const operation = { version };
        mutationRef.current = operation;
        const isCurrent = () =>
            version === getSessionVersion() &&
            mutationRef.current === operation;
        setCartBusy(true);
        setCartError("");
        try {
            const response = await authFetch(
                `${BASE_URL}${path}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );
            const data = await readCartResponse(
                response
            );
            if (!isCurrent()) return false;
            applyCart(data.cart);
            // Prevent an older GET response from
            // overwriting the updated cart
            requestRef.current++;
            setCartLoading(false);
            setCartError("");
            return true;
        } catch (error) {
            if (isCurrent()) {
                setCartError(error.message);
            }
            return false;
        } finally {
            if (mutationRef.current === operation) {
                mutationRef.current = null;
                if (version === getSessionVersion()) {
                    setCartBusy(false);
                }
            }
        }
    };



        const addToCart = (productId, quantity = 1) => {
        return mutateCart("/api/cart/add/", {product_id: productId,quantity: quantity});
    };

    const removeFromCart = (itemId) => {
        return mutateCart("/api/cart/remove/", {item_id: itemId});
    };

    const updateQuantity = (itemId, quantity) => {
        return mutateCart("/api/cart/update/", {item_id: itemId,quantity: quantity});
    };

    const clearCart = () => {
        requestRef.current++;
        setCartItems([]);
        setTotal(0);
        setCartError("");
        setCartLoading(false);
    };

    return (
        <CardContext.Provider value={{cartItems,total,cartLoading,cartBusy,cartError, fetchCart,addToCart, removeFromCart, updateQuantity, clearCart}}>
            {children}
        </CardContext.Provider>
    );
};
