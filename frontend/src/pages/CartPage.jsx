import { useCart } from "../context/CardContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import {ShoppingBag,Trash2,Plus,Minus,ImageOff,ArrowRight} from "lucide-react";


const formatter = new Intl.NumberFormat("en-IN", {style: "currency",currency: "INR"});

function CartPage() {
    const navigate = useNavigate();
    const { cartItems, total, cartLoading, cartBusy, cartError, fetchCart, removeFromCart, updateQuantity } = useCart();
    const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;

    const itemCount = cartItems.reduce((sum, item) => sum + item.quantity,0);
    const disabled = cartBusy || cartLoading;
    
    if (cartLoading && cartItems.length === 0) {
        return (
            <div className="text-center py-24">
                <p className="text-stone-500">
                    Loading your cart...
                </p>
            </div>
        );
    }
    if (cartItems.length === 0) {
        return (
            <main className="max-w-7xl mx-auto
                             px-4 py-24 text-center
                             space-y-5">
                {cartError ? (
                    <>
                        <p className="text-red-600">
                            {cartError}
                        </p>
                        <button
                            onClick={() => fetchCart()}
                            className="bg-emerald-900
                                       text-white rounded-lg
                                       px-6 py-3">
                            Try Again
                        </button>
                    </>
                ) : (
                    <>
                        <ShoppingBag
                            size={64}
                            className="mx-auto text-stone-400"/>
                        <h1 className="text-3xl font-bold">
                            Your cart is empty
                        </h1>
                        <p className="text-stone-500">
                            Discover products in our collection.
                        </p>
                        <Link
                            to="/shop"
                            className="inline-block
                                       bg-emerald-900
                                       text-white px-6 py-3
                                       rounded-lg">
                            Continue Shopping
                        </Link>
                    </>
                )}
            </main>
        );
    }

    return (
        <main className="max-w-7xl mx-auto px-4 md:px-8 py-10">
            <div className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold">
                    Shopping Cart
                </h1>
                <p className="text-stone-500 mt-2">
                    {itemCount} items in your cart
                </p>
            </div>
            {cartError && (
                <div role="alert"
                     className="bg-red-50 text-red-700
                                border border-red-100
                                rounded-lg p-4 mb-6">
                    {cartError}
                </div>
            )}
            <div className="grid grid-cols-1
                            lg:grid-cols-[minmax(0,1fr)_340px]
                            gap-8 items-start">
                {/* Cart Items */}
                <section className="space-y-4">
                    {cartItems.map((item) => {
                        const imageUrl = item.product_image
                            ? new URL(
                                item.product_image,
                                BASE_URL
                            ).href
                            : null;
                        return (
                            <article
                                key={item.id}
                                className="bg-white border
                                           border-stone-200
                                           rounded-2xl p-4
                                           flex flex-wrap
                                           sm:flex-nowrap
                                           items-center gap-4">
                                {/* Product Image */}
                                <div className="w-24 h-24
                                                bg-stone-100
                                                rounded-xl
                                                overflow-hidden
                                                shrink-0">
                                    {imageUrl ? (
                                        <img
                                            src={imageUrl}
                                            alt={item.product_name}
                                            className="w-full h-full
                                                       object-contain p-2"/>
                                    ) : (
                                        <div className="h-full flex
                                                        items-center
                                                        justify-center">
                                            <ImageOff
                                                size={28}
                                                className="text-stone-400"/>
                                        </div>
                                    )}
                                </div>
                                {/* Product Information */}
                                <div className="flex-1 min-w-0
                                                space-y-3">
                                    <Link
                                        to={`/products/${item.product}`}
                                        className="font-semibold
                                                   hover:text-emerald-900">
                                        {item.product_name}
                                    </Link>
                                    <p className="text-stone-500
                                                  text-sm">
                                        {formatter.format(
                                            Number(item.product_price)
                                        )} each
                                    </p>
                                    {/* Quantity Selector */}
                                    <div className="inline-flex
                                                    items-center border
                                                    rounded-lg">
                                        <button
                                            aria-label="Decrease quantity"
                                            disabled={
                                                disabled ||
                                                item.quantity <= 1
                                            }
                                            onClick={() =>
                                                updateQuantity(
                                                    item.id,
                                                    item.quantity - 1
                                                )}
                                            className="p-2
                                                       hover:bg-stone-100
                                                       disabled:opacity-40">
                                            <Minus size={16} />
                                        </button>
                                        <span className="px-4 font-medium">
                                            {item.quantity}
                                        </span>
                                        <button
                                            aria-label="Increase quantity"
                                            disabled={
                                                disabled ||
                                                item.quantity >= 99
                                            }
                                            onClick={() =>
                                                updateQuantity(
                                                    item.id,
                                                    item.quantity + 1
                                                )}
                                            className="p-2
                                                       hover:bg-stone-100
                                                       disabled:opacity-40">
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                </div>
                                {/* Item Subtotal & Remove */}
                                <div className="w-full sm:w-auto
                                                flex sm:flex-col
                                                items-center
                                                sm:items-end
                                                justify-between gap-4">
                                    <p className="font-bold
                                                  text-emerald-900">
                                        {formatter.format(
                                            Number(item.subtotal)
                                        )}
                                    </p>
                                    <button
                                        disabled={disabled}
                                        onClick={() =>
                                            removeFromCart(item.id)}
                                        className="flex items-center
                                                   gap-2 text-red-600
                                                   text-sm
                                                   hover:text-red-800
                                                   disabled:opacity-40">
                                        <Trash2 size={17} />
                                        Remove
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                    <Link
                        to="/shop"
                        className="inline-block
                                   text-emerald-900
                                   font-medium mt-4">
                        ← Continue Shopping
                    </Link>
                </section>
                {/* Order Summary */}
                <aside className="bg-white border
                                  border-stone-200
                                  rounded-2xl p-6
                                  space-y-6
                                  lg:sticky lg:top-24">
                    <h2 className="text-xl font-bold">
                        Order Summary
                    </h2>
                    <div className="space-y-4">
                        <div className="flex justify-between
                                        text-stone-600">
                            <span>Total items</span>
                            <span>{itemCount}</span>
                        </div>
                        <div className="flex justify-between
                                        items-center border-t pt-4">
                            <span className="font-semibold">
                                Cart Total
                            </span>
                            <span className="text-2xl font-bold
                                             text-emerald-900">
                                {formatter.format(total)}
                            </span>
                        </div>
                    </div>
                    <button
                        disabled={disabled}
                        onClick={() => navigate("/checkout")}
                        className="w-full flex items-center
                                   justify-center gap-2
                                   bg-emerald-900 text-white
                                   rounded-xl px-5 py-4
                                   hover:bg-emerald-800
                                   disabled:opacity-50">
                        {cartBusy
                            ? "Updating cart..."
                            : "Proceed to Checkout"}
                        <ArrowRight size={18} />
                    </button>
                </aside>
            </div>
        </main>
    );
}
    
export default CartPage;