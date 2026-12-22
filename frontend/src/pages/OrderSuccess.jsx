import { CheckCircle, ArrowRight } from "lucide-react";
import { Link, useLocation, Navigate } from "react-router-dom";

const OrderSuccess = () => {
  const location = useLocation();
  const orderId = location.state?.orderId;
  const paymentMethod = location.state?.paymentMethod;

  if (!orderId) {
    return <Navigate to="/shop" replace />;
  }

  return (
    <div className="min-h-screen bg-stone-50
                    flex items-center justify-center px-4 py-12">

      <div className="bg-white border border-gray-200
                      rounded-3xl shadow-sm p-8 md:p-12
                      max-w-lg w-full text-center">

        <div className="w-24 h-24 bg-emerald-100
                        rounded-full flex items-center
                        justify-center mx-auto mb-6">

          <CheckCircle size={56} className="text-emerald-600"/>

        </div>

        <h1 className="text-3xl font-bold text-gray-900 mb-3">
          Order Placed Successfully!
        </h1>

        <p className="text-gray-500 mb-8">
          Thank you for shopping with us.
          Your order has been placed successfully.
        </p>

        <div className="bg-stone-50 rounded-xl p-5 space-y-4 mb-8">

          <div className="flex justify-between">
            <span className="text-gray-500">Order ID</span>
            <span className="font-semibold">#{orderId}</span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Payment Method</span>
            <span className="font-semibold">{paymentMethod === "COD"
                ? "Cash on Delivery"
                : paymentMethod === "ONLINE"
                ? "Online Payment"
                : "Not specified"}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-500">Order Status</span>
            <span className="text-emerald-600 font-semibold">
              Confirmed
            </span>
          </div>

        </div>

        <Link
          to="/shop"
          className="flex items-center justify-center gap-2
                     bg-emerald-700 hover:bg-emerald-800
                     text-white rounded-xl py-3 font-semibold
                     transition-colors">
          Continue Shopping
          <ArrowRight size={18} />
        </Link>

      </div>
    </div>
  );
};

export default OrderSuccess;