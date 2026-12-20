import { Link } from "react-router-dom";
import { ImageOff } from "lucide-react";
import RatingSummary from "./RatingSummary";

function ProductCard({ product }) {

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const imageUrl = product.image
        ? new URL(product.image, BASEURL).href
        : null;

    const formattedPrice = new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }
    ).format(Number(product.price));

    return (

        <Link
            to={`/products/${product.id}`}
            className="group block bg-white border
                       border-stone-200 rounded-2xl
                       overflow-hidden hover:shadow-lg
                       transition-all duration-300"
        >

            {/* Product Image */}

            <div className="aspect-4/3 bg-stone-100
                            overflow-hidden">

                {imageUrl ? (

                    <img
                        src={imageUrl}
                        alt={product.name}
                        loading="lazy"
                        className="w-full h-full object-contain
                                   p-4 group-hover:scale-105
                                   transition-transform duration-300"
                    />

                ) : (

                    <div className="h-full flex flex-col
                                    items-center justify-center
                                    gap-2 text-stone-400">

                        <ImageOff size={32} />

                        <span className="text-sm">
                            No image available
                        </span>

                    </div>

                )}

            </div>

            {/* Product Information */}

            <div className="p-5 space-y-2">

                <p className="text-xs uppercase
                              tracking-wide text-stone-500">

                    {product.category?.name}

                </p>

                <h3 className="font-semibold
                               text-stone-800 line-clamp-2">

                    {product.name}

                </h3>
                
                <RatingSummary
                    rating={product.average_rating}
                    reviewCount={product.review_count}
                />

                <p className="text-xl font-bold text-emerald-900">
                    {formattedPrice}
                </p>

                <span className="inline-block text-sm
                                 text-emerald-800 pt-2">
                    View product →
                </span>

            </div>

        </Link>
    );
}

export default ProductCard;