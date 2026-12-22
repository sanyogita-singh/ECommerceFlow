import ProductList from "./pages/ProductList";
import {BrowserRouter as Router, Route, Routes, Navigate, useLocation} from "react-router-dom";
import ProductDetail from "./pages/ProductDetail";
import Navbar from "./components/Navbar";
import CartPage from "./pages/CartPage";
import CheckOutPage from "./pages/CheckOutPage";
import PrivateRouter from "./components/PrivateRouter";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import Footer from "./components/Footer";
import OrderSuccess from "./pages/OrderSuccess";

function HomeEntry() {
    const { search } = useLocation();
    return search
        ? <Navigate to={`/shop${search}`} replace />
        : <Home />;
}

function ProductListEntry() {
    const { search } = useLocation();
    return <ProductList key={search} />;
}

function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomeEntry />} />
          <Route path="/shop" element={<ProductListEntry />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route element={<PrivateRouter/>}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckOutPage />} />
            <Route path="/order-success" element={<OrderSuccess />} />
          </Route>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
        </Routes>
          </div>
          <Footer/>
        </div>
      </Router>
  );
}

export default App;