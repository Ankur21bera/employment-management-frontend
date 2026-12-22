import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, MailCheck, RefreshCw } from "lucide-react";

import AuthLayout from "../components/AuthLayout";
import employeeApi from "../services/employeeApi";

const VerifyOTP = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const email =
    location.state?.email ||
    sessionStorage.getItem("employeeResetEmail") ||
    "";

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const handleOtpChange = (value) => {
    setOtp(value.replace(/\D/g, "").slice(0, 6));
  };

  const handleVerify = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      return toast.error("Please enter the complete 6-digit OTP.");
    }

    try {
      setLoading(true);

      const { data } = await employeeApi.post("/verify-otp", {
        email,
        otp,
      });

      if (!data.success) {
        throw new Error(data.message || "OTP verification failed.");
      }

      toast.success(data.message || "OTP verified successfully.");

      navigate("/reset-password", {
        replace: true,
        state: { email },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Invalid or expired OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resendLoading) return;

    try {
      setResendLoading(true);

      const { data } = await employeeApi.post("/resend-otp", {
        email,
      });

      if (!data.success) {
        throw new Error(data.message || "Unable to resend OTP.");
      }

      setOtp("");
      setCountdown(60);

      toast.success(data.message || "New OTP sent successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to resend OTP."
      );
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your registered email."
    >
      <div className="mb-7 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600">
            <MailCheck size={21} />
          </div>

          <div className="min-w-0">
            <p className="text-xs text-slate-500">OTP sent to</p>
            <p className="break-all text-sm font-semibold text-slate-800">
              {email}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleVerify} className="space-y-6">
        <div>
          <label className="mb-3 block text-sm font-semibold text-slate-700">
            Enter verification code
          </label>

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(e) => handleOtpChange(e.target.value)}
            placeholder="000000"
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-5 text-center text-3xl font-bold tracking-[0.7em] text-slate-900 outline-none transition placeholder:text-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />

          <p className="mt-2 text-xs text-slate-400">
            OTP is valid for 5 minutes.
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-500">
          Didn't receive the code?
        </p>

        <button
          type="button"
          onClick={handleResend}
          disabled={countdown > 0 || resendLoading}
          className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 disabled:cursor-not-allowed disabled:text-slate-400"
        >
          <RefreshCw
            size={15}
            className={resendLoading ? "animate-spin" : ""}
          />

          {resendLoading
            ? "Sending..."
            : countdown > 0
              ? `Resend OTP in ${countdown}s`
              : "Resend OTP"}
        </button>
      </div>

      <Link
        to="/forgot-password"
        className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Change email address
      </Link>
    </AuthLayout>
  );
};

export default VerifyOTP;