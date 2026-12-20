import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {authFetch, getSessionVersion} from "../utils/auth";
import RatingSummary from "./RatingSummary";


function ReviewSection({ productId, onRatingChange }) {
    const {isLoggedIn,sessionVersion} = useAuth();

    const [data, setData] = useState(null);

    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");

    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const endpoint =`/api/products/${productId}/reviews/`;

    useEffect(() => {
        const controller = new AbortController();
        const version = getSessionVersion();
        setData(null);
        setRating(0);
        setComment("");
        setError("");

        const loadReviews = async () => {
            try {
                const response = await authFetch(
                    endpoint,
                    {
                        signal: controller.signal
                    }
                );
                if (!response.ok) {

                    throw new Error("Failed to load reviews");
                }
                const result = await response.json();
                if (
                    controller.signal.aborted ||
                    version !== getSessionVersion()
                ) {
                    return;
                }
                setData(result);
                setRating(
                    result.my_review?.rating || 0
                );
                setComment(
                    result.my_review?.comment || ""
                );
            } catch (error) {
                if (
                    error.name !== "AbortError" &&
                    !controller.signal.aborted &&
                    version === getSessionVersion()
                ) {
                    setError(error.message);
                }
            }
        };

        loadReviews();

        return () => controller.abort();

    }, [endpoint, sessionVersion, isLoggedIn]);

    const mutateReview = async (method) => {
        if (method === "PUT" && rating === 0) {
            setError("Please select a rating");
            return;
        }

        setSaving(true);
        setError("");

        const version = getSessionVersion();

        try {
            const options = {
                method: method
            };

            if (method === "PUT") {
                options.headers = {
                    "Content-Type": "application/json"
                };

                options.body = JSON.stringify({
                    rating: rating,
                    comment: comment
                });
            }

            const response = await authFetch(
                endpoint,
                options
            );

            if (!response.ok) {
                throw new Error("Unable to save changes");
            }

            const result = await response.json();

            if (version !== getSessionVersion()) {
                return;
            }

            setData(result);

            setRating(result.my_review?.rating || 0);

            setComment(result.my_review?.comment || "");

            onRatingChange?.({
                average_rating: result.average_rating,
                review_count: result.review_count
            });

        } catch (error) {

            if (version === getSessionVersion()) {
                setError(error.message);
            }

        } finally {
            setSaving(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        mutateReview("PUT");
    };

    return (
        <section className="space-y-6">
            <h2 className="text-2xl font-bold">
                Customer Reviews
            </h2>
            {error && (
                <p role="alert" className="text-red-600">
                    {error}
                </p>
            )}
            {!data ? (
                !error && <p>Loading reviews...</p>
            ) : (
                <>
                    {/* Rating Summary */}
                    <div className="bg-white rounded-2xl
                                    border border-stone-200 p-6">
                        <RatingSummary
                            rating={data.average_rating}
                            reviewCount={data.review_count}
                        />
                        <div className="mt-4 space-y-2">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count =
                                    data.distribution[star] || 0;
                                const percentage = data.review_count
                                    ? count / data.review_count * 100
                                    : 0;
                                return (
                                    <div
                                        key={star}
                                        className="flex items-center gap-3"
                                    >
                                        <span className="text-sm">
                                            {star} ★
                                        </span>
                                        <div className="flex-1 h-2
                                                        bg-stone-200
                                                        rounded-full">
                                            <div
                                                className="h-2 bg-amber-500
                                                           rounded-full"
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            />
                                        </div>
                                        <span className="text-sm">
                                            {count}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    {/* Review Form */}
                    {isLoggedIn ? (
                        <form
                            onSubmit={handleSubmit}
                            className="bg-white border
                                       rounded-2xl p-6 space-y-4"
                        >
                            <h3 className="font-semibold text-lg">
                                {data.my_review
                                    ? "Edit Your Review"
                                    : "Write a Review"}
                            </h3>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        aria-label={`Rate ${star} stars`}
                                        aria-pressed={rating === star}
                                        className="text-amber-500"
                                    >
                                        <Star
                                            size={30}
                                            fill={rating >= star
                                                ? "currentColor"
                                                : "none"}
                                        />
                                    </button>
                                ))}
                            </div>
                            <textarea
                                value={comment}
                                onChange={(e) =>
                                    setComment(e.target.value)}
                                placeholder="Share your experience..."
                                maxLength={1000}
                                rows={4}
                                className="w-full border
                                           rounded-lg p-3"
                            />
                            <button
                                type="submit"
                                disabled={saving || rating === 0}
                                className="bg-emerald-900 text-white
                                           rounded-lg px-5 py-2
                                           disabled:opacity-50"
                            >
                                {saving
                                    ? "Saving..."
                                    : "Submit Review"}
                            </button>
                            {data.my_review && (
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => mutateReview("DELETE")}
                                    className="ml-4 text-red-600"
                                >
                                    Delete My Review
                                </button>
                            )}
                        </form>
                    ) : (
                        <Link
                            to="/login"
                            state={{
                                from: `/products/${productId}`
                            }}
                            className="text-emerald-800 underline"
                        >
                            Login to write a review
                        </Link>
                    )}
                    {/* Existing Reviews */}
                    {data.reviews.length === 0 ? (
                        <p className="text-stone-500">
                            Be the first to review this product.
                        </p>
                    ) : (
                        data.reviews.map((review) => (
                            <div
                                key={review.id}
                                className="bg-white border border-stone-200
                                           rounded-xl p-5 space-y-2"
                            >
                                <h3 className="font-semibold">
                                    {review.username}
                                </h3>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <Star
                                            key={star}
                                            size={16}
                                            className="text-amber-500"
                                            fill={
                                                review.rating >= star
                                                    ? "currentColor"
                                                    : "none"
                                            }
                                        />
                                    ))}
                                </div>
                                <p className="text-stone-600">
                                    {review.comment}
                                </p>
                                <p className="text-xs text-stone-400">
                                    {new Date(review.updated_at)
                                        .toLocaleDateString("en-IN")}
                                </p>
                            </div>
                        ))
                    )}
                    {data.review_count > 20 && (
                        <p className="text-sm text-stone-500">
                            Showing the 20 most recent reviews.
                        </p>
                    )}
                </>
            )}
        </section>
    );
}

export default ReviewSection;
