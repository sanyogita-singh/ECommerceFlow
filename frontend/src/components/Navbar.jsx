import { Link, useNavigate, NavLink } from 'react-router-dom';
import { useCart } from '../context/cart-context.js';
import { useState } from 'react';
import {useAuth} from '../context/auth-context.js';
import SearchBar from './SearchBar.jsx';
import {ShoppingBag, UserRound, LogOut} from "lucide-react";

function Navbar() {
    const { isLoggedIn, logout } = useAuth();
    const { cartItems } = useCart();
    const [logoutError, setLogoutError] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);

    const navigate = useNavigate();

    const cartCount = isLoggedIn
        ? cartItems.reduce(
            (total, item) => total + item.quantity, 0
        )
        : 0;

    const handleLogout = async () => {
        setLoggingOut(true);
        setLogoutError("");
        try {
            await logout();
            navigate('/login',{replace:true});
        } catch(error) {
                setLogoutError(error.message)
        } finally {
                setLoggingOut(false);
        }
    };

    const navStyle = ({ isActive }) =>
        isActive
            ? "text-emerald-900 font-semibold"
            : "text-stone-600 hover:text-emerald-900";


        return (
        <header className="sticky top-0 z-50 bg-white
                           border-b border-stone-200 shadow-sm">

            <div className="max-w-7xl mx-auto px-4 md:px-8
                            py-4 flex flex-wrap lg:flex-nowrap
                            items-center gap-4 lg:gap-8">

                {/* Brand */}

                <Link
                    to="/"
                    className="order-1 text-xl md:text-2xl
                               font-bold tracking-tight
                               text-emerald-900"
                >
                    ECommerceFlow.
                </Link>

                {/* Navigation Links */}

                <nav
                    aria-label="Main navigation"
                    className="order-4 lg:order-2 w-full
                               lg:w-auto flex items-center
                               justify-center gap-6 text-sm"
                >

                    <NavLink
                        to="/"
                        end
                        className={navStyle}
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/shop"
                        className={navStyle}
                    >
                        Shop
                    </NavLink>

                </nav>

                {/* Search Bar */}

                <div className="order-3 w-full lg:w-auto lg:flex-1">
                    <SearchBar />
                </div>

                {/* Account and Cart */}

                <div className="order-2 lg:order-4 ml-auto
                                flex items-center gap-4">

                    {isLoggedIn ? (

                        <button
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="flex items-center gap-2
                                       hover:text-emerald-800"
                        >
                            <LogOut size={20} />

                            <span className="hidden sm:inline text-sm">
                                Logout
                            </span>

                        </button>

                    ) : (

                        <Link
                            to="/login"
                            className="flex items-center gap-2"
                        >
                            <UserRound size={22} />

                            <span className="hidden sm:inline text-sm">
                                Login
                            </span>
                        </Link>

                    )}

                    {logoutError && (
                        <p role="alert" className="text-sm text-red-600">
                            {logoutError}
                        </p>
                        )}

                    <Link
                        to="/cart"
                        aria-label={`Shopping cart, ${cartCount} items`}
                        className="relative hover:text-emerald-800"
                    >

                        <ShoppingBag size={24} />

                        {cartCount > 0 && (
                            <span className="absolute -top-2 -right-2
                                             bg-emerald-900 text-white
                                             text-xs rounded-full
                                             min-w-5 h-5 px-1 flex
                                             items-center justify-center">
                                {cartCount}
                            </span>
                        )}

                    </Link>

                </div>

            </div>

        </header>
    );
}
export default Navbar;