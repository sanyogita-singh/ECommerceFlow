import {Link} from 'react-router-dom';
import { useCart } from '../context/CardContext.jsx';

function Navbar() {
    const {cartItems} = useCart();
    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    return (
        <nav className="bg-white shadow-md p-4 flex justify-between items-center fixed w-full top-0 left-0 right-0 z-50">
            <Link to="/" className="text-xl font-bold text-gray-800 hover:text-gray-600 transition-colors duration-300">
                Gunjan's Store
            </Link>
        
            <Link to="/cart" className="relative text-gray-800 hover:text-gray-600 transition-colors duration-300">
                 Cart 🛒{cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                        {cartCount}
                    </span>
                )}
            </Link>
        </nav>
    );
}
export default Navbar;