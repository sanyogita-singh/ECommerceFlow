import { useState } from 'react';
import  { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/cart-context';
import { authFetch } from '../utils/auth';
import {ArrowLeft,ShoppingBag,MapPin,Wallet,ArrowRight,CreditCard,Banknote} from "lucide-react";


function CheckOutPage() {
    const BASE_URL = window.location.origin;
    const navigate = useNavigate();
    const { cartItems, total, clearCart, cartLoading, cartBusy} = useCart();

    const [form, setForm] = useState({
        name:"",
        address:"",
        phone:"",
        payment_method:"COD",
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({...prev,[name]:value}));
    };

    const handleSubmit = async(e)=>{
        e.preventDefault();

        if (loading || cartBusy || cartLoading) return;

        if (form.payment_method === "ONLINE") {
          setMessage("Online payment is currently unavailable.");
          return;
        }
        setLoading(true);
        setMessage("");
        try {
            const response = await authFetch(`${BASE_URL}/api/orders/create/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(form),
            });
            const data = await response.json();
            if (!response.ok) {
                setMessage(
                    data.error || data.detail || Object.values(data).flat().join(" ") || "Checkout failed."
                );
                return;
            }
            if(response.status === 201){
                clearCart();
                navigate("/order-success", {state: {orderId: data.order_id,
                    paymentMethod: form.payment_method},
                    replace: true
                });
            }else{
                setMessage("CheckOut Failed!");
            }
    } catch {
        setMessage("CheckOut Failed!");
    } finally {
        setLoading(false);
    }     
    };


    return (
        <div className="min-h-screen bg-stone-50 py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2
                   text-gray-600 hover:text-emerald-700 mb-6">
        <ArrowLeft size={18} />
        Back to Cart
      </Link>
      <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
        Checkout
      </h1>
      <p className="text-gray-500 mb-8">
        Review your items and complete your order.
      </p>
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Customer Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl
                          border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <MapPin className="text-emerald-700" />
              <h2 className="text-xl font-semibold">
                Customer Details
              </h2>
            </div>
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium mb-2">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="w-full border border-gray-300
                             rounded-lg px-4 py-3 outline-none
                             focus:ring-2 focus:ring-emerald-500"/>
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium mb-2">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter your 10-digit phone number"
                  autoComplete="tel-national"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  required
                  className="w-full border border-gray-300
                             rounded-lg px-4 py-3 outline-none
                             focus:ring-2 focus:ring-emerald-500"/>
              </div>
              <div>
                <label
                  htmlFor="address"
                  className="block text-sm font-medium mb-2">
                  Address
                </label>
                <textarea
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House number, street, city, state and PIN code"
                  autoComplete="street-address"
                  rows={4}
                  required
                  className="w-full border border-gray-300
                             rounded-lg px-4 py-3 outline-none
                             focus:ring-2 focus:ring-emerald-500"/>
              </div>
            </div>
          </div>
          {/* Payment Method */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-5">
                <Wallet className="text-emerald-700" />
                <h2 className="text-xl font-semibold">
                Payment Method
                </h2>
            </div>
            <div className="space-y-4">
                {/* Cash on Delivery */}
                <label
                className={`flex items-center gap-4 border rounded-xl
                            p-4 cursor-pointer transition-all
                    ${form.payment_method === "COD"
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-gray-200 hover:border-emerald-300"
                    }`}>
                <input
                    type="radio"
                    name="payment_method"
                    value="COD"
                    checked={form.payment_method === "COD"}
                    onChange={handleChange}
                    className="accent-emerald-600 w-5 h-5"/>
                <Banknote className="text-emerald-700" />
                <div>
                    <p className="font-medium">Cash on Delivery</p>
                    <p className="text-sm text-gray-500">
                    Pay when you receive your order.
                    </p>
                </div>
                </label>
                {/* Online Payment */}
                <label
                className={`flex items-center gap-4 border rounded-xl
                            p-4 cursor-pointer transition-all
                    ${form.payment_method === "ONLINE"
                    ? "border-emerald-500 bg-emerald-50"
                    : "border-gray-200 hover:border-emerald-300"
                    }`}>
                <input
                    type="radio"
                    name="payment_method"
                    value="ONLINE"
                    checked={form.payment_method === "ONLINE"}
                    onChange={handleChange}
                    className="accent-emerald-600 w-5 h-5"/>
                <CreditCard className="text-emerald-700" />
                <div>
                    <p className="font-medium">Pay Online</p>
                    <p className="text-sm text-gray-500">
                    UPI, credit card, debit card and net banking.
                    </p>
                </div>
                </label>
            </div>
            </div>
        </div>    
        {/* Order Summary */}
        <div className="bg-white border border-gray-200
                        rounded-2xl p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-3 mb-6">
            <ShoppingBag className="text-emerald-700" />
            <h2 className="text-xl font-semibold">
              Order Summary
            </h2>
          </div>
          <div className="space-y-4 max-h-80 overflow-y-auto">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex justify-between items-start
                           gap-4 border-b border-gray-100 pb-4">
                <div>
                  <p className="font-medium text-gray-800">
                    {item.product_name}
                  </p>
                  <p className="text-sm text-gray-500">
                    Qty: {item.quantity}
                  </p>
                </div>
                <p className="font-semibold shrink-0">
                  ₹{Number(item.subtotal).toFixed(2)}
                </p>
              </div>
            ))}
            {cartItems.length === 0 && (
              <p className="text-gray-500 text-sm">
                Your cart is empty.
              </p>
            )}
          </div>
          <div className="mt-6 space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{Number(total).toFixed(2)}</span>
            </div>
            <div className="border-t pt-4 mt-4
                            flex justify-between items-center">
              <span className="font-semibold text-lg">
                Total Amount
              </span>
              <span className="text-xl font-bold
                               text-emerald-700">
                ₹{Number(total).toFixed(2)}
              </span>
            </div>
          </div>
          {message && (
            <p
              role="alert"
              className="bg-red-50 border border-red-200
                        text-red-600 text-sm p-3 rounded-lg"
            >
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={loading || cartLoading || cartBusy || cartItems.length === 0}
            className="w-full mt-6 bg-emerald-700
                       hover:bg-emerald-800 text-white
                       py-3 rounded-xl font-semibold
                       flex items-center justify-center gap-2
                       transition-colors
                       disabled:opacity-50
                       disabled:cursor-not-allowed">
            {loading ? "Placing order..." : "Place Order"}
            <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </div>
  </div>
);
}
export default CheckOutPage;