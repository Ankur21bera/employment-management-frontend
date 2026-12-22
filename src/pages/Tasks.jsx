
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import employeeApi from "../services/employeeApi";

import {
  ListTodo,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  RefreshCw,
  Search,
  Filter,
  Eye,
  X,
  Play,
  Paperclip,
  FileText,
  Upload,
  Send,
  MessageCircle,
  LoaderCircle,
  ExternalLink,
  Flag,
  CircleDot,
  CheckCheck,
  UserRound,
  CalendarClock,
  Trash2,
  BarChart3,
} from "lucide-react";

const formatDate = (date) => {
  if (!date) return "--";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "--";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getPriorityStyle = (priority) => {
  const styles = {
    Low: "bg-slate-100 text-slate-600 border-slate-200",
    Medium: "bg-blue-50 text-blue-700 border-blue-100",
    High: "bg-orange-50 text-orange-700 border-orange-100",
    Urgent: "bg-red-50 text-red-700 border-red-100",
  };

  return styles[priority] || styles.Medium;
};

const getStatusStyle = (status) => {
  const styles = {
    Pending: "bg-yellow-50 text-yellow-700 border-yellow-100",
    "In Progress": "bg-blue-50 text-blue-700 border-blue-100",
    Completed: "bg-green-50 text-green-700 border-green-100",
  };

  return styles[status] || "bg-slate-100 text-slate-600 border-slate-200";
};

const getProgressColor = (progress) => {
  if (progress === 100) return "bg-green-500";
  if (progress >= 60) return "bg-blue-600";
  if (progress >= 30) return "bg-indigo-500";
  return "bg-orange-500";
};

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <h3 className="mt-3 text-3xl font-bold text-slate-900">
          {value}
        </h3>
        <p className="mt-2 text-xs text-slate-400">{subtitle}</p>
      </div>

      <div className={`rounded-xl p-3 ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

const AttachmentButton = ({ attachment, label }) => {
  if (!attachment?.url) {
    return (
      <span className="text-xs text-slate-400">No attachment</span>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        window.open(attachment.url, "_blank", "noopener,noreferrer")
      }
      className="inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
    >
      <Paperclip size={14} />
      <span className="max-w-40 truncate">
        {label || attachment.originalName || "View file"}
      </span>
      <ExternalLink size={13} />
    </button>
  );
};

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  const [selectedTask, setSelectedTask] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);

  const [progress, setProgress] = useState(0);
  const [workDescription, setWorkDescription] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [comment, setComment] = useState("");

  const fetchTasks = async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      const { data } = await employeeApi.get("/my-tasks");

      if (data.success) {
        setTasks(data.tasks || []);

        if (selectedTask?._id) {
          const updatedTask = (data.tasks || []).find(
            (task) => task._id === selectedTask._id
          );

          if (updatedTask) {
            setSelectedTask(updatedTask);
            setProgress(updatedTask.progress || 0);
          }
        }
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to load tasks."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const statistics = useMemo(() => {
    return {
      total: tasks.length,
      pending: tasks.filter((task) => task.status === "Pending").length,
      inProgress: tasks.filter(
        (task) => task.status === "In Progress"
      ).length,
      completed: tasks.filter(
        (task) => task.status === "Completed"
      ).length,
      urgent: tasks.filter(
        (task) =>
          task.priority === "Urgent" &&
          task.status !== "Completed"
      ).length,
    };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesStatus =
        filterStatus === "All" || task.status === filterStatus;

      const matchesPriority =
        filterPriority === "All" ||
        task.priority === filterPriority;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        task.title?.toLowerCase().includes(searchText) ||
        task.description?.toLowerCase().includes(searchText);

      return matchesStatus && matchesPriority && matchesSearch;
    });
  }, [tasks, filterStatus, filterPriority, search]);

  const updateTaskInList = (updatedTask) => {
    setTasks((previous) =>
      previous.map((task) =>
        task._id === updatedTask._id ? updatedTask : task
      )
    );

    setSelectedTask(updatedTask);
    setProgress(updatedTask.progress || 0);
  };

  const openTaskDetails = async (task) => {
    setSelectedTask(task);
    setProgress(task.progress || 0);
    setWorkDescription(task.workDescription || "");
    setAttachment(null);
    setComment("");
    setShowDetails(true);

    try {
      const { data } = await employeeApi.get(
        `/my-tasks/${task._id}`
      );

      if (data.success) {
        setSelectedTask(data.task);
        setProgress(data.task.progress || 0);
        setWorkDescription(data.task.workDescription || "");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to load task details."
      );
    }
  };

  const handleStartTask = async () => {
    if (!selectedTask) return;

    try {
      setActionLoading(true);

      const { data } = await employeeApi.patch(
        `/my-tasks/${selectedTask._id}/start`
      );

      if (data.success) {
        updateTaskInList(data.task);
        toast.success(data.message || "Task started successfully.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to start task."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleProgressUpdate = async () => {
    if (!selectedTask) return;

    if (
      !Number.isInteger(Number(progress)) ||
      Number(progress) < 0 ||
      Number(progress) > 99
    ) {
      toast.error("Progress must be between 0 and 99.");
      return;
    }

    try {
      setActionLoading(true);

      const { data } = await employeeApi.patch(
        `/my-tasks/${selectedTask._id}/progress`,
        { progress: Number(progress) }
      );

      if (data.success) {
        updateTaskInList(data.task);
        toast.success(data.message || "Progress updated.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to update progress."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleAttachmentChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only PDF, JPG and PNG files are allowed.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10 MB.");
      event.target.value = "";
      return;
    }

    setAttachment(file);
  };

  const handleSubmitWork = async (event) => {
    event.preventDefault();

    if (!selectedTask) return;

    if (!workDescription.trim() && !attachment) {
      toast.error("Enter work description or attach a file.");
      return;
    }

    try {
      setActionLoading(true);

      const formData = new FormData();

      formData.append("workDescription", workDescription.trim());

      if (attachment) {
        formData.append("attachment", attachment);
      }

      const { data } = await employeeApi.post(
        `/my-tasks/${selectedTask._id}/submit`,
        formData
      );

      if (data.success) {
        updateTaskInList(data.task);
        setAttachment(null);

        toast.success(data.message || "Work submitted successfully.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to submit work."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteTask = async () => {
    if (!selectedTask) return;

    if (
      !selectedTask.workDescription?.trim() &&
      !selectedTask.workAttachment?.url &&
      !workDescription.trim() &&
      !attachment
    ) {
      toast.error("Submit your work before completing this task.");
      return;
    }

    try {
      setActionLoading(true);

      const { data } = await employeeApi.patch(
        `/my-tasks/${selectedTask._id}/complete`
      );

      if (data.success) {
        updateTaskInList(data.task);
        toast.success(data.message || "Task completed successfully.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Unable to complete task."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddComment = async (event) => {
    event.preventDefault();

    if (!comment.trim() || !selectedTask) return;

    try {
      setActionLoading(true);

      const { data } = await employeeApi.post(
        `/my-tasks/${selectedTask._id}/comments`,
        { message: comment.trim() }
      );

      if (data.success) {
        setSelectedTask((previous) => ({
          ...previous,
          comments: data.comments || [],
        }));

        setTasks((previous) =>
          previous.map((task) =>
            task._id === selectedTask._id
              ? { ...task, comments: data.comments || [] }
              : task
          )
        );

        setComment("");
        toast.success("Comment added successfully.");
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to add comment."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const closeDetails = () => {
    if (actionLoading) return;

    setShowDetails(false);
    setSelectedTask(null);
    setAttachment(null);
    setComment("");
  };

  return (
    <div className="space-y-7 pb-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
            <ListTodo size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              My Tasks
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track your assigned work and manage your progress.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchTasks(false)}
          disabled={refreshing || loading}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Tasks
        </button>
      </div>

      {/* Overview Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-blue-600 p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-blue-100">
              Employee Workspace
            </p>

            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
              Stay focused. Get things done.
            </h2>

            <p className="mt-2 text-sm leading-6 text-blue-100">
              Manage your assigned tasks, update your progress and
              submit completed work from one place.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="min-w-28 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-blue-100">Total Tasks</p>
              <p className="mt-2 text-3xl font-bold">
                {statistics.total}
              </p>
            </div>

            <div className="min-w-28 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-blue-100">Urgent Tasks</p>
              <p className="mt-2 text-3xl font-bold">
                {statistics.urgent}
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
          title="Total Tasks"
          value={statistics.total}
          subtitle="All assigned tasks"
          icon={ListTodo}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Pending"
          value={statistics.pending}
          subtitle="Waiting to be started"
          icon={Clock}
          color="bg-yellow-50 text-yellow-600"
        />

        <StatCard
          title="In Progress"
          value={statistics.inProgress}
          subtitle="Currently working"
          icon={BarChart3}
          color="bg-indigo-50 text-indigo-600"
        />

        <StatCard
          title="Completed"
          value={statistics.completed}
          subtitle="Successfully completed"
          icon={CheckCircle2}
          color="bg-green-50 text-green-600"
        />
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-blue-600" />
          <h2 className="font-bold text-slate-800">Find Your Tasks</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search task title or description..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={filterPriority}
            onChange={(event) => setFilterPriority(event.target.value)}
            className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Urgent">Urgent</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Assigned Tasks
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredTasks.length} task(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-[35vh] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
            <LoaderCircle
              size={36}
              className="animate-spin text-blue-600"
            />
            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading your tasks...
            </p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10">
            <div className="mx-auto flex max-w-sm flex-col items-center text-center">
              <div className="rounded-full bg-slate-100 p-5 text-slate-400">
                <ListTodo size={30} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                No tasks found
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                {tasks.length === 0
                  ? "You don't have any assigned tasks right now."
                  : "Try changing your search or filters."}
              </p>

              {(search ||
                filterStatus !== "All" ||
                filterPriority !== "All") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilterStatus("All");
                    setFilterPriority("All");
                  }}
                  className="mt-4 cursor-pointer text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            {filteredTasks.map((task) => (
              <div
                key={task._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                      <FileText size={21} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words font-bold text-slate-900">
                        {task.title}
                      </h3>

                      <p className="mt-1 line-clamp-2 text-sm leading-5 text-slate-500">
                        {task.description || "No description provided."}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openTaskDetails(task)}
                    className="shrink-0 cursor-pointer rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                    title="View task details"
                  >
                    <Eye size={18} />
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                      task.status
                    )}`}
                  >
                    {task.status}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${getPriorityStyle(
                      task.priority
                    )}`}
                  >
                    <Flag size={12} />
                    {task.priority}
                  </span>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Task Progress
                    </span>

                    <span className="text-sm font-bold text-slate-800">
                      {task.progress || 0}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${getProgressColor(
                        task.progress || 0
                      )}`}
                      style={{
                        width: `${Math.min(task.progress || 0, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-2">
                    <CalendarDays
                      size={16}
                      className="shrink-0 text-slate-400"
                    />
                    <div>
                      <p className="text-[10px] font-medium text-slate-400">
                        Start Date
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">
                        {formatDate(task.startDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <CalendarClock
                      size={16}
                      className="shrink-0 text-slate-400"
                    />
                    <div>
                      <p className="text-[10px] font-medium text-slate-400">
                        Deadline
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700">
                        {formatDate(task.deadline)}
                      </p>
                    </div>
                  </div>
                </div>

                {task.attachment?.url && (
                  <div className="mt-4">
                    <AttachmentButton
                      attachment={task.attachment}
                      label="Admin Attachment"
                    />
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <MessageCircle size={15} />
                    {task.comments?.length || 0} comments
                  </div>

                  <button
                    type="button"
                    onClick={() => openTaskDetails(task)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    Manage Task
                    <ExternalLink size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      {showDetails && selectedTask && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !actionLoading
            ) {
              closeDetails();
            }
          }}
        >
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-indigo-700 to-blue-600 px-5 py-6 text-white sm:px-7">
              <div className="min-w-0">
                <div className="mb-3 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold">
                    {selectedTask.status}
                  </span>

                  <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold">
                    {selectedTask.priority} Priority
                  </span>
                </div>

                <h2 className="break-words text-xl font-bold sm:text-2xl">
                  {selectedTask.title}
                </h2>

                <p className="mt-2 text-sm text-blue-100">
                  Review task details and submit your work.
                </p>
              </div>

              <button
                type="button"
                disabled={actionLoading}
                onClick={closeDetails}
                className="shrink-0 cursor-pointer rounded-xl p-2 text-white transition hover:bg-white/15 disabled:cursor-not-allowed"
              >
                <X size={21} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-5 sm:p-7">

              {/* Task Description */}
              <section>
                <h3 className="mb-2 text-sm font-bold text-slate-800">
                  Task Description
                </h3>

                <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  {selectedTask.description || "No description provided."}
                </p>
              </section>

              {/* Task Information */}
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 p-3">
                  <CalendarDays size={18} className="text-blue-600" />
                  <p className="mt-3 text-[11px] text-slate-400">
                    Start Date
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-800">
                    {formatDate(selectedTask.startDate)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-3">
                  <CalendarClock size={18} className="text-orange-600" />
                  <p className="mt-3 text-[11px] text-slate-400">
                    Deadline
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-800">
                    {formatDate(selectedTask.deadline)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-3">
                  <Clock size={18} className="text-indigo-600" />
                  <p className="mt-3 text-[11px] text-slate-400">
                    Assigned On
                  </p>
                  <p className="mt-1 text-xs font-bold text-slate-800">
                    {formatDate(selectedTask.assignedDate)}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 p-3">
                  <UserRound size={18} className="text-green-600" />
                  <p className="mt-3 text-[11px] text-slate-400">
                    Assigned By
                  </p>
                  <p className="mt-1 truncate text-xs font-bold text-slate-800">
                    {selectedTask.assignedBy?.email || "Admin"}
                  </p>
                </div>
              </section>

              {/* Admin Attachment */}
              <section className="rounded-xl border border-slate-200 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Paperclip size={18} className="text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-800">
                    Task Attachment
                  </h3>
                </div>

                <AttachmentButton
                  attachment={selectedTask.attachment}
                  label={selectedTask.attachment?.originalName}
                />
              </section>

              {/* Progress */}
              <section className="rounded-2xl border border-slate-200 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800">
                    Your Progress
                  </h3>

                  <span className="text-lg font-bold text-blue-700">
                    {selectedTask.progress || 0}%
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${getProgressColor(
                      selectedTask.progress || 0
                    )}`}
                    style={{
                      width: `${Math.min(selectedTask.progress || 0, 100)}%`,
                    }}
                  />
                </div>

                {selectedTask.status !== "Completed" && (
                  <div className="mt-5 space-y-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-600">
                          Update Progress
                        </label>

                        <span className="text-xs font-bold text-blue-600">
                          {progress}%
                        </span>
                      </div>

                      <input
                        type="range"
                        min="0"
                        max="99"
                        step="1"
                        value={progress}
                        onChange={(event) =>
                          setProgress(Number(event.target.value))
                        }
                        className="w-full cursor-pointer accent-blue-600"
                      />

                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>0%</span>
                        <span>50%</span>
                        <span>99%</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleProgressUpdate}
                      disabled={
                        actionLoading ||
                        selectedTask.status === "Pending" && progress === 0
                      }
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <LoaderCircle size={17} className="animate-spin" />
                      ) : (
                        <BarChart3 size={17} />
                      )}
                      Save Progress
                    </button>
                  </div>
                )}
              </section>

              {/* Start Task */}
              {selectedTask.status === "Pending" && (
                <section className="rounded-2xl border border-yellow-200 bg-yellow-50 p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-white p-2 text-yellow-600">
                      <Play size={20} />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-slate-800">
                        Ready to start?
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Start this task when you are ready to begin working.
                      </p>

                      <button
                        type="button"
                        onClick={handleStartTask}
                        disabled={actionLoading}
                        className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionLoading ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <Play size={16} />
                        )}
                        Start Task
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* Submit Work */}
              {selectedTask.status !== "Completed" && (
                <section className="rounded-2xl border border-slate-200 p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Upload size={19} className="text-blue-600" />
                    <h3 className="text-sm font-bold text-slate-800">
                      Submit Your Work
                    </h3>
                  </div>

                  <form onSubmit={handleSubmitWork} className="space-y-4">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-700">
                        Work Description
                      </label>

                      <textarea
                        rows={4}
                        value={workDescription}
                        onChange={(event) =>
                          setWorkDescription(event.target.value)
                        }
                        maxLength={2000}
                        placeholder="Describe the work you have completed..."
                        className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                      <p className="mt-1 text-right text-[11px] text-slate-400">
                        {workDescription.length}/2000
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-semibold text-slate-700">
                        Upload Work Attachment
                        <span className="ml-1 font-normal text-slate-400">
                          (Optional)
                        </span>
                      </label>

                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-5 transition hover:border-blue-400 hover:bg-blue-50/50">
                        <Upload size={23} className="text-blue-600" />

                        <p className="mt-2 text-sm font-semibold text-slate-700">
                          Click to upload your file
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          PDF, JPG or PNG · Maximum 10 MB
                        </p>

                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleAttachmentChange}
                          className="hidden"
                        />
                      </label>

                      {attachment && (
                        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <FileText
                              size={18}
                              className="shrink-0 text-blue-600"
                            />

                            <span className="truncate text-xs font-semibold text-slate-700">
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

                    {selectedTask.workAttachment?.url && (
                      <div className="rounded-xl bg-green-50 p-3">
                        <p className="mb-2 text-xs font-semibold text-green-700">
                          Previously submitted attachment
                        </p>

                        <AttachmentButton
                          attachment={selectedTask.workAttachment}
                          label={selectedTask.workAttachment.originalName}
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={
                        actionLoading ||
                        (!workDescription.trim() && !attachment)
                      }
                      className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <LoaderCircle size={17} className="animate-spin" />
                      ) : (
                        <Upload size={17} />
                      )}
                      Submit Work
                    </button>
                  </form>
                </section>
              )}

              {/* Complete Task */}
              {selectedTask.status !== "Completed" && (
                <section className="rounded-2xl border border-green-200 bg-green-50 p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={23}
                      className="shrink-0 text-green-600"
                    />

                    <div className="flex-1">
                      <h3 className="text-sm font-bold text-slate-800">
                        Mark Task as Completed
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        Submit your work description or attachment before
                        marking this task as completed.
                      </p>

                      <button
                        type="button"
                        onClick={handleCompleteTask}
                        disabled={
                          actionLoading ||
                          (!selectedTask.workDescription?.trim() &&
                            !selectedTask.workAttachment?.url)
                        }
                        className="mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionLoading ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : (
                          <CheckCheck size={17} />
                        )}
                        Complete Task
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {selectedTask.status === "Completed" && (
                <div className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4">
                  <CheckCircle2
                    size={22}
                    className="shrink-0 text-green-600"
                  />

                  <div>
                    <p className="text-sm font-bold text-green-800">
                      Task Completed
                    </p>

                    <p className="mt-1 text-xs text-green-700">
                      Completed on {formatDateTime(selectedTask.completedAt)}.
                    </p>
                  </div>
                </div>
              )}

              {/* Submitted Work */}
              {selectedTask.workAttachment?.url && (
                <section className="rounded-xl border border-slate-200 p-4">
                  <h3 className="mb-3 text-sm font-bold text-slate-800">
                    Submitted Attachment
                  </h3>

                  <AttachmentButton
                    attachment={selectedTask.workAttachment}
                    label={selectedTask.workAttachment.originalName}
                  />

                  {selectedTask.workAttachment.submittedAt && (
                    <p className="mt-2 text-[11px] text-slate-400">
                      Submitted on{" "}
                      {formatDateTime(
                        selectedTask.workAttachment.submittedAt
                      )}
                    </p>
                  )}
                </section>
              )}

              {/* Comments */}
              <section className="rounded-2xl border border-slate-200 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageCircle
                      size={19}
                      className="text-blue-600"
                    />

                    <h3 className="text-sm font-bold text-slate-800">
                      Task Comments
                    </h3>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                    {selectedTask.comments?.length || 0}
                  </span>
                </div>

                <div className="max-h-64 space-y-3 overflow-y-auto">
                  {selectedTask.comments?.length > 0 ? (
                    selectedTask.comments.map((item) => (
                      <div
                        key={item._id}
                        className="rounded-xl bg-slate-50 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="rounded-full bg-blue-100 p-2 text-blue-700">
                              <UserRound size={14} />
                            </div>

                            <span className="text-xs font-bold capitalize text-slate-700">
                              {item.role || "User"}
                            </span>
                          </div>

                          <span className="text-[10px] text-slate-400">
                            {formatDateTime(item.createdAt)}
                          </span>
                        </div>

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-5 text-slate-600">
                          {item.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="py-6 text-center">
                      <MessageCircle
                        size={25}
                        className="mx-auto text-slate-300"
                      />

                      <p className="mt-2 text-xs text-slate-400">
                        No comments yet.
                      </p>
                    </div>
                  )}
                </div>

                <form
                  onSubmit={handleAddComment}
                  className="mt-4 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    type="text"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    maxLength={500}
                    placeholder="Write a comment..."
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="submit"
                    disabled={actionLoading || !comment.trim()}
                    className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={16} />
                    Send
                  </button>
                </form>
              </section>

            </div>

            {/* Modal Footer */}
            <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-4 sm:px-7">
              <button
                type="button"
                disabled={actionLoading}
                onClick={closeDetails}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
