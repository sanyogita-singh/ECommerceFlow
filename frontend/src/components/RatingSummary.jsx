import { Star } from "lucide-react";

function RatingSummary({ rating, reviewCount }) {
    if (reviewCount === 0 || rating == null) {
        return (
            <p className="text-sm text-stone-500">
                No reviews yet
            </p>
        );
    }
    return (
        <div className="flex items-center gap-2 text-sm">
            <Star
                size={18}
                fill="#f59e0b"
                className="text-amber-500"
            />
            <span className="font-semibold">
                {Number(rating).toFixed(1)}
            </span>
            <span className="text-stone-500">
                ({reviewCount} reviews)
            </span>
        </div>
    );
}

export default RatingSummary;