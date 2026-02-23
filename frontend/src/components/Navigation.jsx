import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navigation() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated) {
    return null;
  }

  const isDeveloper = user?.role === 'DEVELOPER';
  const isClient = user?.role === 'CLIENT';

  const isActive = (path) => {
    return location.pathname.startsWith(path) 
      ? 'bg-blue-700 text-white' 
      : 'text-gray-300 hover:bg-blue-700 hover:text-white';
  };

  return (
    <nav className="bg-gray-900 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-2xl font-bold text-white">
                Freelance<span className="text-blue-500">Hub</span>
              </h1>
            </div>

            <div className="hidden md:ml-6 md:flex md:space-x-4">
              {/* Developer Navigation */}
              {isDeveloper && (
                <>
                  <Link
                    to="/developer/find-jobs"
                    className={`${isActive('/developer/find-jobs')} px-3 py-2 rounded-md text-sm font-medium transition`}
                  >
                    Find Jobs
                  </Link>
                  <Link
                    to="/developer/profile"
                    className={`${isActive('/developer/profile')} px-3 py-2 rounded-md text-sm font-medium transition`}
                  >
                    My Profile
                  </Link>
                  <Link
                    to="/developer/post-project"
                    className={`${isActive('/developer/post-project')} px-3 py-2 rounded-md text-sm font-medium transition`}
                  >
                    Post Project
                  </Link>
                </>
              )}

              {/* Client Navigation */}
              {isClient && (
                <>
                  <Link
                    to="/client/my-jobs"
                    className={`${isActive('/client/my-jobs')} px-3 py-2 rounded-md text-sm font-medium transition`}
                  >
                    My Jobs
                  </Link>
                  <Link
                    to="/client/post-job"
                    className={`${isActive('/client/post-job')} px-3 py-2 rounded-md text-sm font-medium transition`}
                  >
                    Post Job
                  </Link>
                  <Link
                    to="/client/profile"
                    className={`${isActive('/client/profile')} px-3 py-2 rounded-md text-sm font-medium transition`}
                  >
                    My Profile
                  </Link>
                </>
              )}

              {/* Common Navigation */}
              <Link
                to="/marketplace/projects"
                className={`${isActive('/marketplace')} px-3 py-2 rounded-md text-sm font-medium transition`}
              >
                Marketplace
              </Link>
              <Link
                to="/wallet"
                className={`${isActive('/wallet')} px-3 py-2 rounded-md text-sm font-medium transition`}
              >
                Wallet
              </Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-300">
              <span className="font-semibold text-white">{user?.name}</span>
              <span className="ml-2 px-2 py-1 bg-blue-600 text-xs rounded-full">
                {user?.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-sm font-medium transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden px-2 pt-2 pb-3 space-y-1">
        {isDeveloper && (
          <>
            <Link
              to="/developer/find-jobs"
              className={`${isActive('/developer/find-jobs')} block px-3 py-2 rounded-md text-base font-medium`}
            >
              Find Jobs
            </Link>
            <Link
              to="/developer/profile"
              className={`${isActive('/developer/profile')} block px-3 py-2 rounded-md text-base font-medium`}
            >
              My Profile
            </Link>
            <Link
              to="/developer/post-project"
              className={`${isActive('/developer/post-project')} block px-3 py-2 rounded-md text-base font-medium`}
            >
              Post Project
            </Link>
          </>
        )}

        {isClient && (
          <>
            <Link
              to="/client/my-jobs"
              className={`${isActive('/client/my-jobs')} block px-3 py-2 rounded-md text-base font-medium`}
            >
              My Jobs
            </Link>
            <Link
              to="/client/post-job"
              className={`${isActive('/client/post-job')} block px-3 py-2 rounded-md text-base font-medium`}
            >
              Post Job
            </Link>
            <Link
              to="/client/profile"
              className={`${isActive('/client/profile')} block px-3 py-2 rounded-md text-base font-medium`}
            >
              My Profile
            </Link>
          </>
        )}

        <Link
          to="/marketplace/projects"
          className={`${isActive('/marketplace')} block px-3 py-2 rounded-md text-base font-medium`}
        >
          Marketplace
        </Link>
        <Link
          to="/wallet"
          className={`${isActive('/wallet')} block px-3 py-2 rounded-md text-base font-medium`}
        >
          Wallet
        </Link>
      </div>
    </nav>
  );
}
