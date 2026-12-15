import { useCart } from "../context/CardContext.jsx";

function CartPage() {
    const { cartItems, removeFromCart, updateQuantity } = useCart();

    const total= cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    return (
        <div className="pt-20 min-h-screen bg-gray-100 p-8">
           <h1 className="text-3xl font-bold mb-6 text-center">Your Cart</h1> 
           {cartItems.length === 0 ? (
                <p className="text-center text-gray-600">Your cart is empty.</p>
            ) : (
                <div className="space-y-4">
                    {cartItems.map((item) => (
                        <div key={item.id} className="bg-white shadow-md rounded-lg p-4 flex items-center gap-4">
                            <div className="flex-1">
                                <h3 className="text-lg font-bold">{item.name}</h3>
                                <p className="text-gray-600">₹{Number(item.price).toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="bg-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-400 transition-colors duration-300">
                                    -
                                </button>
                                <span className="font-bold">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="bg-gray-300 text-gray-700 px-2 py-1 rounded hover:bg-gray-400 transition-colors duration-300">
                                    +
                                </button>
                            </div>
                            <button onClick={() => removeFromCart(item.id)} className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors duration-300">
                                Remove
                            </button>
                        </div>
                    ))}
                    <div className="border-t pt-4 mt-4 flex justify-between items-center">
                        <h2 className="text-xl font-bold">Total: ₹{total.toFixed(2)}</h2>
                    </div>
                </div>
            )}
        </div>
    )
}
export default CartPage;