import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { useCart } from "../context/CardContext.jsx";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import RatingSummary from "../components/RatingSummary";
import ReviewSection from "../components/ReviewSection";
import {ShoppingBag,Minus,Plus,ImageOff} from "lucide-react";

function ProductDetail() {
    const { id } = useParams();
    const baseURL = import.meta.env.VITE_DJANGO_BASE_URL;
    const [product,setProduct] = useState(null);
    const [relatedProducts, setRelatedProducts] =useState([]);
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [loading,setLoading] = useState(true);
    const [error,setError] = useState(null);
    const [message, setMessage] = useState("");
    const { addToCart } = useCart();
    const { isLoggedIn, status } = useAuth();
    const navigate = useNavigate();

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
        return <p className="text-center p-16">Loading...</p>;
    }
    if (error) {
        return <p className="text-center p-16">{error}</p>;
    }
    if (!product) return null;

    const imageUrl = product.image
        ? new URL(product.image, baseURL).href
        : null;

    const formattedPrice =
        new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(Number(product.price));

    const handleAddToCart = async () => {
        if (status==='loading'){
            return;
        }
        if (!isLoggedIn){
            navigate("/login",{
                state:{from:`/products/${id}`}
        });
        return;
    }
    await addToCart(product.id,quantity);
};

    return (

        <main className="max-w-7xl mx-auto px-4
                         md:px-8 py-8 space-y-12">

            {/* Breadcrumb */}

            <div className="text-sm text-stone-500">

                <Link to="/">Home</Link>

                {" / "}

                <Link to="/shop">Shop</Link>

                {" / "}

                {product.name}

            </div>

            {/* Product Information */}

            <section className="grid grid-cols-1
                                md:grid-cols-2 gap-10">

                {/* Product Image */}

                <div className="bg-white border
                                border-stone-200
                                rounded-2xl overflow-hidden
                                aspect-square">

                    {imageUrl ? (

                        <img
                            src={imageUrl}
                            alt={product.name}
                            className="w-full h-full
                                       object-contain p-6"
                        />

                    ) : (

                        <div className="h-full flex flex-col
                                        items-center justify-center
                                        gap-2 bg-stone-100
                                        text-stone-400">

                            <ImageOff size={48} />

                            <p>No image available</p>

                        </div>

                    )}

                </div>

                {/* Details */}

                <div className="space-y-6">

                    <p className="uppercase text-sm
                                  text-stone-500 tracking-wide">

                        {product.category?.name}

                    </p>

                    <h1 className="text-3xl md:text-4xl
                                   font-bold">

                        {product.name}

                    </h1>

                    <RatingSummary
                        rating={product.average_rating}
                        reviewCount={product.review_count}
                    />

                    <p className="text-3xl font-bold
                                  text-emerald-900">

                        {formattedPrice}

                    </p>

                    <p className="text-stone-600 leading-relaxed">

                        {product.description ||
                            "No description available."}

                    </p>

                    {/* Quantity Selector */}

                    <div className="space-y-2">

                        <p className="font-medium">
                            Quantity
                        </p>

                        <div className="inline-flex items-center
                                        border rounded-lg overflow-hidden">

                            <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={quantity === 1}
                                onClick={() =>
                                    setQuantity((q) =>
                                        Math.max(1, q - 1))}
                                className="p-3 hover:bg-stone-100
                                           disabled:opacity-40"
                            >
                                <Minus size={18} />
                            </button>

                            <span className="px-5 font-semibold">
                                {quantity}
                            </span>

                            <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={quantity === 99}
                                onClick={() =>
                                    setQuantity((q) =>
                                        Math.min(99, q + 1))}
                                className="p-3 hover:bg-stone-100
                                           disabled:opacity-40"
                            >
                                <Plus size={18} />
                            </button>

                        </div>

                    </div>

                    {/* Add To Cart */}

                    <button
                        onClick={handleAddToCart}
                        disabled={adding || status === "loading"}
                        className="w-full flex items-center justify-center
                                   gap-3 bg-emerald-900 text-white
                                   rounded-xl px-6 py-4
                                   hover:bg-emerald-800
                                   disabled:opacity-50"
                    >

                        <ShoppingBag size={22} />

                        {adding ? "Adding..." : "Add to Cart"}

                    </button>

                    {message && (

                        <p role="status" className="text-sm">
                            {message}
                        </p>

                    )}

                </div>

            </section>

            {/* Customer Reviews */}

            <ReviewSection
                key={product.id}
                productId={product.id}
                onRatingChange={(summary) => {

                    setProduct((current) =>
                        current?.id === product.id

                            ? {
                                ...current,
                                ...summary
                            }

                            : current
                    );
                }}
            />

            {/* Related Products */}

            {relatedProducts.length > 0 && (

                <section className="space-y-6">

                    <h2 className="text-2xl font-bold">
                        Related Products
                    </h2>

                    <div className="grid grid-cols-1
                                    sm:grid-cols-2
                                    lg:grid-cols-4 gap-6">

                        {relatedProducts.map((item) => (

                            <ProductCard
                                key={item.id}
                                product={item}
                            />

                        ))}

                    </div>

                </section>

            )}

        </main>
    );
}

export default ProductDetail;

