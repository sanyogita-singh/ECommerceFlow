import { Link } from "react-router-dom";

function ProductCard({ product }) {
  const BASEURL = import.meta.env.VITE_DJANGO_BASE_URL;
  return (
    <Link
      to={`/products/${product.id}`}
      className="bg-white shadow-md hover:shadow-lg rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300 cursor-pointer"
    >
      <div className="bg-white shadow-md hover:shadow-lg rounded-xl overflow-hidden cursor-pointer transition-transform duration-300 hover:scale-105">
        {product.image ? (
          <img
            src={new URL(product.image, BASEURL).href}
            alt={product.name}
            className="w-full h-48 object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className="h-48 bg-gray-100 flex
                    items-center justify-center"
          >
            No image available
          </div>
        )}
        <div className="p-4">
          <h2 className="text-lg font-bold">{product.name}</h2>
          <p className="text-gray-600 font-medium">₹{product.price}</p>
        </div>
      </div>
    </Link>
  );
}
export default ProductCard;
