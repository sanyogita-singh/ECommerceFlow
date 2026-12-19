import { Link } from "react-router-dom";

function Footer() {

    return (

        <footer className="bg-emerald-950 text-white mt-16">

            <div className="max-w-7xl mx-auto px-6 py-12
                            grid grid-cols-1 md:grid-cols-3 gap-8">

                <div className="space-y-4">

                    <h2 className="text-2xl font-bold">
                        ECommerceFlow.
                    </h2>

                    <p className="text-emerald-100 text-sm">
                        Discover products for your home,
                        fashion and everyday lifestyle.
                    </p>

                </div>

                <div className="flex flex-col gap-3">

                    <h3 className="font-semibold mb-2">
                        Explore
                    </h3>

                    <Link to="/">Home</Link>

                    <Link to="/shop">All Products</Link>

                    <Link to="/cart">Shopping Cart</Link>

                </div>

                <div className="flex flex-col gap-3">

                    <h3 className="font-semibold mb-2">
                        Collections
                    </h3>

                    <Link to="/shop?category=electric">
                        Electronics
                    </Link>

                    <Link to="/shop?category=women_cloth">
                        Women's Fashion
                    </Link>

                    <Link to="/shop?category=skincare">
                        Skincare
                    </Link>

                </div>

            </div>

            <div className="border-t border-emerald-800
                            text-center py-5 text-sm text-emerald-100">

                © {new Date().getFullYear()} ECommerceFlow.
                All rights reserved.

            </div>

        </footer>
    );
}

export default Footer;