import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

function Hero() {

    return (

        <section className="grid md:grid-cols-2
                            bg-emerald-50 rounded-2xl
                            overflow-hidden">

            {/* Content Section */}

            <div className="flex flex-col justify-center
                            items-start p-8 md:p-12 lg:p-16
                            space-y-6">

                <h1 className="text-4xl md:text-5xl lg:text-6xl
                               font-bold tracking-tight
                               text-emerald-950 leading-tight">

                    Everyday finds, thoughtfully chosen.

                </h1>

                <p className="text-stone-600 text-lg max-w-md">
                    Discover essentials for your home,
                    wardrobe and everyday lifestyle.
                </p>

                <Link
                    to="/shop"
                    className="inline-flex items-center gap-3
                               bg-emerald-900 text-white
                               rounded-full px-6 py-3
                               hover:bg-emerald-800 transition"
                >
                    Explore Collection

                    <ArrowRight size={20} />
                </Link>

            </div>

            {/* Image Section */}

            <div className="min-h-64 md:min-h-96">

                <img
                    src={`${import.meta.env.BASE_URL}images/store-hero.jpg`}
                    alt=""
                    className="w-full h-full object-cover"
                />

            </div>

        </section>
    );
}

export default Hero;