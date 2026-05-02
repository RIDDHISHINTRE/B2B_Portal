import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function UserAnalytics() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="bg-surface text-on-background font-body selection:bg-secondary-container selection:text-on-secondary-container">

      {/* SIDEBAR */}
      <aside className="h-screen w-64 fixed left-0 top-0 bg-slate-50 border-r border-[#1B2A5E]/10 flex flex-col p-6 space-y-4 z-40">

        <div className="mb-8 px-2">
          <h1 className="font-['Syne'] font-bold text-[#1B2A5E] text-2xl tracking-tighter">
            LocalBoost
          </h1>
          <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
            Business Portal
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          <div
            className="flex items-center gap-3 text-slate-600 hover:bg-slate-100 px-4 py-3 rounded-lg cursor-pointer"
            onClick={() => navigate('/user-dashboard')}
          >
            <span className="material-symbols-outlined">storefront</span>
            Services
          </div>

          <div
            className="flex items-center gap-3 text-slate-600 hover:bg-slate-100 px-4 py-3 rounded-lg cursor-pointer"
            onClick={() => navigate('/business-status')}
          >
            <span className="material-symbols-outlined">business_center</span>
            My Business
          </div>

          <div className="flex items-center gap-3 bg-white text-[#1DB887] font-bold rounded-lg shadow-sm px-4 py-3">
            <span className="material-symbols-outlined">analytics</span>
            Analytics
          </div>

          <div
            className="flex items-center gap-3 text-slate-600 hover:bg-slate-100 px-4 py-3 rounded-lg cursor-pointer"
            onClick={() => navigate('/user-settings')}
          >
            <span className="material-symbols-outlined">settings</span>
            Settings
          </div>
        </nav>

        {/* LOGOUT */}
        <div className="pt-6 border-t border-[#1B2A5E]/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-slate-600 hover:text-red-500 px-4 py-3 rounded-lg w-full"
          >
            <span className="material-symbols-outlined">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="ml-64 min-h-screen">

        {/* HEADER */}
        <header className="sticky top-0 w-full z-30 bg-white/80 backdrop-blur-md px-10 py-6 flex justify-between items-center">

          <h2 className="font-['Syne'] text-2xl font-extrabold text-[#1B2A5E]">
            Business Analytics
          </h2>

          <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <span className="font-medium text-[#1B2A5E]">
              {user?.name || "User"}
            </span>
          </div>
        </header>

        <div className="px-10 py-8 max-w-7xl mx-auto">

          {/* ANALYTICS CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

            {/* Views Card */}
            <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-500 text-sm font-medium">Profile Views</span>
                <span className="material-symbols-outlined text-[#1DB887]">visibility</span>
              </div>
              <div className="text-3xl font-bold text-[#1B2A5E] mb-2">1,247</div>
              <div className="text-sm text-green-600 font-medium">+12% from last month</div>
            </div>

            {/* Inquiries Card */}
            <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-500 text-sm font-medium">Inquiries</span>
                <span className="material-symbols-outlined text-[#1DB887]">chat</span>
              </div>
              <div className="text-3xl font-bold text-[#1B2A5E] mb-2">89</div>
              <div className="text-sm text-green-600 font-medium">+8% from last month</div>
            </div>

            {/* Conversions Card */}
            <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-500 text-sm font-medium">Conversions</span>
                <span className="material-symbols-outlined text-[#1DB887]">trending_up</span>
              </div>
              <div className="text-3xl font-bold text-[#1B2A5E] mb-2">23</div>
              <div className="text-sm text-green-600 font-medium">+15% from last month</div>
            </div>

            {/* Revenue Card */}
            <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-4">
                <span className="text-slate-500 text-sm font-medium">Revenue</span>
                <span className="material-symbols-outlined text-[#1DB887]">payments</span>
              </div>
              <div className="text-3xl font-bold text-[#1B2A5E] mb-2">₹12,450</div>
              <div className="text-sm text-green-600 font-medium">+22% from last month</div>
            </div>
          </div>

          {/* CHARTS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">

            {/* Traffic Chart */}
            <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-[#1B2A5E] mb-6">Traffic Overview</h3>
              <div className="h-64 flex items-center justify-center bg-slate-50 rounded-lg">
                <div className="text-center">
                  <span className="material-symbols-outlined text-4xl text-slate-400 mb-2">bar_chart</span>
                  <p className="text-slate-500">Traffic chart will be displayed here</p>
                  <p className="text-xs text-slate-400 mt-1">Integration with analytics service pending</p>
                </div>
              </div>
            </div>

            {/* Top Services Chart */}
            <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-[#1B2A5E] mb-6">Top Performing Services</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-[#1DB887] rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">1</span>
                    </div>
                    <span className="text-sm font-medium">Website Builder</span>
                  </div>
                  <span className="text-sm text-slate-500">45%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                      <span className="text-slate-600 text-xs font-bold">2</span>
                    </div>
                    <span className="text-sm font-medium">Social Media Setup</span>
                  </div>
                  <span className="text-sm text-slate-500">32%</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                      <span className="text-slate-600 text-xs font-bold">3</span>
                    </div>
                    <span className="text-sm font-medium">GST Registration</span>
                  </div>
                  <span className="text-sm text-slate-500">23%</span>
                </div>
              </div>
            </div>
          </div>

          {/* RECENT ACTIVITY */}
          <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-[#1B2A5E] mb-6">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-green-600 text-sm">check_circle</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#1B2A5E]">New inquiry received</p>
                  <p className="text-xs text-slate-500">Customer interested in Website Builder - 2 hours ago</p>
                </div>
              </div>

              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-blue-600 text-sm">visibility</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#1B2A5E]">Profile viewed</p>
                  <p className="text-xs text-slate-500">Your business profile was viewed 5 times - 4 hours ago</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                  <span className="material-symbols-outlined text-orange-600 text-sm">star</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#1B2A5E]">New review</p>
                  <p className="text-xs text-slate-500">Received 5-star review for GST Registration service - 1 day ago</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* FOOTER */}
        <footer className="bg-slate-50 border-t py-8 text-center text-sm text-slate-500">
          © 2024 LocalBoost. All rights reserved.
        </footer>

      </main>
    </div>
  );
}