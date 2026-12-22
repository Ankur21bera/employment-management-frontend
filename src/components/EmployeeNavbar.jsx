
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/attendance": "Attendance",
  "/leaves": "Leave Management",
  "/tasks": "My Tasks",
  "/salary": "Salary & Payroll",
  "/announcements": "Announcements",
  "/profile": "My Profile",
};

const EmployeeNavbar = ({ setMobileOpen }) => {
  const location = useLocation();

  const { employee } = useSelector(
    (state) => state.employee
  );

  const pageTitle =
    pageTitles[location.pathname] || "Employee Portal";

  const employeeName = employee?.fullName || "Employee";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">

      {/* Left Section */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {pageTitle}
          </h2>

          <p className="hidden text-xs text-slate-400 sm:block">
            Welcome back, {employeeName}
          </p>
        </div>
      </div>

      {/* Right Section - Employee Profile */}
      <div className="flex items-center gap-3 border-l border-slate-200 pl-3 sm:pl-5">

        {/* Employee Avatar */}
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-sm font-bold text-blue-700">
          {employee?.profilePicture?.url ? (
            <img
              src={employee.profilePicture.url}
              alt={employeeName}
              className="h-full w-full object-cover"
            />
          ) : (
            employeeName.charAt(0).toUpperCase()
          )}
        </div>

        {/* Employee Details */}
        <div className="hidden sm:block">
          <p className="max-w-36 truncate text-sm font-semibold text-slate-800">
            {employeeName}
          </p>

          <p className="text-xs text-slate-400">
            {employee?.employeeId || "Employee"}
          </p>
        </div>
      </div>
    </header>
  );
};

export default EmployeeNavbar;
