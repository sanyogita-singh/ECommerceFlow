import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { ArrowRight } from "lucide-react";

import Hero from "../components/Hero";
import CategoryCard from "../components/CategoryCard";
import ProductCard from "../components/ProductCard";

function Home() {

    const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const controller = new AbortController();

        const getJSON = async (path) => {

            const response = await fetch(
                `${BASEURL}${path}`,
                { signal: controller.signal }
            );

            if (!response.ok) {
                throw new Error("Failed to load homepage data");
            }

            return response.json();
        };

        const fetchHomeData = async () => {

            try {

                const [categoryData, productData] =
                    await Promise.all([
                        getJSON("/api/categories/"),
                        getJSON(
                            "/api/products/?ordering=-created_at,-id"
                        )
                    ]);

                if (!controller.signal.aborted) {

                    setCategories(categoryData);

                    setProducts(
                        productData.results.slice(0, 4)
                    );
                }

            } catch (error) {

                if (error.name !== "AbortError") {
                    setError(error.message);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        };

        fetchHomeData();

        return () => controller.abort();

    }, [BASEURL]);

    return (

        <main className="max-w-7xl mx-auto
                         px-4 md:px-8 py-6 space-y-16">

            {/* Hero Section */}

            <Hero />

            {loading ? (

                <p className="text-center text-stone-500">
                    Loading collections...
                </p>

            ) : error ? (

                <p className="text-center text-red-600">
                    {error}
                </p>

            ) : (

                <>

                    {/* Categories Section */}

                    <section>

                        <h2 className="text-2xl md:text-3xl
                                       font-bold mb-6">
                            Shop by Category
                        </h2>

                        <div className="grid grid-cols-2
                                        sm:grid-cols-3
                                        md:grid-cols-4
                                        lg:grid-cols-6 gap-4">

                            {categories.map((category) => (

                                <CategoryCard
                                    key={category.id}
                                    category={category}
                                />

                            ))}

                        </div>

                    </section>

                    {/* New Arrivals Section */}

                    <section>

                        <div className="flex justify-between
                                        items-center mb-6">

                            <h2 className="text-2xl md:text-3xl
                                           font-bold">
                                New Arrivals
                            </h2>

                            <Link
                                to="/shop"
                                className="flex items-center gap-2
                                           text-emerald-900 font-medium"
                            >
                                View All
                                <ArrowRight size={18} />
                            </Link>

                        </div>

                        <div className="grid grid-cols-1
                                        sm:grid-cols-2
                                        lg:grid-cols-4 gap-6">

                            {products.map((product) => (

                                <ProductCard
                                    key={product.id}
                                    product={product}
                                />

                            ))}

                        </div>

                        {products.length === 0 && (
                            <p className="text-stone-500">
                                No products available yet.
                            </p>
                        )}

                    </section>

                </>

            )}

        </main>
    );
}

export default Home;