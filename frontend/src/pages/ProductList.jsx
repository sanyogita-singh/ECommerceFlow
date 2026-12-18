import { useState, useEffect } from "react";
import ProductCard from "../components/ProductCard.jsx";
import { useSearchParams } from "react-router-dom";
 import ProductFilters from "../components/ProductFilter.jsx";

function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") || "";
  const queryString=searchParams.toString();

  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(null);

    fetch(`${BASEURL}/api/products/?${queryString}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch products.");
        }
        return response.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) {
          setProducts(data);
        }
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setError(error);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [queryString, BASEURL]);

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold mb-6">
                {search
                    ? `Search results for "${search}"`
                    : "Explore Products"}
            </h1>
            <div className="grid grid-cols-1
                            lg:grid-cols-[250px_1fr] gap-6">
                {/* Filter Sidebar */}
                <aside>
                    <ProductFilters />
                </aside>
                {/* Product Section */}
                <main className="min-w-0">
                    {loading ? (
                        <p>Loading products...</p>
                    ) : error ? (
                        <p className="text-red-600">
                            {error.message}
                        </p>
                    ) : (
                        <>
                            <p className="text-gray-500 mb-4">
                                {products.length} products found
                            </p>
                            <div className="grid grid-cols-1
                                            sm:grid-cols-2
                                            xl:grid-cols-3 gap-6">
                                {products.length > 0 ? (
                                    products.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                        />
                                    ))
                                ) : (
                                    <div className="col-span-full
                                                    text-center py-16">
                                        <h2 className="text-xl
                                                       font-semibold">
                                            No products found
                                        </h2>
                                        <p className="text-gray-500 mt-2">
                                            Try changing your filters.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </main>
            </div>
        </div>
    </div>
);
}
export default ProductList;
