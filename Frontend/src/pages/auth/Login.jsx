import { useContext, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loginUser } from "../../services/authService.js";
import { AuthContext } from "../../context/AuthContext.jsx";
import AuthLayout from "../../Components/AuthLayout.jsx";

// Display the login form and redirect after signing in.
const Login = () => {
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const { state } = useLocation();

  // Send the entered credentials to the API.
  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    try {
      const { data } = await loginUser({ email: form.get("email"), password: form.get("password") });
      login(data.token, data.user);
      if (typeof state?.marketplaceSearch === "string" && ["consumer", "seller"].includes(data.user.role)) {
        navigate({ pathname: "/products", search: state.marketplaceSearch }, { replace: true });
      } else {
        navigate(data.user.role === "admin" ? "/profile" : "/" + data.user.role + "/dashboard");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign in to AgroLink">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="grid gap-1.5 text-sm font-semibold">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            className="control"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="control"
          />
        </label>
        <button type="submit" disabled={loading} className="action action-primary w-full">
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className="muted mt-6 text-sm">
        Don&apos;t have an account? <Link to={typeof state?.marketplaceSearch === "string" ? "/signup?role=consumer" : "/signup"} state={state} className="text-link">Create an account</Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
