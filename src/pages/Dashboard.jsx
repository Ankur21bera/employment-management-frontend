
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";

import employeeApi from "../services/employeeApi";

import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Wallet,
  ClipboardList,
  CalendarCheck,
  CalendarClock,
  Megaphone,
  ArrowUpRight,
  RefreshCw,
  BriefcaseBusiness,
  TrendingUp,
  IndianRupee,
  FileText,
  CircleDot,
  LoaderCircle,
} from "lucide-react";

const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
};

const formatDate = (date) => {
  if (!date) return "N/A";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "--";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Present: "bg-green-50 text-green-700",
    Late: "bg-orange-50 text-orange-700",
    "Half-Day": "bg-yellow-50 text-yellow-700",
    Absent: "bg-red-50 text-red-700",
    Pending: "bg-yellow-50 text-yellow-700",
    Approved: "bg-green-50 text-green-700",
    Rejected: "bg-red-50 text-red-700",
    Cancelled: "bg-slate-100 text-slate-600",
    "In Progress": "bg-blue-50 text-blue-700",
    Completed: "bg-green-50 text-green-700",
  };

  return styles[status] || "bg-slate-100 text-slate-600";
};

const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor,
  iconBg,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold text-slate-900">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {subtitle}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconBg} ${iconColor}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
};

const SectionHeader = ({ title, subtitle, icon: Icon }) => {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
        <Icon size={20} />
      </div>

      <div>
        <h3 className="font-bold text-slate-900">
          {title}
        </h3>

        <p className="text-xs text-slate-400">
          {subtitle}
        </p>
      </div>
    </div>
  );
};

const EmptyState = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="mb-3 rounded-full bg-slate-100 p-4 text-slate-400">
        <FileText size={24} />
      </div>

      <p className="text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
};

