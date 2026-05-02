import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function UserSettings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser(storedUser);
      setFormData(prev => ({
        ...prev,
        name: storedUser.name || "",
        email: storedUser.email || "",
        phone: storedUser.phone || "",
      }));
    }
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    try {
      // TODO: Implement API call to update profile
      // For now, just update local storage
      const updatedUser = { ...user, ...formData };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (error) {
      setMessage({ type: "error", text: "Failed to update profile. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: "error", text: "New passwords do not match." });
      setIsLoading(false);
      return;
    }

    if (formData.newPassword.length < 6) {
      setMessage({ type: "error", text: "Password must be at least 6 characters long." });
      setIsLoading(false);
      return;
    }

    try {
      // TODO: Implement API call to change password
      setMessage({ type: "success", text: "Password changed successfully!" });
      setFormData(prev => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    } catch (error) {
      setMessage({ type: "error", text: "Failed to change password. Please try again." });
    } finally {
      setIsLoading(false);
    }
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

          <div
            className="flex items-center gap-3 text-slate-600 hover:bg-slate-100 px-4 py-3 rounded-lg cursor-pointer"
            onClick={() => navigate('/user-analytics')}
          >
            <span className="material-symbols-outlined">analytics</span>
            Analytics
          </div>

          <div className="flex items-center gap-3 bg-white text-[#1DB887] font-bold rounded-lg shadow-sm px-4 py-3">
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
            Account Settings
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

        <div className="px-10 py-8 max-w-4xl mx-auto">

          {/* SETTINGS TABS */}
          <div className="bg-white rounded-[16px] shadow-sm border border-slate-100 overflow-hidden mb-8">
            <div className="flex border-b border-slate-100">
              <button
                onClick={() => setActiveTab("profile")}
                className={`px-6 py-4 font-medium text-sm ${
                  activeTab === "profile"
                    ? "text-[#1DB887] border-b-2 border-[#1DB887] bg-slate-50"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                Profile Settings
              </button>
              <button
                onClick={() => setActiveTab("security")}
                className={`px-6 py-4 font-medium text-sm ${
                  activeTab === "security"
                    ? "text-[#1DB887] border-b-2 border-[#1DB887] bg-slate-50"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                Security
              </button>
              <button
                onClick={() => setActiveTab("notifications")}
                className={`px-6 py-4 font-medium text-sm ${
                  activeTab === "notifications"
                    ? "text-[#1DB887] border-b-2 border-[#1DB887] bg-slate-50"
                    : "text-slate-600 hover:text-slate-800"
                }`}
              >
                Notifications
              </button>
            </div>

            <div className="p-8">
              {message && (
                <div className={`mb-6 p-4 rounded-lg text-sm ${
                  message.type === "success"
                    ? "bg-green-50 text-green-700 border border-green-200"
                    : "bg-red-50 text-red-700 border border-red-200"
                }`}>
                  {message.text}
                </div>
              )}

              {/* PROFILE SETTINGS */}
              {activeTab === "profile" && (
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1DB887] focus:border-transparent"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1DB887] focus:border-transparent"
                        placeholder="Enter your email"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1DB887] focus:border-transparent"
                        placeholder="Enter your phone number"
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="bg-[#1DB887] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#1DB887]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? "Updating..." : "Update Profile"}
                    </button>
                  </div>
                </form>
              )}

              {/* SECURITY SETTINGS */}
              {activeTab === "security" && (
                <form onSubmit={handlePasswordChange} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Current Password
                    </label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1DB887] focus:border-transparent"
                      placeholder="Enter current password"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1DB887] focus:border-transparent"
                      placeholder="Enter new password"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-[#1DB887] focus:border-transparent"
                      placeholder="Confirm new password"
                    />
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="bg-[#1DB887] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#1DB887]/90 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLoading ? "Changing..." : "Change Password"}
                    </button>
                  </div>
                </form>
              )}

              {/* NOTIFICATIONS SETTINGS */}
              {activeTab === "notifications" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-slate-900">Email Notifications</h3>
                      <p className="text-sm text-slate-500">Receive updates about your business via email</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#1DB887]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1DB887]"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-slate-900">SMS Notifications</h3>
                      <p className="text-sm text-slate-500">Receive important updates via SMS</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#1DB887]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1DB887]"></div>
                    </label>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-slate-900">Marketing Updates</h3>
                      <p className="text-sm text-slate-500">Receive tips and promotional content</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#1DB887]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1DB887]"></div>
                    </label>
                  </div>

                  <div className="pt-4">
                    <button className="bg-[#1DB887] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#1DB887]/90">
                      Save Preferences
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ACCOUNT ACTIONS */}
          <div className="bg-white rounded-[16px] p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-[#1B2A5E] mb-6">Account Actions</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-slate-200 rounded-lg">
                <div>
                  <h4 className="text-sm font-medium text-slate-900">Export Data</h4>
                  <p className="text-sm text-slate-500">Download all your business data</p>
                </div>
                <button className="text-[#1DB887] text-sm font-medium hover:underline">
                  Export
                </button>
              </div>

              <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                <div>
                  <h4 className="text-sm font-medium text-red-900">Delete Account</h4>
                  <p className="text-sm text-red-600">Permanently delete your account and all data</p>
                </div>
                <button className="text-red-600 text-sm font-medium hover:underline">
                  Delete
                </button>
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