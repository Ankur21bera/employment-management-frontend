import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  CheckSquare,
  Wallet,
  Megaphone,
  UserRound,
  LogOut,
  Building2,
  X,
} from "lucide-react";

import { employeeLogout } from "../redux/employeeSlice";

const EmployeeSidebar = ({ mobileOpen, setMobileOpen }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { employee } = useSelector((state) => state.employee);

  const links = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Attendance",
      path: "/attendance",
      icon: CalendarDays,
    },
    {
      name: "Leaves",
      path: "/leaves",
      icon: ClipboardList,
    },
    {
      name: "My Tasks",
      path: "/tasks",
      icon: CheckSquare,
    },
    {
      name: "Salary",
      path: "/salary",
      icon: Wallet,
    },
    {
      name: "Announcements",
      path: "/announcements",
      icon: Megaphone,
    },
    {
      name: "My Profile",
      path: "/profile",
      icon: UserRound,
    },
  ];

  const handleLogout = () => {
    dispatch(employeeLogout());

    sessionStorage.removeItem("employeeToken");
    sessionStorage.removeItem("employeeData");

    toast.success("Logged out successfully.");

    navigate("/login", { replace: true });
  };

  const closeMobile = () => {
    setMobileOpen(false);
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
              <Building2 size={23} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                WorkSphere
              </h1>
              <p className="text-xs text-slate-400">
                Employee Workspace
              </p>
            </div>
          </div>

          <button
            onClick={closeMobile}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Employee Info */}
        <div className="mx-4 mt-5 rounded-2xl bg-slate-50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-100 font-bold text-blue-700">
              {employee?.profilePicture?.url ? (
                <img
                  src={employee.profilePicture.url}
                  alt={employee.fullName || "Employee"}
                  className="h-full w-full object-cover"
                />
              ) : (
                employee?.fullName?.charAt(0)?.toUpperCase() || "E"
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {employee?.fullName || "Employee"}
              </p>

              <p className="truncate text-xs text-slate-500">
                {employee?.designation || "Team Member"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Main Menu
          </p>

          <nav className="space-y-1.5">
            {links.map((link) => {
              const Icon = link.icon;

              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={closeMobile}
                  className={({ isActive }) =>
                    `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        size={19}
                        className={
                          isActive
                            ? "text-white"
                            : "text-slate-400 group-hover:text-slate-700"
                        }
                      />

                      <span>{link.name}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Logout */}
        <div className="border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 cursor-pointer rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>

          <p className="mt-4 text-center text-[11px] text-slate-400">
            WorkSphere Employee Portal
          </p>
        </div>
      </aside>
    </>
  );
};

export default EmployeeSidebar;