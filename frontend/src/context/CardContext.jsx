import {createContext, useState, useEffect, useContext} from 'react';
import { authFetch, getToken } from '../utils/auth';

const CardContext = createContext();

export const CardProvider = ({children}) => {
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [cartItems, setCartItems] = useState([]);
    const [total, setTotal] = useState(0);
    console.log(cartItems)

    //Fetch cart items from backend
    const fetchCart = async () => {
        if (!getToken()){
            setCartItems([]);
            setTotal(0);
        }
        try {
            const response = await authFetch(`${BASE_URL}/api/cart/`);
            if(!response.ok){
                throw new Error(
                    `Failed to fetch cart:${response.status}`
                );
            }

            const data = await response.json();
            setCartItems(data.items || []);
            setTotal(data.total || 0);
            
        } catch (error) {
            console.error('Error fetching cart items:', error);
        }
    }

    useEffect(() => {
        fetchCart();
    }, []);

    //Add item to cart
    const addToCart = async (productId) => {
        try {
            await authFetch(`${BASE_URL}/api/cart/add/`, {
                method: 'POST',
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({product_id:productId})
            });
            fetchCart(); // Refresh cart after adding item
        } catch (error) {
            console.error('Error adding item to cart:', error);
        }
    };

    //Remove item from cart
    const removeFromCart = async (itemId) => {
        try {
            await authFetch(`${BASE_URL}/api/cart/remove/`, {
                method: 'POST',
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({item_id:itemId})
            });
            fetchCart(); // Refresh cart after removing item
        } catch (error) {
            console.error('Error removing item from cart:', error);
        }
    };

    //Update item quantity
    const updateQuantity =  async (itemId, quantity) => {
        if (quantity < 1) {
            await removeFromCart(id);
            return;
        }   
        try {
            await authFetch(`${BASE_URL}/api/cart/update/`, {
                method: 'POST',
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({item_id:itemId, quantity})
            });
            fetchCart(); // Refresh cart after updating quantity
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