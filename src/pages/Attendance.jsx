
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import employeeApi from "../services/employeeApi";

import {
  Clock3,
  CalendarDays,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LogIn,
  LogOut,
  Timer,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  X,
  CalendarCheck,
  CalendarClock,
  Hourglass,
  ShieldCheck,
  CircleDot,
} from "lucide-react";

const getIndiaDate = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

const getCurrentMonth = () => getIndiaDate().slice(0, 7);

const formatDate = (date) => {
  if (!date) return "--";

  return new Date(date).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "--:--";

  return new Date(date).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatHours = (hours = 0) => {
  const value = Number(hours || 0);

  const wholeHours = Math.floor(value);
  const minutes = Math.round((value - wholeHours) * 60);

  return `${wholeHours}h ${minutes}m`;
};

const getStatusStyle = (status) => {
  const styles = {
    Present: "bg-green-50 text-green-700 border-green-100",
    Late: "bg-orange-50 text-orange-700 border-orange-100",
    "Half-Day": "bg-yellow-50 text-yellow-700 border-yellow-100",
    Absent: "bg-red-50 text-red-700 border-red-100",
  };

  return styles[status] || "bg-slate-100 text-slate-600 border-slate-200";
};

const getCalendarStyle = (status) => {
  const styles = {
    Present: "bg-green-100 text-green-700 border-green-200",
    Late: "bg-orange-100 text-orange-700 border-orange-200",
    "Half-Day": "bg-yellow-100 text-yellow-700 border-yellow-200",
    Absent: "bg-red-50 text-red-600 border-red-100",
  };

  return styles[status] || "bg-slate-50 text-slate-400 border-slate-100";
};

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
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

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
};

const Attendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [summary, setSummary] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [modalAction, setModalAction] = useState(null);

  const today = getIndiaDate();

  const todayAttendance = useMemo(() => {
    return attendance.find((item) => item.date === today) || null;
  }, [attendance, today]);

  const hasCheckedIn = Boolean(todayAttendance?.checkIn);
  const hasCheckedOut = Boolean(todayAttendance?.checkOut);

  const fetchAttendance = async () => {
    try {
      setLoading(true);

      const [attendanceResponse, summaryResponse] = await Promise.all([
        employeeApi.get("/my-attendance", {
          params: { month: selectedMonth },
        }),

        employeeApi.get("/my-summary", {
          params: { month: selectedMonth },
        }),
      ]);

      if (attendanceResponse.data.success) {
        setAttendance(attendanceResponse.data.attendance || []);
      }

      if (summaryResponse.data.success) {
        setSummary(summaryResponse.data.summary || null);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load attendance details"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedMonth]);

  const handleAttendanceAction = async () => {
    if (!modalAction) return;

    try {
      setActionLoading(true);

      const response =
        modalAction === "check-in"
          ? await employeeApi.post("/check-in")
          : await employeeApi.patch("/check-out");

      if (response.data.success) {
        toast.success(response.data.message || "Attendance updated successfully");

        setModalAction(null);

        await fetchAttendance();
      } else {
        toast.error(response.data.message || "Attendance action failed");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const changeMonth = (direction) => {
    const [year, month] = selectedMonth.split("-").map(Number);

    const date = new Date(year, month - 1 + direction, 1);

    const newMonth = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
    ].join("-");

    if (newMonth > getCurrentMonth()) return;

    setSelectedMonth(newMonth);
  };

  const monthLabel = new Date(
    Number(selectedMonth.split("-")[0]),
    Number(selectedMonth.split("-")[1]) - 1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  const isCurrentMonth = selectedMonth === getCurrentMonth();

  const calendarData = useMemo(() => {
    if (!summary) return [];

    const [year, month] = selectedMonth.split("-").map(Number);

    const totalDays = new Date(year, month, 0).getDate();

    const firstDay = new Date(year, month - 1, 1).getDay();

    const attendanceMap = new Map(
      (summary.calendar || []).map((item) => [item.date, item])
    );

    const cells = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push(null);
    }

    for (let day = 1; day <= totalDays; day++) {
      const date = `${selectedMonth}-${String(day).padStart(2, "0")}`;

      const record = attendanceMap.get(date);
      const weekday = new Date(year, month - 1, day).getDay();

      cells.push({
        day,
        date,
        record,
        isSunday: weekday === 0,
        isFuture: date > today,
      });
    }

    return cells;
  }, [summary, selectedMonth, today]);

  const workingHours = todayAttendance?.workingHours
    ? formatHours(todayAttendance.workingHours)
    : todayAttendance?.checkIn && !todayAttendance?.checkOut
      ? formatHours(
          (Date.now() - new Date(todayAttendance.checkIn).getTime()) /
            (1000 * 60 * 60)
        )
      : "0h 0m";

  const attendanceStatus = todayAttendance?.status || "Not Marked";

  const isTodaySelected = selectedMonth === getCurrentMonth();

  const canCheckIn = isTodaySelected && !hasCheckedIn;
  const canCheckOut = isTodaySelected && hasCheckedIn && !hasCheckedOut;

  return (
    <div className="space-y-7 pb-8">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-100 p-2.5 text-blue-700">
              <CalendarCheck size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Attendance
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Track your daily attendance and working hours.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAttendance}
          disabled={loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-[45vh] flex-col items-center justify-center">
          <LoaderCircle size={38} className="animate-spin text-blue-600" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading attendance...
          </p>
        </div>
      ) : (
        <>
          {/* Today's Attendance Banner */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-5">

              {/* Left Side */}
              <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-600 p-6 text-white sm:p-8 lg:col-span-3">
                <div className="flex items-center gap-2 text-sm font-medium text-blue-100">
                  <CalendarDays size={17} />
                  Today's Attendance
                </div>

                <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                  {new Date().toLocaleDateString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    weekday: "long",
                  })}
                </h2>

                <p className="mt-1 text-sm text-blue-100">
                  {formatDate(today)}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <span
                    className={`rounded-full border px-4 py-2 text-xs font-bold ${
                      attendanceStatus === "Not Marked"
                        ? "border-white/20 bg-white/10 text-white"
                        : "border-white/20 bg-white/15 text-white"
                    }`}
                  >
                    {attendanceStatus}
                  </span>

                  {hasCheckedOut && (
                    <span className="flex items-center gap-1.5 text-xs text-blue-100">
                      <CheckCircle2 size={15} />
                      Day completed
                    </span>
                  )}

                  {hasCheckedIn && !hasCheckedOut && (
                    <span className="flex items-center gap-1.5 text-xs text-blue-100">
                      <CircleDot size={13} />
                      Currently checked in
                    </span>
                  )}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={!canCheckIn || actionLoading}
                    onClick={() => setModalAction("check-in")}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-lg transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogIn size={19} />
                    {hasCheckedIn ? "Checked In" : "Check In"}
                  </button>

                  <button
                    type="button"
                    disabled={!canCheckOut || actionLoading}
                    onClick={() => setModalAction("check-out")}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogOut size={19} />
                    {hasCheckedOut ? "Checked Out" : "Check Out"}
                  </button>
                </div>

                {!isTodaySelected && (
                  <p className="mt-4 text-xs text-blue-100">
                    Select the current month to manage today's attendance.
                  </p>
                )}
              </div>

              {/* Right Side */}
              <div className="p-6 sm:p-8 lg:col-span-2">
                <h3 className="font-bold text-slate-900">
                  Today's Activity
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Your check-in and check-out details
                </p>

                <div className="mt-7 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-green-50 p-3 text-green-600">
                      <LogIn size={21} />
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Check In Time
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {formatTime(todayAttendance?.checkIn)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                      <LogOut size={21} />
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Check Out Time
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {formatTime(todayAttendance?.checkOut)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                      <Timer size={21} />
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Working Hours
                      </p>

                      <p className="mt-1 text-lg font-bold text-slate-800">
                        {workingHours}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Monthly Statistics */}
          <div>
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Monthly Overview
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Your attendance performance for {monthLabel}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  className="cursor-pointer rounded-lg p-2 text-slate-600 transition hover:bg-slate-100"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-28 text-center text-sm font-semibold text-slate-700">
                  {monthLabel}
                </span>

                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  disabled={isCurrentMonth}
                  className="cursor-pointer rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                title="Present Days"
                value={summary?.presentDays ?? 0}
                subtitle="Days present"
                icon={CheckCircle2}
                color="bg-green-50 text-green-600"
              />

              <StatCard
                title="Absent Days"
                value={summary?.absentDays ?? 0}
                subtitle="Days absent"
                icon={XCircle}
                color="bg-red-50 text-red-600"
              />

              <StatCard
                title="Late Days"
                value={summary?.lateDays ?? 0}
                subtitle="Late check-ins"
                icon={AlertCircle}
                color="bg-orange-50 text-orange-600"
              />

              <StatCard
                title="Half Days"
                value={summary?.halfDays ?? 0}
                subtitle="Half-day attendance"
                icon={Hourglass}
                color="bg-yellow-50 text-yellow-600"
              />
            </div>
          </div>

          {/* Calendar and Working Hours */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

            {/* Calendar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Attendance Calendar
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Daily attendance status
                  </p>
                </div>

                <CalendarDays className="text-blue-600" size={22} />
              </div>

              <div className="grid grid-cols-7 gap-2 text-center">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                  (day) => (
                    <div
                      key={day}
                      className="py-2 text-xs font-semibold text-slate-400"
                    >
                      {day}
                    </div>
                  )
                )}

                {calendarData.map((item, index) => {
                  if (!item) {
                    return (
                      <div key={`empty-${index}`} />
                    );
                  }

                  const status = item.record?.status;
                  const isToday = item.date === today;

                  return (
                    <div
                      key={item.date}
                      title={
                        status
                          ? `${item.date}: ${status}`
                          : item.isSunday
                            ? "Sunday"
                            : item.isFuture
                              ? "Upcoming"
                              : "No attendance record"
                      }
                      className={`flex aspect-square flex-col items-center justify-center rounded-xl border text-xs transition ${
                        status
                          ? getCalendarStyle(status)
                          : item.isSunday
                            ? "border-transparent bg-slate-50 text-slate-300"
                            : item.isFuture
                              ? "border-transparent bg-white text-slate-300"
                              : "border-slate-100 bg-slate-50 text-slate-500"
                      } ${
                        isToday
                          ? "ring-2 ring-blue-500 ring-offset-2"
                          : ""
                      }`}
                    >
                      <span className="font-bold">
                        {item.day}
                      </span>

                      {status && (
                        <span className="mt-1 hidden text-[9px] font-semibold sm:block">
                          {status === "Half-Day" ? "Half" : status}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-wrap gap-x-4 gap-y-3 border-t border-slate-100 pt-5">
                {[
                  ["Present", "bg-green-500"],
                  ["Late", "bg-orange-500"],
                  ["Half-Day", "bg-yellow-500"],
                  ["Absent", "bg-red-500"],
                  ["Sunday", "bg-slate-300"],
                ].map(([label, color]) => (
                  <div
                    key={label}
                    className="flex items-center gap-2"
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${color}`} />

                    <span className="text-xs text-slate-500">
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Working Hours */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                  <Clock3 size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Working Hours
                  </h3>

                  <p className="text-xs text-slate-400">
                    Monthly total
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <p className="text-3xl font-bold text-slate-900">
                  {formatHours(summary?.totalWorkingHours)}
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Total recorded working time
                </p>
              </div>

              <div className="mt-7 space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Office Start
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    09:30 AM
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Half Day Below
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    4 Hours
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">
                    Current Status
                  </span>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      attendanceStatus
                    )}`}
                  >
                    {attendanceStatus}
                  </span>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-blue-600"
                  />

                  <p className="text-xs leading-5 text-blue-700">
                    Remember to check out before leaving the office.
                    Your attendance is recorded automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Attendance History */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:px-6">
              <div>
                <h3 className="font-bold text-slate-900">
                  Attendance History
                </h3>

                <p className="mt-1 text-xs text-slate-400">
                  Daily attendance records for {monthLabel}
                </p>
              </div>

              <span className="text-xs font-medium text-slate-500">
                {attendance.length} records
              </span>
            </div>

            {attendance.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      {[
                        "Date",
                        "Check In",
                        "Check Out",
                        "Working Hours",
                        "Status",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {attendance.map((item) => (
                      <tr
                        key={item._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                          {formatDate(item.date)}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatTime(item.checkIn)}
                        </td>

                        <td className="px-6 py-4 text-sm text-slate-600">
                          {formatTime(item.checkOut)}
                        </td>

                        <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                          {formatHours(item.workingHours)}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-10">
                <div className="flex flex-col items-center text-center">
                  <div className="rounded-full bg-slate-100 p-4 text-slate-400">
                    <CalendarClock size={26} />
                  </div>

                  <p className="mt-4 font-semibold text-slate-700">
                    No attendance records found
                  </p>

                  <p className="mt-1 text-sm text-slate-400">
                    No records available for {monthLabel}.
                  </p>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Confirmation Modal */}
      {modalAction && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !actionLoading) {
              setModalAction(null);
            }
          }}
        >
          <div className="w-full max-w-md animate-in fade-in zoom-in-95 rounded-3xl bg-white p-6 shadow-2xl duration-200 sm:p-7">

            <div className="flex items-center justify-between">
              <div
                className={`rounded-2xl p-3 ${
                  modalAction === "check-in"
                    ? "bg-green-50 text-green-600"
                    : "bg-orange-50 text-orange-600"
                }`}
              >
                {modalAction === "check-in" ? (
                  <LogIn size={25} />
                ) : (
                  <LogOut size={25} />
                )}
              </div>

              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setModalAction(null)}
                className="cursor-pointer rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed"
              >
                <X size={20} />
              </button>
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              Confirm {modalAction === "check-in" ? "Check In" : "Check Out"}?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {modalAction === "check-in"
                ? "Are you sure you want to mark your attendance for today? Your check-in time will be recorded."
                : "Are you sure you want to check out? Your total working hours will be calculated."}
            </p>

            <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Date
                </span>

                <span className="text-sm font-semibold text-slate-800">
                  {formatDate(today)}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Current Time
                </span>

                <span className="text-sm font-semibold text-slate-800">
                  {formatTime(new Date())}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setModalAction(null)}
                className="flex-1 cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={actionLoading}
                onClick={handleAttendanceAction}
                className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  modalAction === "check-in"
                    ? "bg-green-600 shadow-green-200 hover:bg-green-700"
                    : "bg-orange-500 shadow-orange-200 hover:bg-orange-600"
                }`}
              >
                {actionLoading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {modalAction === "check-in" ? (
                      <LogIn size={17} />
                    ) : (
                      <LogOut size={17} />
                    )}

                    Confirm
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;
