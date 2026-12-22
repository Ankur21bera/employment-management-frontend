
import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  BriefcaseBusiness,
  Building2,
  Wallet,
  BadgeCheck,
  Clock,
  Hash,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  VenusAndMars,
  Pencil,
} from "lucide-react";

const Profile = () => {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const baseURL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";

      const token = sessionStorage.getItem("employeeToken");

      const { data } = await axios.get(
        `${baseURL}/employee/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEmployee(data.employee);
    } catch (err) {
      console.error("Profile Fetch Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load employee profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatSalary = (salary) => {
    if (salary === undefined || salary === null) {
      return "Not available";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(salary);
  };

  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  const DetailItem = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-3 rounded-xl border border-slate-100 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={19} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "Not available"}
        </p>
      </div>
    </div>
  );

  const Section = ({ title, subtitle, children, icon: Icon }) => (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Icon size={20} />
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-800">
            {title}
          </h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <LoaderCircle className="animate-spin text-blue-600" size={38} />
        <p className="text-sm font-medium text-slate-500">
          Loading your profile...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 rounded-full bg-red-50 p-4 text-red-500">
          <AlertCircle size={30} />
        </div>

        <h2 className="text-lg font-bold text-slate-800">
          Profile Not Available
        </h2>

        <p className="mt-2 max-w-sm text-sm text-slate-500">
          {error}
        </p>

        <button
          onClick={fetchProfile}
          className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!employee) return null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View your personal and employment information.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <ShieldCheck size={17} className="text-emerald-600" />
          Your profile information
        </div>
      </div>

      {/* Profile Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 p-6 text-white shadow-lg sm:p-8">
        <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-white/5" />

        <div className="relative flex flex-col items-center gap-5 sm:flex-row">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white/30 bg-white/20 text-3xl font-bold shadow-lg">
            {employee.profilePicture?.url ? (
              <img
                src={employee.profilePicture.url}
                alt={employee.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              getInitials(employee.fullName)
            )}
          </div>

          <div className="flex-1 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="text-2xl font-bold">
                {employee.fullName}
              </h2>

              <BadgeCheck size={21} className="text-blue-200" />
            </div>

            <p className="mt-1 text-sm text-blue-100">
              {employee.designation}
            </p>

            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium">
                {employee.employeeId}
              </span>

              <span className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium">
                {employee.department}
              </span>

              <span className="rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium">
                {employee.employmentType}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                employee.accountStatus === "Active"
                  ? "bg-green-300"
                  : "bg-red-300"
              }`}
            />

            <span className="text-sm font-semibold">
              {employee.accountStatus}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Information */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Building2 size={23} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Department</p>
            <h3 className="mt-1 font-bold text-slate-800">
              {employee.department}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
            <BriefcaseBusiness size={23} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Employment Type</p>
            <h3 className="mt-1 font-bold text-slate-800">
              {employee.employmentType}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Wallet size={23} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Basic Salary</p>
            <h3 className="mt-1 font-bold text-slate-800">
              {formatSalary(employee.basicSalary)}
            </h3>
          </div>
        </div>
      </div>

      {/* Personal Information */}
      <Section
        title="Personal Information"
        subtitle="Your basic personal details"
        icon={UserRound}
      >
        <DetailItem
          icon={UserRound}
          label="Full Name"
          value={employee.fullName}
        />

        <DetailItem
          icon={VenusAndMars}
          label="Gender"
          value={employee.gender}
        />

        <DetailItem
          icon={CalendarDays}
          label="Date of Birth"
          value={formatDate(employee.dateOfBirth)}
        />

        <DetailItem
          icon={MapPin}
          label="Address"
          value={employee.address}
        />
      </Section>

      {/* Contact Information */}
      <Section
        title="Contact Information"
        subtitle="Your registered contact details"
        icon={Phone}
      >
        <DetailItem
          icon={Mail}
          label="Email Address"
          value={employee.email}
        />

        <DetailItem
          icon={Phone}
          label="Phone Number"
          value={employee.phoneNumber}
        />
      </Section>

      {/* Employment Information */}
      <Section
        title="Employment Information"
        subtitle="Your company and job details"
        icon={BriefcaseBusiness}
      >
        <DetailItem
          icon={Hash}
          label="Employee ID"
          value={employee.employeeId}
        />

        <DetailItem
          icon={Building2}
          label="Department"
          value={employee.department}
        />

        <DetailItem
          icon={BriefcaseBusiness}
          label="Designation"
          value={employee.designation}
        />

        <DetailItem
          icon={Clock}
          label="Employment Type"
          value={employee.employmentType}
        />

        <DetailItem
          icon={CalendarDays}
          label="Joining Date"
          value={formatDate(employee.joiningDate)}
        />

        <DetailItem
          icon={BadgeCheck}
          label="Account Status"
          value={employee.accountStatus}
        />
      </Section>

      {/* Salary Information */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Wallet size={21} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Salary Information
            </h2>
            <p className="text-xs text-slate-500">
              Your registered basic salary details
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 p-6">
            <p className="text-sm font-medium text-slate-600">
              Monthly Basic Salary
            </p>

            <h3 className="mt-2 text-3xl font-bold text-emerald-700">
              {formatSalary(employee.basicSalary)}
            </h3>

            <p className="mt-2 text-xs text-slate-500">
              This is your basic salary, not necessarily your final
              take-home salary.
            </p>
          </div>
        </div>
      </section>

      <p className="text-center text-xs text-slate-400">
        WorkSphere Employee Portal
      </p>
    </div>
  );
};

export default Profile;
