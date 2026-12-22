import { useState } from "react";
import { useNavigate,Link } from "react-router-dom";
import {UserRound,UserRoundPlus,Mail,LockKeyhole,Eye,EyeOff} from "lucide-react";


function Signup() {
  const BASE_URL = window.location.origin;
  const [form, setForm] = useState({ username: "", email: "", password: "", password2: "" });
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPassword2, setShowPassword2] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.password2) {
      alert("Passwords do not match.");
      return;
    }
    setMessage(""); // Clear previous messages
    try{
        const response = await fetch(`${BASE_URL}/api/register/`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
        });
        const data = await response.json();
        if (response.ok) {
            setMessage("Register successful!");
            setTimeout(() => {
                navigate("/login"); // Redirect to home page after 1 second
            }, 800);
        } else {
            setMessage(
              data.detail ||
              Object.entries(data)
                .map(([field, errors]) =>
                  `${field}: ${
                    Array.isArray(errors)
                      ? errors.join(" ")
                      : errors
                  }`
                )
                .join(" | ") ||
              "Registration failed."
          );
        }
    } catch (error) {
        console.error("Error during registration:", error);
        setMessage("An error occurred. Please try again later.");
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
            <UserRoundPlus
              size={30}
              className="text-emerald-700"/>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Create an Account
          </h1>
          <p className="text-gray-500 mt-2">
            Join us and start shopping.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Username */}
          <div>
            <label htmlFor="username" className={labelStyle}>
              Username
            </label>
            <div className="relative">
              <UserRound size={19} className={iconStyle} />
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
          {/* Email */}
          <div>
            <label htmlFor="email" className={labelStyle}>
              Email Address
            </label>
            <div className="relative">
              <Mail size={19} className={iconStyle} />
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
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
              <LockKeyhole size={19} className={iconStyle} />
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Create a password"
                autoComplete="new-password"
                required
                className={inputStyle}/>
              <button
                type="button"
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-4 top-3.5 text-gray-400
                          hover:text-gray-700">
                {showPassword
                  ? <EyeOff size={20} />
                  : <Eye size={20} />
                }
              </button>
            </div>
          </div>
          {/* Confirm Password */}
          <div>
            <label htmlFor="password2" className={labelStyle}>
              Confirm Password
            </label>
            <div className="relative">
              <LockKeyhole size={19} className={iconStyle} />
              <input
                id="password2"
                type={showPassword2 ? "text" : "password"}
                name="password2"
                value={form.password2}
                onChange={handleChange}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                required
                className={`${inputStyle}
                  ${form.password2 && form.password !== form.password2
                    ? "border-red-500"
                    : ""
                  }`}/>
              <button
                type="button"
                aria-label={
                  showPassword2
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                onClick={() => setShowPassword2(prev => !prev)}
                className="absolute right-4 top-3.5 text-gray-400
                          hover:text-gray-700">
                {showPassword2
                  ? <EyeOff size={20} />
                  : <Eye size={20} />
                }
              </button>
            </div>
            {/* Password Matching Validation */}
            {form.password2 && (
              <p className={`text-xs mt-2 ${
                form.password === form.password2
                  ? "text-emerald-600"
                  : "text-red-500"
              }`}>
                {form.password === form.password2
                  ? "Passwords match"
                  : "Passwords do not match"}
              </p>
            )}
          </div>
          {/* Register Button */}
          {message && (
            <p
              role="alert"
              className="bg-red-50 border border-red-200
                        text-red-600 text-sm p-3 rounded-lg"
            >
              {message}
            </p>
          )}
          <button
            type="submit"
            disabled={form.password !== form.password2}
            className="w-full bg-emerald-700 hover:bg-emerald-800
                      text-white py-3 rounded-xl font-semibold
                      transition-colors disabled:opacity-50
                      disabled:cursor-not-allowed">
            Create Account
          </button>
        </form>
        <p className="text-center text-sm text-gray-600 mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-emerald-700 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
);

}

export default Signup;