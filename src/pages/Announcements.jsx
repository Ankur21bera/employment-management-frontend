
import { useCallback, useEffect, useMemo, useState } from "react";
import employeeApi from "../services/employeeApi";

import {
  Megaphone,
  Search,
  RefreshCw,
  Bell,
  BellRing,
  Check,
  CheckCheck,
  CalendarDays,
  Clock,
  ChevronRight,
  X,
  FileText,
  Inbox,
  Eye,
  EyeOff,
  LoaderCircle,
  Building2,
  Sparkles,
} from "lucide-react";

const formatDate = (date) => {
  if (!date) return "Date not available";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const categoryColors = {
  HR: "bg-purple-50 text-purple-700 border-purple-100",
  General: "bg-blue-50 text-blue-700 border-blue-100",
  IT: "bg-indigo-50 text-indigo-700 border-indigo-100",
  Finance: "bg-emerald-50 text-emerald-700 border-emerald-100",
  Events: "bg-orange-50 text-orange-700 border-orange-100",
  Policy: "bg-rose-50 text-rose-700 border-rose-100",
};

const Announcements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    read: 0,
    unread: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [readFilter, setReadFilter] = useState("All");

  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updatingRead, setUpdatingRead] = useState(false);

  // Fetch announcements and summary
  const fetchAnnouncements = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [announcementResponse, summaryResponse] =
        await Promise.all([
          employeeApi.get("/all"),
          employeeApi.get("/summary"),
        ]);

      if (announcementResponse.data.success) {
        setAnnouncements(
          announcementResponse.data.announcements || []
        );
      }

      if (summaryResponse.data.success) {
        setSummary({
          total: summaryResponse.data.total || 0,
          read: summaryResponse.data.read || 0,
          unread: summaryResponse.data.unread || 0,
        });
      }
    } catch (error) {
      console.error("Announcements Error:", error);
       console.log("API ERROR:", error);
    console.log("ERROR RESPONSE:", error.response?.data);

    setError(
      error.response?.data?.message ||
      "Unable to load announcements."
    );

      setError(
        error.response?.data?.message ||
          "Unable to load announcements. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  // Available categories
  const categories = useMemo(() => {
    const uniqueCategories = [
      ...new Set(
        announcements
          .map((item) => item.category)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueCategories];
  }, [announcements]);

  // Search and filters
  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((item) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        item.title?.toLowerCase().includes(searchText) ||
        item.description?.toLowerCase().includes(searchText);

      const matchesCategory =
        category === "All" || item.category === category;

      const matchesReadStatus =
        readFilter === "All" ||
        (readFilter === "Read" && item.isRead) ||
        (readFilter === "Unread" && !item.isRead);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesReadStatus
      );
    });
  }, [announcements, search, category, readFilter]);

  // Open announcement details
  const handleOpenAnnouncement = async (announcement) => {
    try {
      setDetailLoading(true);
      setSelectedAnnouncement(announcement);

      const response = await employeeApi.get(
        `/announcement/${announcement._id}`
      );

      if (response.data.success) {
        let updatedAnnouncement = response.data.announcement;

        setSelectedAnnouncement(updatedAnnouncement);

        // Automatically mark as read when opened
        if (!updatedAnnouncement.isRead) {
          const readResponse = await employeeApi.patch(
            `/announcement/${announcement._id}/read`
          );

          if (readResponse.data.success) {
            updatedAnnouncement = {
              ...updatedAnnouncement,
              isRead: true,
              readAt: readResponse.data.readRecord?.readAt ||
                new Date(),
            };

            setSelectedAnnouncement(updatedAnnouncement);

            setAnnouncements((previous) =>
              previous.map((item) =>
                item._id === announcement._id
                  ? updatedAnnouncement
                  : item
              )
            );

            setSummary((previous) => ({
              ...previous,
              read: previous.read + 1,
              unread: Math.max(0, previous.unread - 1),
            }));
          }
        }
      }
    } catch (error) {
      console.error("Announcement Details Error:", error);

      setSelectedAnnouncement(null);

      window.alert(
        error.response?.data?.message ||
          "Unable to open announcement."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // Mark read / unread
  const handleToggleRead = async () => {
    if (!selectedAnnouncement || updatingRead) return;

    try {
      setUpdatingRead(true);

      const id = selectedAnnouncement._id;
      const wasRead = selectedAnnouncement.isRead;

      const endpoint = wasRead
        ? `/announcement/${id}/unread`
        : `/announcement/${id}/read`;

      const response = await employeeApi.patch(endpoint);

      if (response.data.success) {
        const updatedAnnouncement = {
          ...selectedAnnouncement,
          isRead: !wasRead,
          readAt: wasRead
            ? null
            : response.data.readRecord?.readAt || new Date(),
        };

        setSelectedAnnouncement(updatedAnnouncement);

        setAnnouncements((previous) =>
          previous.map((item) =>
            item._id === id ? updatedAnnouncement : item
          )
        );

        setSummary((previous) => ({
          ...previous,
          read: Math.max(0, previous.read + (wasRead ? -1 : 1)),
          unread: Math.max(0, previous.unread + (wasRead ? 1 : -1)),
        }));
      }
    } catch (error) {
      console.error("Read Status Error:", error);

      window.alert(
        error.response?.data?.message ||
          "Unable to update announcement status."
      );
    } finally {
      setUpdatingRead(false);
    }
  };

  const closeDetails = () => {
    setSelectedAnnouncement(null);
  };

  const getCategoryColor = (value) => {
    return (
      categoryColors[value] ||
      "bg-gray-100 text-gray-700 border-gray-200"
    );
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50/50 pb-8">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <Megaphone size={21} />
            </div>

            <span className="text-sm font-semibold text-indigo-600">
              Employee Communication
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Announcements
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Stay updated with the latest company news and updates.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchAnnouncements(true)}
          disabled={refreshing}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg shadow-indigo-100 sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-indigo-50">
            <Sparkles size={13} />
            WorkSphere Updates
          </div>

          <h2 className="text-xl font-bold sm:text-2xl">
            What's happening at your workplace?
          </h2>

          <p className="mt-2 max-w-lg text-sm leading-6 text-indigo-100">
            Read important updates, company announcements,
            policy changes and messages from your organization.
          </p>
        </div>

        <div className="absolute -right-8 -top-12 h-56 w-56 rounded-full border-[28px] border-white/10" />
        <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

        <Megaphone
          size={110}
          className="absolute bottom-5 right-8 hidden rotate-[-12deg] text-white/15 sm:block"
        />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Announcements
              </p>
              <h3 className="mt-2 text-3xl font-bold text-gray-900">
                {summary.total}
              </h3>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Megaphone size={23} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            All published updates
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Read Announcements
              </p>
              <h3 className="mt-2 text-3xl font-bold text-emerald-600">
                {summary.read}
              </h3>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCheck size={23} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Updates you have read
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Unread Announcements
              </p>
              <h3 className="mt-2 text-3xl font-bold text-orange-500">
                {summary.unread}
              </h3>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
              <BellRing size={23} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Updates waiting for you
          </p>
        </div>

      </div>

      {/* Announcements Section */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Latest Updates
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Browse all company announcements.
            </p>
          </div>

          <span className="w-fit rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            {filteredAnnouncements.length} Results
          </span>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">

          <div className="relative md:col-span-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search announcements..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="cursor-pointer rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Categories" : item}
              </option>
            ))}
          </select>

          <select
            value={readFilter}
            onChange={(e) => setReadFilter(e.target.value)}
            className="cursor-pointer rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50"
          >
            <option value="All">All Announcements</option>
            <option value="Unread">Unread Only</option>
            <option value="Read">Read Only</option>
          </select>

        </div>

        {/* Loading */}
        {loading && (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <LoaderCircle
              size={34}
              className="animate-spin text-indigo-600"
            />
            <p className="text-sm text-gray-500">
              Loading announcements...
            </p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-6 text-center">
            <p className="font-semibold text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => fetchAnnouncements()}
              className="mt-3 cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!loading &&
          !error &&
          filteredAnnouncements.length === 0 && (
            <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-gray-50/70 px-4 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500">
                <Inbox size={30} />
              </div>

              <h3 className="text-lg font-bold text-gray-800">
                No announcements found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-gray-500">
                There are no announcements matching your
                current search or filters.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                  setReadFilter("All");
                }}
                className="mt-4 cursor-pointer text-sm font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Clear Filters
              </button>
            </div>
          )}

        {/* Announcement Cards */}
        {!loading && !error && filteredAnnouncements.length > 0 && (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {filteredAnnouncements.map((item) => (
              <div
                key={item._id}
                onClick={() => handleOpenAnnouncement(item)}
                className={`group relative cursor-pointer rounded-2xl border p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50 ${
                  item.isRead
                    ? "border-gray-100 bg-white"
                    : "border-indigo-100 bg-indigo-50/30"
                }`}
              >
                {!item.isRead && (
                  <span className="absolute right-5 top-5 h-2.5 w-2.5 rounded-full bg-indigo-600 ring-4 ring-indigo-100" />
                )}

                <div className="mb-4 flex items-center justify-between gap-3 pr-5">
                  <span
                    className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                      getCategoryColor(item.category)
                    }`}
                  >
                    {item.category || "General"}
                  </span>

                  <span
                    className={`flex items-center gap-1.5 text-xs font-semibold ${
                      item.isRead
                        ? "text-gray-400"
                        : "text-indigo-600"
                    }`}
                  >
                    {item.isRead ? (
                      <>
                        <Check size={14} />
                        Read
                      </>
                    ) : (
                      <>
                        <Bell size={14} />
                        New
                      </>
                    )}
                  </span>
                </div>

                <h3 className="line-clamp-2 pr-3 text-base font-bold text-gray-900 transition group-hover:text-indigo-700">
                  {item.title || "Untitled Announcement"}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                  {item.description || "No description available."}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {formatDate(item.publishedAt || item.createdAt)}
                    </span>

                    {item.expiresAt && (
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} />
                        Expires {formatDate(item.expiresAt)}
                      </span>
                    )}
                  </div>

                  <span className="flex items-center gap-1 text-xs font-semibold text-indigo-600 transition group-hover:gap-2">
                    View Details
                    <ChevronRight size={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Announcement Details Modal */}
      {selectedAnnouncement && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/50 p-3 backdrop-blur-sm sm:p-5"
          onClick={closeDetails}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Megaphone size={20} />
                </div>

                <div>
                  <h2 className="font-bold text-gray-900">
                    Announcement Details
                  </h2>
                  <p className="text-xs text-gray-400">
                    WorkSphere Communication
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="cursor-pointer rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-5 sm:p-6">

              {detailLoading ? (
                <div className="flex min-h-64 items-center justify-center">
                  <LoaderCircle
                    size={32}
                    className="animate-spin text-indigo-600"
                  />
                </div>
              ) : (
                <>
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
                        getCategoryColor(
                          selectedAnnouncement.category
                        )
                      }`}
                    >
                      {selectedAnnouncement.category || "General"}
                    </span>

                    <span
                      className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                        selectedAnnouncement.isRead
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-orange-50 text-orange-700"
                      }`}
                    >
                      {selectedAnnouncement.isRead
                        ? "Read"
                        : "Unread"}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold leading-snug text-gray-900 sm:text-2xl">
                    {selectedAnnouncement.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      Published:{" "}
                      {formatDate(
                        selectedAnnouncement.publishedAt ||
                          selectedAnnouncement.createdAt
                      )}
                    </span>

                    {selectedAnnouncement.expiresAt && (
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} />
                        Expires:{" "}
                        {formatDate(selectedAnnouncement.expiresAt)}
                      </span>
                    )}
                  </div>

                  <div className="my-6 h-px bg-gray-100" />

                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                      <FileText size={17} className="text-indigo-600" />
                      Announcement Message
                    </h3>

                    <div className="whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-7 text-gray-600">
                      {selectedAnnouncement.description ||
                        "No description available."}
                    </div>
                  </div>

                  {selectedAnnouncement.readAt && (
                    <div className="mt-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
                      <p className="flex items-center gap-2 text-xs font-medium text-emerald-700">
                        <CheckCheck size={15} />
                        You read this announcement on{" "}
                        {formatDateTime(selectedAnnouncement.readAt)}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Modal Footer */}
            {!detailLoading && (
              <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-100 bg-gray-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <button
                  type="button"
                  onClick={handleToggleRead}
                  disabled={updatingRead}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updatingRead ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : selectedAnnouncement.isRead ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}

                  {selectedAnnouncement.isRead
                    ? "Mark as Unread"
                    : "Mark as Read"}
                </button>

                <button
                  type="button"
                  onClick={closeDetails}
                  className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-100 transition hover:bg-indigo-700"
                >
                  Close
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};

export default Announcements;
