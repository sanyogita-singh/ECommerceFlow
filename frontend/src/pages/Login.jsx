import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { saveToken } from "../utils/auth";

function Login() {
  const BASE_URL = import.meta.env.VITE_DJANGO_BASE_URL;
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(""); // Clear previous messages
    try{
        const response = await fetch(`${BASE_URL}/api/token/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
        });
        const data = await response.json();
        if (response.ok) {
            saveToken(data);
            setMessage("Login successful!");
            setTimeout(() => {
                navigate("/"); // Redirect to home page after 1 second
            }, 800);
        } else {
            setMessage(data.detail || "Login failed. Please try again.");
        }
    } catch (error) {
        console.error("Error during login:", error);
        setMessage("An error occurred. Please try again later.");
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
            className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
            Login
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