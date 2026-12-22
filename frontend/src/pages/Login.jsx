import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {useAuth} from '../context/auth-context';
import {LogIn,UserRound,LockKeyhole,Eye,EyeOff,ArrowRight} from "lucide-react";

function Login() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const location = useLocation();
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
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

  const inputStyle = `w-full border border-gray-300
                    rounded-xl pl-11 pr-12 py-3
                    outline-none focus:ring-2
                    focus:ring-emerald-500
                    transition-all`;

  const labelStyle = "block text-sm font-medium text-gray-700 mb-2";

  const iconStyle = "absolute left-3 top-3.5 text-gray-400";

  return (
  <div className="min-h-screen bg-stone-50 flex
                  items-center justify-center px-4 py-12">
    <div className="w-full max-w-md bg-white border
                    border-gray-200 rounded-3xl p-8 shadow-sm">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100
                        flex items-center justify-center
                        mx-auto mb-5">
          <LogIn
            size={30}
            className="text-emerald-700"/>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome Back!
        </h1>
        <p className="text-gray-500 mt-2">
          Sign in to continue shopping.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Username */}
        <div>
          <label htmlFor="username" className={labelStyle}>
            Username
          </label>
          <div className="relative">
            <UserRound
              size={19}
              className={iconStyle}/>
            <input
              id="username"
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              placeholder="Enter your username"
              autoComplete="username"
              required
              className={inputStyle}/>
          </div>
        </div>
        {/* Password */}
        <div>
          <label htmlFor="password" className={labelStyle}>
            Password
          </label>
          <div className="relative">
            <LockKeyhole
              size={19}
              className={iconStyle}/>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className={inputStyle}/>
            <button
              type="button"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              onClick={() => setShowPassword(prev => !prev)}
              className="absolute right-4 top-3.5
                         text-gray-400 hover:text-gray-700">
              {showPassword
                ? <EyeOff size={20} />
                : <Eye size={20} />
              }
            </button>
          </div>
        </div>
        {/* Login Button */}
        {message && (
          <p role="alert"
            className="bg-red-50 text-red-600 p-3 rounded-lg">
            {message}
          </p>
        )}
        <button
          type="submit" disabled={loading}
          className="w-full bg-emerald-700 hover:bg-emerald-800
                     text-white py-3 rounded-xl font-semibold
                     flex items-center justify-center gap-2
                     transition-colors">
          {loading ? "Signing in..." : "Sign In"}
          <ArrowRight size={18} />
        </button>
      </form>
      {/* Registration Link */}
      <div className="border-t border-gray-100 mt-8 pt-6">
        <p className="text-center text-sm text-gray-600">
          Don't have an account?{" "}
          <Link
            to="/signup"
            className="text-emerald-700 font-semibold
                       hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  </div>
);
}

export default Login;   