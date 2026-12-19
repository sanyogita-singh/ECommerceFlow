import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useCart } from "../context/CardContext.jsx";

function ProductDetail() {
    const { id } = useParams();
    const baseURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [product,setProduct] = useState(null);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState(null);
    const { addToCart } = useCart();

    useEffect(() => {
        fetch(`${baseURL}/api/products/${id}`)
        .then((response) =>{
            if(!response.ok){
                throw new Error("Failed to fetch product details");
            }
            return response.json();
        })
        .then((data) => {
            setProduct(data);
            setLoading(false);
        })
        .catch((error) => {
            setError(error.message);
            setLoading(false);
        });
    }, [id, baseURL]);

    if (loading) {
        return <p>Loading...</p>;
    }
    if (error) {
        return <p>Error: {error}</p>;
    }
    if (!product) {
        return <p>Product not found</p>;
    }

    const handleAddToCart = () => {
        if (!localStorage.getItem("authToken")) {
            window.location.href = "/login";
            return;
        }
        addToCart(product.id);
        console.log(`Product ${product.id} added to cart`);
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 py-10">
            <div className="bg-white shadow-md rounded-2xl max-w-3xl w-full p-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                    <img src={baseURL + product.image} alt={product.name} className="w-full h-48 object-cover rounded-t-xl" />
                    <div className="flex flex-col gap-4">
                        <h2 className="text-lg font-bold p-4">{product.name}</h2>
                        <p className="text-gray-600 font-medium p-4">₹{product.price}</p>
                        <p className="text-gray-600 font-medium p-4">{product.description}</p>
                        <button onClick={handleAddToCart} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors duration-300">Add to Cart 🛒</button>
                        <div className="flex gap-4 mt-4">
                            <Link
                                to="/shop"
                                className="text-emerald-800 hover:underline">
                                ← Back to Products
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
export default ProductDetail;
