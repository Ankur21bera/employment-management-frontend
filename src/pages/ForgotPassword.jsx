import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Mail, Send } from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import employeeApi from "../services/employeeApi";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      return toast.error("Please enter your registered email.");
    }

    try {
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      const { data } = await employeeApi.post("/forgot-password", {
        email: normalizedEmail,
      });

      if (!data.success) {
        throw new Error(data.message || "Unable to send OTP.");
      }

      sessionStorage.setItem("employeeResetEmail", normalizedEmail);

      toast.success(data.message || "OTP sent to your email.");

      navigate("/verify-otp", {
        state: { email: normalizedEmail },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to send OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter your registered email address. We will send you an OTP."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Registered email
          </label>

          <div className="flex items-center rounded-xl border border-slate-200 bg-white px-4 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10">
            <Mail size={19} className="text-slate-400" />

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          <Send size={17} />
          {loading ? "Sending OTP..." : "Send OTP"}
        </button>
      </form>

      <Link
        to="/login"
        className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to login
      </Link>
    </AuthLayout>
  );
};

export default ForgotPassword;