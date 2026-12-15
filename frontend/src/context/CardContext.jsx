import {createContext, useState, useEffect, useContext} from 'react';

const CardContext = createContext();

export const CardProvider = ({children}) => {
    const [cartItems, setCartItems] = useState([]);

    //Add item to cart
    const addToCart = (product) => {
        const existing = cartItems.find(item => item.id === product.id);
        if(existing){
            setCartItems(cartItems.map(item => item.id === product.id ? {...item, quantity: item.quantity + 1} : item));
        } else {
            setCartItems([...cartItems, {...product, quantity: 1}]);
        }
    };

    //Remove item from cart
    const removeFromCart = (id) => {
        setCartItems(cartItems.filter(item => item.id !== id));
    };

    //Update item quantity
    const updateQuantity = (id, quantity) => {
        if(quantity < 1) return;
        setCartItems(cartItems.map(item => item.id === id ? {...item, quantity} : item));
    };
    

    return (
        <CardContext.Provider value={{cartItems, addToCart, removeFromCart, updateQuantity}}>
            {children}
        </CardContext.Provider>
    );
};
export const useCart = () => useContext(CardContext);