
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  IndianRupee,
  TrendingUp,
  Gift,
  BadgeIndianRupee,
  Download,
  CalendarDays,
  BriefcaseBusiness,
  Building2,
  Mail,
  UserRound,
  FileText,
  Clock,
  CheckCircle2,
  Loader2,
  RefreshCw,
  X,
  Eye,
  ArrowUpRight,
  Receipt,
  Banknote,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import employeeApi from "../services/employeeApi";

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatMonth = (month, year) => {
  if (!month || !year) return "Not available";

  return new Date(Number(year), Number(month) - 1).toLocaleDateString(
    "en-IN",
    {
      month: "long",
      year: "numeric",
    }
  );
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Salary = () => {
  const [salaryData, setSalaryData] = useState(null);
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchSalaryData = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [salaryResponse, historyResponse] = await Promise.all([
        employeeApi.get("/my-salary"),
        employeeApi.get("/my-history"),
      ]);

      if (salaryResponse.data.success) {
        setSalaryData(salaryResponse.data);
      }

      if (historyResponse.data.success) {
        setPayrolls(historyResponse.data.payrolls || []);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load salary details"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSalaryData();
  }, []);

  const salary = salaryData?.salary || {};
  const employee = salaryData?.employee || {};

  const totalEarnings =
    Number(salary.basicSalary || 0) +
    Number(salary.allowances || 0) +
    Number(salary.bonus || 0);

  const deductionPercentage =
    totalEarnings > 0
      ? (Number(salary.deductions || 0) / totalEarnings) * 100
      : 0;

  const earnings = useMemo(
    () => [
      {
        label: "Basic Salary",
        amount: salary.basicSalary || 0,
        icon: Wallet,
        color: "bg-blue-50 text-blue-600",
        bar: "bg-blue-500",
      },
      {
        label: "Allowances",
        amount: salary.allowances || 0,
        icon: BadgeIndianRupee,
        color: "bg-violet-50 text-violet-600",
        bar: "bg-violet-500",
      },
      {
        label: "Bonus",
        amount: salary.bonus || 0,
        icon: Gift,
        color: "bg-emerald-50 text-emerald-600",
        bar: "bg-emerald-500",
      },
    ],
    [salary.basicSalary, salary.allowances, salary.bonus]
  );

  const handleViewPayroll = async (payrollId) => {
    try {
      setDetailsLoading(true);

      const { data } = await employeeApi.get(
        `/my-history/${payrollId}`
      );

      if (data.success) {
        setSelectedPayroll(data.payroll);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load payroll details"
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleDownload = async (payrollId) => {
    try {
      setDownloadingId(payrollId);

      const response = await employeeApi.get(
        `/my-history/${payrollId}/download`,
        {
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: "application/pdf",
      });

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = `Payslip_${payrollId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

      toast.success("Payslip downloaded successfully");
      
      // Backend updates payslipGenerated and generatedAt.
      fetchSalaryData(true);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Payslip download failed"
      );
    } finally {
      setDownloadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-indigo-600" />
          <p className="mt-3 text-sm font-medium text-slate-500">
            Loading your salary details...
          </p>
        </div>
      </div>
    );
  }

  if (!salaryData) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="rounded-2xl bg-indigo-50 p-5">
          <Wallet className="h-10 w-10 text-indigo-600" />
        </div>
        <h2 className="mt-5 text-xl font-bold text-slate-800">
          Salary details unavailable
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          We could not load your payroll information.
        </p>
        <button
          onClick={() => fetchSalaryData()}
          className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-indigo-600">
            <Wallet size={17} />
            Employee Portal
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Salary & Payroll
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View your earnings, deductions and monthly payslips.
          </p>
        </div>

        <button
          onClick={() => fetchSalaryData(true)}
          disabled={refreshing}
          className="flex cursor-pointer items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Employee information */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <UserRound size={27} />
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-slate-900">
                {employee.fullName || "Employee"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {employee.designation || "Designation not available"}
              </p>
              <span className="mt-2 inline-flex rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                {employee.employeeId || "Employee ID"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 sm:gap-6">
            <div className="flex items-center gap-2.5 text-slate-600">
              <Building2 size={17} className="shrink-0 text-slate-400" />
              <div>
                <p className="text-xs text-slate-400">Department</p>
                <p className="font-semibold text-slate-700">
                  {employee.department || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-slate-600">
              <Mail size={17} className="shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-xs text-slate-400">Email address</p>
                <p className="truncate font-semibold text-slate-700">
                  {employee.email || "—"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main salary card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-6 text-white shadow-lg shadow-indigo-200 sm:p-8">
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-28 right-28 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="relative z-10 flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-indigo-100">
              <Wallet size={17} />
              Net Salary
            </div>

            <h2 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {formatCurrency(salary.netSalary)}
            </h2>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                <CalendarDays size={14} />
                {formatMonth(salary.month, salary.year)}
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1.5 text-xs font-semibold text-emerald-100">
                <CheckCircle2 size={14} />
                Latest payroll
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:min-w-52">
            <p className="text-xs font-medium text-indigo-100">
              Total Earnings
            </p>
            <p className="mt-1 text-2xl font-bold">
              {formatCurrency(totalEarnings)}
            </p>
            <div className="mt-3 flex items-center gap-2 text-xs text-indigo-100">
              <TrendingUp size={15} />
              Before deductions
            </div>
          </div>
        </div>
      </div>

      {/* Salary summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Basic Salary",
            amount: salary.basicSalary,
            icon: Wallet,
            color: "bg-blue-50 text-blue-600",
          },
          {
            label: "Allowances",
            amount: salary.allowances,
            icon: BadgeIndianRupee,
            color: "bg-violet-50 text-violet-600",
          },
          {
            label: "Bonus",
            amount: salary.bonus,
            icon: Gift,
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Deductions",
            amount: salary.deductions,
            icon: Receipt,
            color: "bg-rose-50 text-rose-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {item.label}
                </p>
                <div className={`rounded-xl p-2.5 ${item.color}`}>
                  <Icon size={19} />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                {formatCurrency(item.amount)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Salary breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Salary Breakdown
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Your monthly earnings composition
              </p>
            </div>
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <Banknote size={21} />
            </div>
          </div>

          <div className="mt-7 space-y-6">
            {earnings.map((item) => {
              const Icon = item.icon;
              const percentage =
                totalEarnings > 0
                  ? (Number(item.amount || 0) / totalEarnings) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`rounded-lg p-2 ${item.color}`}>
                        <Icon size={16} />
                      </div>
                      <span className="text-sm font-semibold text-slate-700">
                        {item.label}
                      </span>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900">
                        {formatCurrency(item.amount)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.bar}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
            <span className="text-sm font-semibold text-slate-600">
              Total Earnings
            </span>
            <span className="text-lg font-extrabold text-slate-900">
              {formatCurrency(totalEarnings)}
            </span>
          </div>
        </div>

        {/* Deductions */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Deductions
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Amount deducted from earnings
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
              <Receipt size={21} />
            </div>
          </div>

          <div className="mt-7 rounded-2xl bg-rose-50/80 p-5">
            <p className="text-sm font-medium text-rose-600">
              Total Deductions
            </p>
            <p className="mt-2 text-3xl font-extrabold text-rose-700">
              {formatCurrency(salary.deductions)}
            </p>
            <p className="mt-2 text-xs text-rose-500">
              {deductionPercentage.toFixed(1)}% of total earnings
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Total earnings</span>
              <span className="font-semibold text-slate-800">
                {formatCurrency(totalEarnings)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Deductions</span>
              <span className="font-semibold text-rose-600">
                − {formatCurrency(salary.deductions)}
              </span>
            </div>

            <div className="border-t border-dashed border-slate-200 pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-700">
                  Take Home Salary
                </span>
                <span className="text-xl font-extrabold text-emerald-600">
                  {formatCurrency(salary.netSalary)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payroll History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Payroll History
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              View previous salary records and download payslips.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
            <FileText size={15} />
            {payrolls.length} Records
          </span>
        </div>

        {payrolls.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FileText size={25} />
            </div>
            <h4 className="mt-4 font-bold text-slate-800">
              No payroll history found
            </h4>
            <p className="mt-1 text-sm text-slate-500">
              Your previous salary records will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-4">Salary Month</th>
                    <th className="px-6 py-4">Basic Salary</th>
                    <th className="px-6 py-4">Allowances</th>
                    <th className="px-6 py-4">Deductions</th>
                    <th className="px-6 py-4">Net Salary</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {payrolls.map((record) => (
                    <tr
                      key={record._id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
                            <CalendarDays size={17} />
                          </div>
                          <span className="text-sm font-semibold text-slate-800">
                            {formatMonth(record.month, record.year)}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-slate-600">
                        {formatCurrency(record.basicSalary)}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-emerald-600">
                        {formatCurrency(record.allowances)}
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-rose-600">
                        {formatCurrency(record.deductions)}
                      </td>

                      <td className="px-6 py-4 text-sm font-extrabold text-slate-900">
                        {formatCurrency(record.netSalary)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewPayroll(record._id)}
                            disabled={detailsLoading}
                            title="View details"
                            className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 disabled:opacity-50"
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => handleDownload(record._id)}
                            disabled={downloadingId === record._id}
                            title="Download payslip"
                            className="flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {downloadingId === record._id ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <Download size={15} />
                            )}
                            Download
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-3 p-4 md:hidden">
              {payrolls.map((record) => (
                <div
                  key={record._id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                        <CalendarDays size={16} />
                      </div>
                      <span className="text-sm font-bold text-slate-800">
                        {formatMonth(record.month, record.year)}
                      </span>
                    </div>

                    <span className="text-sm font-extrabold text-slate-900">
                      {formatCurrency(record.netSalary)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-slate-400">Basic Salary</p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {formatCurrency(record.basicSalary)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Allowances</p>
                      <p className="mt-1 text-sm font-semibold text-emerald-600">
                        {formatCurrency(record.allowances)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Deductions</p>
                      <p className="mt-1 text-sm font-semibold text-rose-600">
                        {formatCurrency(record.deductions)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Bonus</p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {formatCurrency(record.bonus)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                    <button
                      onClick={() => handleViewPayroll(record._id)}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Eye size={15} />
                      View
                    </button>

                    <button
                      onClick={() => handleDownload(record._id)}
                      disabled={downloadingId === record._id}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-indigo-600 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {downloadingId === record._id ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <Download size={15} />
                      )}
                      Payslip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Payroll details modal */}
      {selectedPayroll && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPayroll(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Payroll Details
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {formatMonth(
                    selectedPayroll.month,
                    selectedPayroll.year
                  )}
                </p>
              </div>

              <button
                onClick={() => setSelectedPayroll(null)}
                className="cursor-pointer rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              <div className="rounded-2xl bg-gradient-to-br from-indigo-700 to-violet-700 p-5 text-white">
                <p className="text-sm text-indigo-100">Net Salary</p>
                <p className="mt-2 text-3xl font-extrabold">
                  {formatCurrency(selectedPayroll.netSalary)}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-indigo-100">
                  <ShieldCheck size={15} />
                  Payroll record
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  ["Basic Salary", selectedPayroll.basicSalary],
                  ["Allowances", selectedPayroll.allowances],
                  ["Bonus", selectedPayroll.bonus],
                  ["Deductions", -Number(selectedPayroll.deductions || 0)],
                ].map(([label, amount]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="text-sm text-slate-500">{label}</span>
                    <span
                      className={`text-sm font-bold ${
                        label === "Deductions"
                          ? "text-rose-600"
                          : "text-slate-800"
                      }`}
                    >
                      {label === "Deductions" ? "− " : ""}
                      {formatCurrency(Math.abs(Number(amount) || 0))}
                    </span>
                  </div>
                ))}

                <div className="border-t border-dashed border-slate-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">
                      Net Salary
                    </span>
                    <span className="text-xl font-extrabold text-emerald-600">
                      {formatCurrency(selectedPayroll.netSalary)}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-500">Payslip generated</span>
                    <span className="font-semibold text-slate-700">
                      {selectedPayroll.payslipGenerated ? "Yes" : "No"}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-500">Generated date</span>
                    <span className="font-semibold text-slate-700">
                      {formatDate(selectedPayroll.generatedAt)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                    <span className="text-slate-500">Created date</span>
                    <span className="font-semibold text-slate-700">
                      {formatDate(selectedPayroll.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => handleDownload(selectedPayroll._id)}
                disabled={downloadingId === selectedPayroll._id}
                className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {downloadingId === selectedPayroll._id ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Download size={17} />
                )}
                Download Payslip PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Salary;
