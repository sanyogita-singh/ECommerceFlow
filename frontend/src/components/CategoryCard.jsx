import { Link } from "react-router-dom";

import {
    Laptop,
    House,
    Armchair,
    Gem,
    Shirt,
    Baby,
    Footprints,
    Sparkles,
    Droplets,
    Scissors,
    ShoppingBag
} from "lucide-react";

const categoryIcons = {
    electric: Laptop,
    house: House,
    wood: Armchair,
    jewelly: Gem,
    cloths: Shirt,
    women_cloth: Shirt,
    kid_cloth: Baby,
    footwear: Footprints,
    makeup: Sparkles,
    skincare: Droplets,
    haircare: Scissors
};

function CategoryCard({ category }) {

    const Icon = categoryIcons[category.slug] || ShoppingBag;

    const params = new URLSearchParams({
        category: category.slug
    });

    return (

        <Link
            to={`/shop?${params.toString()}`}
            className="group flex flex-col items-center
                       justify-center gap-4 p-6
                       bg-white rounded-2xl border
                       border-stone-200 hover:border-emerald-800
                       hover:shadow-md transition-all"
        >

            <div className="bg-emerald-50 text-emerald-900
                            rounded-full p-4
                            group-hover:bg-emerald-900
                            group-hover:text-white transition">

                <Icon size={28} />

            </div>

            <h3 className="font-medium capitalize text-center">
                {category.name}
            </h3>

        </Link>
    );
}

export default CategoryCard;