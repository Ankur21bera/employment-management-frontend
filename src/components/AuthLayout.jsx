import { Link } from "react-router-dom";
import { Building2, ShieldCheck } from "lucide-react";

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-slate-950 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />

        <Link to="/login" className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
            <Building2 size={26} />
          </div>

          <div>
            <h1 className="text-2xl font-bold">WorkSphere</h1>
            <p className="text-xs text-slate-400">Employee Portal</p>
          </div>
        </Link>

        <div className="relative max-w-lg">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-blue-200">
            <ShieldCheck size={17} />
            Secure Employee Workspace
          </div>

          <h2 className="text-5xl font-bold leading-tight">
            Work smarter.
            <br />
            Grow together.
          </h2>

          <p className="mt-6 max-w-md text-lg leading-8 text-slate-400">
            Your work, attendance, tasks and employee information — all in one place.
          </p>
        </div>

        <p className="relative text-sm text-slate-500">
          © 2026 WorkSphere. All rights reserved.
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link to="/login" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Building2 size={24} />
              </div>
              <span className="text-2xl font-bold text-slate-900">
                WorkSphere
              </span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {subtitle}
            </p>
          </div>

          {children}

          <p className="mt-10 text-center text-xs text-slate-400">
            Protected employee access · WorkSphere
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;