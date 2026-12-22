
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import employeeApi from "../services/employeeApi";

import {
  CalendarDays,
  CalendarPlus,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Wallet,
  FileText,
  Upload,
  X,
  LoaderCircle,
  RefreshCw,
  ChevronDown,
  Eye,
  Download,
  Ban,
  Heart,
  BriefcaseBusiness,
  CalendarClock,
  Paperclip,
  Info,
  Trash2,
} from "lucide-react";

const formatDate = (date) => {
  if (!date) return "--";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const formatDateInput = (date) => {
  if (!date) return "";

  return new Date(date).toISOString().slice(0, 10);
};

const calculateDays = (start, end) => {
  if (!start || !end || start > end) return 0;

  const startDate = new Date(`${start}T00:00:00.000Z`);
  const endDate = new Date(`${end}T00:00:00.000Z`);

  return Math.floor((endDate - startDate) / 86400000) + 1;
};

const formatLeaveType = (type) => {
  const styles = {
    Casual: "bg-blue-50 text-blue-700 border-blue-100",
    Sick: "bg-red-50 text-red-700 border-red-100",
    Paid: "bg-purple-50 text-purple-700 border-purple-100",
    Unpaid: "bg-orange-50 text-orange-700 border-orange-100",
  };

  return styles[type] || "bg-slate-100 text-slate-600 border-slate-200";
};

const formatStatus = (status) => {
  const styles = {
    Pending: "bg-yellow-50 text-yellow-700 border-yellow-100",
    Approved: "bg-green-50 text-green-700 border-green-100",
    Rejected: "bg-red-50 text-red-700 border-red-100",
    Cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  };

  return styles[status] || "bg-slate-100 text-slate-600 border-slate-200";
};

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-3 text-2xl font-bold text-slate-900">{value}</h3>
        <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

const LeaveBalanceCard = ({ title, balance, icon: Icon, color }) => {
  const total = Number(balance?.total || 0);
  const used = Number(balance?.used || 0);
  const remaining = Number(balance?.remaining ?? Math.max(total - used, 0));

  const percentage =
    total > 0 ? Math.min((used / total) * 100, 100) : 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>

        <span className="rounded-full bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-500">
          {total === 0 ? "No limit" : `${total} total`}
        </span>
      </div>

      <h3 className="mt-5 text-sm font-semibold text-slate-700">
        {title}
      </h3>

      {total === 0 ? (
        <>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {used}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Approved unpaid leave days
          </p>
        </>
      ) : (
        <>
          <div className="mt-2 flex items-end justify-between">
            <p className="text-3xl font-bold text-slate-900">
              {remaining}
            </p>

            <p className="pb-1 text-xs text-slate-400">
              Days remaining
            </p>
          </div>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{ width: `${percentage}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-slate-400">
            <span>{used} used</span>
            <span>{total} total</span>
          </div>
        </>
      )}
    </div>
  );
};

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-10 text-center">
    <div className="rounded-full bg-slate-100 p-4 text-slate-400">
      <FileText size={25} />
    </div>

    <p className="mt-4 text-sm font-semibold text-slate-700">
      {message}
    </p>

    <p className="mt-1 text-xs text-slate-400">
      Your records will appear here.
    </p>
  </div>
);

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [summary, setSummary] = useState({});
  const [leaveBalance, setLeaveBalance] = useState({});

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(null);

  const [filterStatus, setFilterStatus] = useState("All");

  const [form, setForm] = useState({
    leaveType: "Casual",
    startDate: "",
    endDate: "",
    reason: "",
  });

  const [attachment, setAttachment] = useState(null);
  const [cancelReason, setCancelReason] = useState("");

  const fetchLeaves = async () => {
    try {
      setLoading(true);

      const [leavesResponse, balanceResponse] = await Promise.all([
        employeeApi.get("/my-leaves"),
        employeeApi.get("/my-balance"),
      ]);

      if (leavesResponse.data.success) {
        setLeaves(leavesResponse.data.leaves || []);
      }

      if (balanceResponse.data.success) {
        setSummary(balanceResponse.data.summary || {});
        setLeaveBalance(balanceResponse.data.leaveBalance || {});
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load leave details"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const totalDays = useMemo(
    () => calculateDays(form.startDate, form.endDate),
    [form.startDate, form.endDate]
  );

  const filteredLeaves = useMemo(() => {
    if (filterStatus === "All") return leaves;

    return leaves.filter((leave) => {
      return leave.status === filterStatus;
    });
  }, [leaves, filterStatus]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleAttachment = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/jpg",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only PDF, JPG and PNG files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setAttachment(file);
  };

  const resetForm = () => {
    setForm({
      leaveType: "Casual",
      startDate: "",
      endDate: "",
      reason: "",
    });

    setAttachment(null);
  };

  const handleApplyLeave = async (event) => {
    event.preventDefault();

    if (
      !form.leaveType ||
      !form.startDate ||
      !form.endDate ||
      !form.reason.trim()
    ) {
      toast.error("Please fill all required fields.");
      return;
    }

    if (form.startDate > form.endDate) {
      toast.error("End date must be after or equal to start date.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append("leaveType", form.leaveType);
      formData.append("startDate", form.startDate);
      formData.append("endDate", form.endDate);
      formData.append("reason", form.reason.trim());

      if (attachment) {
        formData.append("attachment", attachment);
      }

      const { data } = await employeeApi.post(
        "/apply",
        formData
      );

      if (data.success) {
        toast.success(data.message || "Leave request submitted.");

        setShowApplyModal(false);
        resetForm();

        await fetchLeaves();
      } else {
        toast.error(data.message || "Unable to apply for leave.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Leave application failed."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openCancelModal = (leave) => {
    setSelectedLeave(leave);
    setCancelReason("");
    setShowCancelModal(true);
  };

  const handleCancelRequest = async (event) => {
    event.preventDefault();

    if (!cancelReason.trim()) {
      toast.error("Please enter a cancellation reason.");
      return;
    }

    try {
      setCancelling(true);

      const { data } = await employeeApi.patch(
        `/${selectedLeave._id}/cancel-request`,
        {
          reason: cancelReason.trim(),
        }
      );

      if (data.success) {
        toast.success(data.message || "Cancellation request submitted.");

        setShowCancelModal(false);
        setSelectedLeave(null);
        setCancelReason("");

        await fetchLeaves();
      } else {
        toast.error(data.message || "Cancellation request failed.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to submit cancellation request."
      );
    } finally {
      setCancelling(false);
    }
  };

  const openAttachment = (url) => {
    if (!url) return;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const cancellationPending = (leave) =>
    leave.cancellationStatus === "Pending";

  return (
    <div className="space-y-7 pb-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <CalendarDays size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Leave Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage your leave applications and available balance.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchLeaves}
            disabled={loading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowApplyModal(true)}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
          >
            <CalendarPlus size={18} />
            Apply Leave
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center">
          <LoaderCircle
            size={38}
            className="animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading leave information...
          </p>
        </div>
      ) : (
        <>
          {/* Overview Banner */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-blue-600 p-6 text-white shadow-lg sm:p-8">
            <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-medium text-blue-100">
                  Your Leave Overview
                </p>

                <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                  Take time when you need it.
                </h2>

                <p className="mt-2 max-w-lg text-sm leading-6 text-blue-100">
                  Keep track of your leave balance, applications and
                  approval status from one place.
                </p>
              </div>

              <div className="flex gap-3">
                <div className="min-w-28 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-xs text-blue-100">
                    Total Requests
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {summary.totalRequests || 0}
                  </p>
                </div>

                <div className="min-w-28 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-xs text-blue-100">
                    Pending
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {summary.pendingRequests || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full bg-white/10" />
            <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Requests"
              value={summary.totalRequests || 0}
              subtitle="All leave applications"
              icon={FileText}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="Pending Requests"
              value={summary.pendingRequests || 0}
              subtitle="Waiting for approval"
              icon={Clock}
              color="bg-yellow-50 text-yellow-600"
            />

            <StatCard
              title="Approved Leaves"
              value={summary.approvedLeaves || 0}
              subtitle="Approved applications"
              icon={CheckCircle2}
              color="bg-green-50 text-green-600"
            />

            <StatCard
              title="Cancelled Leaves"
              value={summary.cancelledLeaves || 0}
              subtitle="Cancelled applications"
              icon={Ban}
              color="bg-slate-100 text-slate-600"
            />
          </div>

          {/* Leave Balance */}
          <div>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                Available Leave Balance
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Check how many leaves you have remaining.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <LeaveBalanceCard
                title="Casual Leave"
                balance={leaveBalance.casual}
                icon={BriefcaseBusiness}
                color="bg-blue-50 text-blue-600"
              />

              <LeaveBalanceCard
                title="Sick Leave"
                balance={leaveBalance.sick}
                icon={Heart}
                color="bg-red-50 text-red-600"
              />

              <LeaveBalanceCard
                title="Paid Leave"
                balance={leaveBalance.paid}
                icon={Wallet}
                color="bg-purple-50 text-purple-600"
              />

              <LeaveBalanceCard
                title="Unpaid Leave"
                balance={leaveBalance.unpaid}
                icon={CalendarClock}
                color="bg-orange-50 text-orange-600"
              />
            </div>
          </div>

          {/* Leave History */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Leave History
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  View and manage all your leave applications.
                </p>
              </div>

              <div className="relative">
                <select
                  value={filterStatus}
                  onChange={(event) => setFilterStatus(event.target.value)}
                  className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-48"
                >
                  <option value="All">All Applications</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>

            {filteredLeaves.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      {[
                        "Leave Type",
                        "Date Range",
                        "Days",
                        "Reason",
                        "Status",
                        "Attachment",
                        "Action",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredLeaves.map((leave) => (
                      <tr
                        key={leave._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-semibold ${formatLeaveType(
                              leave.leaveType
                            )}`}
                          >
                            {leave.leaveType}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-slate-800">
                            {formatDate(leave.startDate)}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            to {formatDate(leave.endDate)}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="text-sm font-bold text-slate-800">
                            {leave.totalDays} days
                          </span>
                        </td>

                        <td className="max-w-48 px-5 py-4">
                          <p className="truncate text-sm text-slate-600">
                            {leave.reason}
                          </p>

                          {leave.adminRemarks && (
                            <p className="mt-1 truncate text-xs text-slate-400">
                              Admin: {leave.adminRemarks}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-semibold ${formatStatus(
                                leave.status
                              )}`}
                            >
                              {leave.status}
                            </span>

                            {leave.cancellationStatus && (
                              <span className="text-[10px] font-medium text-slate-500">
                                Cancellation: {leave.cancellationStatus}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          {leave.attachment?.url ? (
                            <button
                              type="button"
                              onClick={() =>
                                openAttachment(leave.attachment.url)
                              }
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                            >
                              <Eye size={14} />
                              View
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              No file
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          {leave.status === "Approved" &&
                          !cancellationPending(leave) ? (
                            <button
                              type="button"
                              onClick={() => openCancelModal(leave)}
                              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                            >
                              <XCircle size={14} />
                              Cancel
                            </button>
                          ) : cancellationPending(leave) ? (
                            <span className="text-xs font-medium text-yellow-600">
                              Request Pending
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">
                              --
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8">
                <EmptyState
                  message={
                    filterStatus === "All"
                      ? "No leave applications found."
                      : `No ${filterStatus.toLowerCase()} leave applications.`
                  }
                />
              </div>
            )}
          </div>
        </>
      )}

      {/* Apply Leave Modal */}
      {showApplyModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !submitting) {
              setShowApplyModal(false);
            }
          }}
        >
          <div className="my-auto w-full max-w-xl animate-in fade-in zoom-in-95 rounded-3xl bg-white shadow-2xl duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Apply for Leave
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Fill in the details to submit your request.
                </p>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowApplyModal(false)}
                className="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleApplyLeave} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Leave Type <span className="text-red-500">*</span>
                </label>

                <select
                  name="leaveType"
                  value={form.leaveType}
                  onChange={handleFormChange}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Casual">Casual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Paid">Paid Leave</option>
                  <option value="Unpaid">Unpaid Leave</option>
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Start Date <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="date"
                    name="startDate"
                    value={form.startDate}
                    onChange={handleFormChange}
                    required
                    className="w-full cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    End Date <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="date"
                    name="endDate"
                    value={form.endDate}
                    min={form.startDate || undefined}
                    onChange={handleFormChange}
                    required
                    className="w-full cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Days Calculation */}
              <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-2 text-blue-600">
                    <CalendarDays size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Total Leave Days
                    </p>

                    <p className="text-xs text-slate-500">
                      Including start and end date
                    </p>
                  </div>
                </div>

                <p className="text-2xl font-bold text-blue-700">
                  {totalDays}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Reason <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="reason"
                  value={form.reason}
                  onChange={handleFormChange}
                  rows={3}
                  required
                  maxLength={500}
                  placeholder="Enter the reason for your leave..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.reason.length}/500
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Supporting Document
                  <span className="ml-2 font-normal text-slate-400">
                    (Optional)
                  </span>
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 transition hover:border-blue-400 hover:bg-blue-50/50">
                  <Upload size={24} className="text-blue-600" />

                  <p className="mt-2 text-sm font-semibold text-slate-700">
                    Click to upload document
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    PDF, JPG or PNG (Max 5 MB)
                  </p>

                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleAttachment}
                    className="hidden"
                  />
                </label>

                {attachment && (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 p-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <Paperclip size={17} className="shrink-0 text-blue-600" />

                      <span className="truncate text-sm font-medium text-slate-700">
                        {attachment.name}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setAttachment(null)}
                      className="cursor-pointer rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-start gap-2 rounded-xl bg-yellow-50 p-3">
                <Info size={17} className="mt-0.5 shrink-0 text-yellow-600" />

                <p className="text-xs leading-5 text-yellow-700">
                  Your leave request will be sent to the admin for review.
                  Applying for leave does not mean it is automatically approved.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowApplyModal(false)}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting || totalDays <= 0}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CalendarPlus size={17} />
                      Submit Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancellation Modal */}
      {showCancelModal && selectedLeave && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !cancelling) {
              setShowCancelModal(false);
            }
          }}
        >
          <div className="w-full max-w-md animate-in fade-in zoom-in-95 rounded-3xl bg-white p-6 shadow-2xl duration-200">
            <div className="flex items-center justify-between">
              <div className="rounded-2xl bg-red-50 p-3 text-red-600">
                <Ban size={24} />
              </div>

              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowCancelModal(false)}
                className="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              Request Leave Cancellation
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              You are requesting cancellation of your approved leave.
              The admin must review your request.
            </p>

            <div className="mt-5 rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-800">
                {selectedLeave.leaveType} Leave
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {formatDate(selectedLeave.startDate)} - {formatDate(selectedLeave.endDate)}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {selectedLeave.totalDays} days
              </p>
            </div>

            <form onSubmit={handleCancelRequest}>
              <label className="mb-2 mt-5 block text-sm font-semibold text-slate-700">
                Cancellation Reason
                <span className="text-red-500"> *</span>
              </label>

              <textarea
                rows={3}
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                maxLength={500}
                required
                placeholder="Why do you want to cancel this leave?"
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={cancelling}
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Go Back
                </button>

                <button
                  type="submit"
                  disabled={cancelling || !cancelReason.trim()}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cancelling ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Request"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaves;
