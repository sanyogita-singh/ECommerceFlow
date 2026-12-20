import {createContext, useState, useEffect, useContext, useCallback} from 'react';
import { authFetch, getToken, getSessionVersion } from '../utils/auth';
import {useAuth} from './AuthContext';

const CardContext = createContext();

export const CardProvider = ({children}) => {
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    const { status, sessionVersion } = useAuth();
    console.log(cartItems)

    //Fetch cart items from backend
    const fetchCart = useCallback(async (signal) => {
        if (!getToken()){
            return;
        }
        const version = getSessionVersion();
        try {
            const response = await authFetch(`${BASE_URL}/api/cart/`,{signal});
            if(!response.ok){
                throw new Error(
                    `Failed to fetch cart:${response.status}`
                );
            }

            const data = await response.json();
            if (
                signal?.aborted || version!==getSessionVersion()
            ) {
                return ;
            }

            setCartItems(data.items || []);
            setTotal(data.total || 0);
            
        } catch (error) {
            if (error.name !== "AbortError"){
            console.error('Error fetching cart items:', error);
        }
    }
    },[BASE_URL]);

    useEffect(() => {
        const controller = new AbortController();
        setCartItems([]);
        setTotal(0);
        if (status === "authenticated") {
            fetchCart(controller.signal);
        }
        return () => controller.abort();
    }, [status, sessionVersion, fetchCart]);

    //Add item to cart
    const addToCart = async (productId, quantity=1) => {
        try {
            const response = await authFetch(`${BASE_URL}/api/cart/add/`, {
                method: 'POST',
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({product_id:productId,quantity:quantity})
            });
            if (!response.ok) {
                throw new Error("Failed to add product to cart");
            }
            await fetchCart(); 
            return true; // Refresh cart after adding item
        } catch (error) {
            console.error('Error adding item to cart:', error);
            return false;
        }
    };

    //Remove item from cart
    const removeFromCart = async (itemId) => {
        try {
            const response = await authFetch(`${BASE_URL}/api/cart/remove/`, {
                method: 'POST',
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({item_id:itemId})
            });
            if (!response.ok) {
                throw new Error("Failed to remove product to cart");
            }
            await fetchCart(); // Refresh cart after removing item
        } catch (error) {
            console.error('Error removing item from cart:', error);
        }
    };

    //Update item quantity
    const updateQuantity =  async (itemId, quantity) => {
        if (quantity < 1) {
            await removeFromCart(itemId);
            return;
        }   
        try {
            const response= await authFetch(`${BASE_URL}/api/cart/update/`, {
                method: 'POST',
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({item_id:itemId, quantity:quantity})
            });
            if (!response.ok) {
                throw new Error("Failed to update product to cart");
            }
            await fetchCart(); // Refresh cart after updating quantity
        } catch (error) {
            console.error('Error updating item quantity:', error);
        }
    };

    //clear cart
    const clearCart = () => {
        setCartItems([]);
        setTotal(0);
    }


    return (
        <CardContext.Provider value={{cartItems,total, addToCart, removeFromCart, updateQuantity, clearCart}}>
            {children}
        </CardContext.Provider>
    );
};
export const useCart = () => useContext(CardContext);