const Dashboard = () => {
  const { employee } = useSelector(
    (state) => state.employee
  );

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const { data } = await employeeApi.get(
        "/employee-dashboard"
      );

      if (data.success) {
        setDashboard(data.dashboard);
      } else {
        toast.error(
          data.message || "Unable to load dashboard"
        );
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const today = dashboard?.attendance?.today;
  const monthly = dashboard?.attendance?.monthly || {};

  const leaves = dashboard?.leaves || {};
  const leaveBalance = leaves.balance || {};
  const leaveSummary = leaves.summary || {};

  const tasks = dashboard?.tasks || {};
  const taskSummary = tasks.summary || {};

  const payroll = dashboard?.payroll || {};
  const latestPayroll = payroll.latest;

  const announcements = dashboard?.announcements || {};

  const totalLeave = Object.values(leaveBalance).reduce(
    (total, item) => {
      return total + Number(item?.total || 0);
    },
    0
  );

  const usedLeave = Object.values(leaveBalance).reduce(
    (total, item) => {
      return total + Number(item?.used || 0);
    },
    0
  );

  const availableLeave = totalLeave - usedLeave;

  const employeeName = employee?.fullName || "Employee";

  const currentDate = new Date().toLocaleDateString(
    "en-IN",
    {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    }
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={38}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="font-semibold text-slate-700">
          Dashboard data is unavailable.
        </p>

        <button
          onClick={fetchDashboard}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-8">

      {/* Welcome Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-100">
              {currentDate}
            </p>

            <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
              Welcome back, {employeeName}!
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">
              Here's your work overview. Stay productive and
              keep track of your daily activities.
            </p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-medium text-white">
              <BriefcaseBusiness size={15} />
              Employee ID: {employee?.employeeId || "N/A"}
            </div>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm sm:self-center">
            <div className="rounded-xl bg-white/15 p-3">
              <CalendarDays size={27} />
            </div>

            <div>
              <p className="text-xs text-blue-100">
                Today's Attendance
              </p>

              <p className="mt-1 text-lg font-bold">
                {today?.status || "Not Marked"}
              </p>
            </div>
          </div>
        </div>

        <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Present Days"
          value={monthly.present || 0}
          subtitle="This month"
          icon={CheckCircle2}
          iconColor="text-green-600"
          iconBg="bg-green-50"
        />

        <StatCard
          title="Absent Days"
          value={monthly.absent || 0}
          subtitle="This month"
          icon={XCircle}
          iconColor="text-red-600"
          iconBg="bg-red-50"
        />

        <StatCard
          title="Available Leaves"
          value={availableLeave}
          subtitle={`${usedLeave} leaves used out of ${totalLeave}`}
          icon={CalendarCheck}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />

        <StatCard
          title="Unread Announcements"
          value={announcements.unread || 0}
          subtitle="Company updates"
          icon={Megaphone}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
      </div>

      {/* Attendance and Leave */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Attendance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Attendance Overview"
            subtitle="Your monthly attendance summary"
            icon={Clock3}
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                label: "Present",
                value: monthly.present,
                color: "text-green-600",
                bg: "bg-green-50",
              },
              {
                label: "Late",
                value: monthly.late,
                color: "text-orange-600",
                bg: "bg-orange-50",
              },
              {
                label: "Half Day",
                value: monthly.halfDay,
                color: "text-yellow-600",
                bg: "bg-yellow-50",
              },
              {
                label: "Absent",
                value: monthly.absent,
                color: "text-red-600",
                bg: "bg-red-50",
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`rounded-xl p-4 ${item.bg}`}
              >
                <p className="text-xs font-medium text-slate-500">
                  {item.label}
                </p>

                <p className={`mt-2 text-2xl font-bold ${item.color}`}>
                  {item.value || 0}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-700">
                Today's Details
              </p>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                  today?.status
                )}`}
              >
                {today?.status || "Not Marked"}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400">
                  Check In
                </p>

                <p className="mt-1 font-semibold text-slate-800">
                  {formatTime(today?.checkIn)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">
                  Check Out
                </p>

                <p className="mt-1 font-semibold text-slate-800">
                  {formatTime(today?.checkOut)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Leave Balance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Leave Balance"
            subtitle="Your available leave details"
            icon={CalendarDays}
          />

          <div className="space-y-5">
            {[
              {
                label: "Casual Leave",
                data: leaveBalance.casual,
                color: "bg-blue-500",
              },
              {
                label: "Sick Leave",
                data: leaveBalance.sick,
                color: "bg-green-500",
              },
              {
                label: "Paid Leave",
                data: leaveBalance.paid,
                color: "bg-purple-500",
              },
            ].map((item) => {
              const total = Number(item.data?.total || 0);
              const used = Number(item.data?.used || 0);
              const remaining = Math.max(total - used, 0);
              const percentage =
                total > 0 ? Math.min((used / total) * 100, 100) : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-700">
                      {item.label}
                    </p>

                    <p className="text-xs font-medium text-slate-500">
                      {remaining} / {total} available
                    </p>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    {used} used
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs text-slate-400">Pending</p>
              <p className="mt-1 text-xl font-bold text-yellow-600">
                {leaveSummary.pending || 0}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Approved</p>
              <p className="mt-1 text-xl font-bold text-green-600">
                {leaveSummary.approved || 0}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-400">Rejected</p>
              <p className="mt-1 text-xl font-bold text-red-600">
                {leaveSummary.rejected || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tasks and Payroll */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Tasks */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="My Tasks"
            subtitle="Your assigned work overview"
            icon={ClipboardList}
          />

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-yellow-50 p-3">
              <p className="text-xs text-slate-500">Pending</p>
              <p className="mt-2 text-2xl font-bold text-yellow-600">
                {taskSummary.pending || 0}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3">
              <p className="text-xs text-slate-500">In Progress</p>
              <p className="mt-2 text-2xl font-bold text-blue-600">
                {taskSummary.inProgress || 0}
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3">
              <p className="text-xs text-slate-500">Completed</p>
              <p className="mt-2 text-2xl font-bold text-green-600">
                {taskSummary.completed || 0}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {tasks.recent?.length > 0 ? (
              tasks.recent.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {task.title || task.taskTitle || "Untitled Task"}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Due: {formatDate(task.dueDate)}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      task.status
                    )}`}
                  >
                    {task.status || "Pending"}
                  </span>
                </div>
              ))
            ) : (
              <EmptyState message="No tasks assigned yet." />
            )}
          </div>
        </div>

        {/* Payroll */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Salary Overview"
            subtitle="Your latest payroll information"
            icon={Wallet}
          />

          {latestPayroll ? (
            <>
              <div className="rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-5 text-white">
                <p className="text-sm text-blue-100">
                  Latest Net Salary
                </p>

                <h2 className="mt-2 text-3xl font-bold">
                  {formatCurrency(latestPayroll.netSalary)}
                </h2>

                <p className="mt-3 text-xs text-blue-100">
                  {new Date(
                    latestPayroll.year,
                    latestPayroll.month - 1
                  ).toLocaleDateString("en-IN", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">
                    Basic Salary
                  </p>
                  <p className="mt-1 font-bold text-slate-800">
                    {formatCurrency(latestPayroll.basicSalary)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Allowances
                  </p>
                  <p className="mt-1 font-bold text-green-600">
                    {formatCurrency(latestPayroll.allowances)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Bonus
                  </p>
                  <p className="mt-1 font-bold text-green-600">
                    {formatCurrency(latestPayroll.bonus)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">
                    Deductions
                  </p>
                  <p className="mt-1 font-bold text-red-600">
                    {formatCurrency(latestPayroll.deductions)}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <EmptyState message="No salary information available yet." />
          )}

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="mb-3 text-sm font-semibold text-slate-700">
              Recent Salary History
            </p>

            {payroll.history?.length > 0 ? (
              payroll.history.slice(0, 3).map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between border-b border-slate-50 py-3 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      {new Date(
                        item.year,
                        item.month - 1
                      ).toLocaleDateString("en-IN", {
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <p className="text-sm font-bold text-slate-800">
                    {formatCurrency(item.netSalary)}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">
                No salary history available.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Leaves and Announcements */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Recent Leaves */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Recent Leave Requests"
            subtitle="Your latest leave applications"
            icon={CalendarClock}
          />

          <div className="space-y-3">
            {leaves.recent?.length > 0 ? (
              leaves.recent.map((leave) => (
                <div
                  key={leave._id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {leave.leaveType} Leave
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDate(leave.startDate)} - {formatDate(leave.endDate)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        leave.status
                      )}`}
                    >
                      {leave.status}
                    </span>
                  </div>

                  <p className="mt-3 text-xs text-slate-500">
                    Reason: {leave.reason || "Not provided"}
                  </p>
                </div>
              ))
            ) : (
              <EmptyState message="No recent leave requests." />
            )}
          </div>
        </div>

        {/* Announcements */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <SectionHeader
            title="Company Announcements"
            subtitle="Latest updates from your company"
            icon={Megaphone}
          />

          <div className="mb-4 flex gap-3">
            <div className="flex-1 rounded-xl bg-purple-50 p-3">
              <p className="text-xs text-slate-500">
                Total
              </p>
              <p className="mt-1 text-xl font-bold text-purple-600">
                {announcements.total || 0}
              </p>
            </div>

            <div className="flex-1 rounded-xl bg-green-50 p-3">
              <p className="text-xs text-slate-500">
                Read
              </p>
              <p className="mt-1 text-xl font-bold text-green-600">
                {announcements.read || 0}
              </p>
            </div>

            <div className="flex-1 rounded-xl bg-orange-50 p-3">
              <p className="text-xs text-slate-500">
                Unread
              </p>
              <p className="mt-1 text-xl font-bold text-orange-600">
                {announcements.unread || 0}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {announcements.recent?.length > 0 ? (
              announcements.recent.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 gap-3">
                      <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                        <Megaphone size={18} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800">
                          {item.title || "Company Announcement"}
                        </p>

                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                          {item.message || item.description || item.content || ""}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          {formatDate(item.publishedAt)}
                        </p>
                      </div>
                    </div>

                    {!item.isRead && (
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                    )}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState message="No new announcements available." />
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
