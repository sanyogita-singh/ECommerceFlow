import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {useAuth} from '../context/AuthContext';

function Login() {
  const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(""); 

     try {
        await login(form);
        const from = location.state?.from;
        const destination =
            typeof from === "string" &&
            from.startsWith("/") &&
            !from.startsWith("//")
                ? from
                : "/";

        navigate(destination, {
            replace: true
        });
    } catch (error) {
        setMessage(error.message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="username"
            type="text"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required/>
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required/>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-900 text-white
               rounded-lg p-3 disabled:opacity-50">
                  {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        {message && <p className="mt-4 text-red-500">{message}</p>}
        <div className="mt-4 text-center">
          <p>
            Don't have an account?{" "}
            <Link
                  to="/signup"
                  className="text-emerald-800 hover:underline">
                  Register
              </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;   