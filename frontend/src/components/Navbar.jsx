import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CardContext.jsx';
import { clearToken } from '../utils/auth.js';
import { getToken } from '../utils/auth.js';
import SearchBar from './SearchBar.jsx';

function Navbar() {
    const {cartItems} = useCart();
    const navigate = useNavigate();
    const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

    const isLoggedIn = !!getToken(); // Check if the user is logged in based on the presence of an access token

    const handleLogout = () => {
        clearToken(); // Clear the token from local storage
        navigate('/login'); // Redirect to the login page
    };

    return (
        <nav className="bg-white shadow-sm p-4
                flex flex-wrap justify-between
                items-center gap-4
                sticky top-0 w-full z-50">
            <Link to="/" className="text-xl font-bold text-gray-800 hover:text-gray-600 transition-colors duration-300">
                Gunjan's Store
            </Link>
            <SearchBar/>
            <div className="flex items-center space-x-4">
                {!isLoggedIn ? (
                   <>
                   <Link to="/login" className="text-gray-800 hover:text-gray-600 transition-colors duration-300">
                   Login</Link>
                   <Link to="/signup" className="text-gray-800 hover:text-gray-600 transition-colors duration-300">
                   Signup</Link>
                   </> 
                ) : (
                    <button onClick={handleLogout} className="text-gray-800 hover:text-gray-600 transition-colors duration-300">
                        Logout
                    </button>
                )}
            </div>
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