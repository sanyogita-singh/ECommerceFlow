import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

function ProductFilters() {

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [categories, setCategories] = useState(null);

    const [error, setError] = useState("");

    const [rangeError, setRangeError] = useState("");

    const [searchParams, setSearchParams] =
        useSearchParams();

    const currentCategory =
        searchParams.get("category") || "";

    const currentMin =
        searchParams.get("min_price") || "";

    const currentMax =
        searchParams.get("max_price") || "";

    // Fetch categories from Django backend

    useEffect(() => {
        const controller = new AbortController();

        fetch(`${BASEURL}/api/categories/`, {
            signal: controller.signal
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        "Failed to fetch categories"
                    );
                }

                return response.json();
            })
            .then(setCategories)
            .catch((error) => {
                if (error.name !== "AbortError") {
                    setError(error.message);
                }
            });

        return () => controller.abort();

    }, [BASEURL]);

    // Apply filters

    const handleApply = (e) => {
        e.preventDefault();

        const formData = new FormData(e.currentTarget);

        const category = formData.get("category");
        const minPrice = formData.get("min_price");
        const maxPrice = formData.get("max_price");

        if (
            minPrice !== "" &&
            maxPrice !== "" &&
            Number(minPrice) > Number(maxPrice)
        ) {
            setRangeError(
                "Minimum price cannot exceed maximum price."
            );
            return;
        }

        setRangeError("");

        const params = new URLSearchParams(searchParams);

        const values = {
            category: category,
            min_price: minPrice,
            max_price: maxPrice
        };

        Object.entries(values).forEach(([key, value]) => {
            if (value !== "") {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        });

        params.delete("page");

        setSearchParams(params);
    };

    // Clear filters

    const handleClear = (e) => {
        const params = new URLSearchParams(searchParams);

        params.delete("category");
        params.delete("min_price");
        params.delete("max_price");
        params.delete("page");

        e.currentTarget.form.reset();

        setRangeError("");
        setSearchParams(params);
    };

    if (error) {
        return <p>{error}</p>;
    }

    if (!categories) {
        return <p>Loading filters...</p>;
    }

    return (
        <form
            key={`${currentCategory}-${currentMin}-${currentMax}`}
            onSubmit={handleApply}
            className="bg-white border border-gray-200
                       rounded-xl p-5 space-y-5"
        >

            <h2 className="text-xl font-semibold">
                Filters
            </h2>

            <div>
                <label
                    htmlFor="category"
                    className="block font-medium mb-2"
                >
                    Category
                </label>

                <select
                    id="category"
                    name="category"
                    defaultValue={currentCategory}
                    className="w-full border rounded-lg p-2"
                >
                    <option value="">
                        All Categories
                    </option>

                    {categories.map((category) => (
                        <option
                            key={category.id}
                            value={category.slug}
                        >
                            {category.name}
                        </option>
                    ))}

                </select>
            </div>

            <div className="space-y-3">

                <h3 className="font-medium">
                    Price Range
                </h3>

                <label htmlFor="min_price">
                    Minimum Price (₹)
                </label>

                <input
                    id="min_price"
                    name="min_price"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={currentMin}
                    placeholder="Minimum price"
                    className="w-full border rounded-lg p-2"
                />

                <label htmlFor="max_price">
                    Maximum Price (₹)
                </label>

                <input
                    id="max_price"
                    name="max_price"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={currentMax}
                    placeholder="Maximum price"
                    className="w-full border rounded-lg p-2"
                />

            </div>

            {rangeError && (
                <p role="alert" className="text-red-600 text-sm">
                    {rangeError}
                </p>
            )}

            <button
                type="submit"
                className="w-full bg-emerald-800 text-white
                           rounded-lg py-2 hover:bg-emerald-900"
            >
                Apply Filters
            </button>

            <button
                type="button"
                onClick={handleClear}
                className="w-full border rounded-lg py-2
                           text-gray-600 hover:bg-gray-100"
            >
                Clear Filters
            </button>

        </form>
    );
}

export default ProductFilters;