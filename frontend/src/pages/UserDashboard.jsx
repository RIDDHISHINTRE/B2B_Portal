import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getServices } from "../api/serviceApi";
import { getMyBusiness } from "../api/businessApi";

export default function UserDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [services, setServices] = useState([]);
  const [business, setBusiness] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        const [servicesData, businessData] = await Promise.all([
          getServices(),
          getMyBusiness().catch(() => []) // Don't fail if no business exists
        ]);
        setServices(servicesData);
        
        if (Array.isArray(businessData) && businessData.length > 0) {
          const sortedBusinesses = businessData.sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setBusiness(sortedBusinesses[0]);
        }
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const handleGetStarted = (serviceId) => {
    navigate(`/business-setup?serviceId=${serviceId}`);
  };

  return (
    <div className="bg-surface text-on-background font-ui selection:bg-secondary-container selection:text-on-secondary-container">

      {/* SIDEBAR */}
      <aside className="h-screen w-64 fixed left-0 top-0 bg-slate-50 border-r border-[#1B2A5E]/10 flex flex-col p-6 space-y-4 z-40">

        <div className="mb-8 px-2">
          <h1 className="font-['Bricolage_Grotesque'] font-bold text-[#1B2A5E] text-2xl tracking-tighter">
            LocalBoost
          </h1>
          <p className="text-xs text-slate-500 uppercase tracking-widest mt-1">
            Business Portal
          </p>
        </div>

        <nav className="flex-1 space-y-1">
          <div className="flex items-center gap-3 bg-white text-[#1DB887] font-bold rounded-lg shadow-sm px-4 py-3">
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

<<<<<<< HEAD
          <h2 className="font-['Syne'] text-2xl font-extrabold text-[#1B2A5E]">
            {business ? "Manage Your Business" : "Browse Services"}
=======
          <h2 className="font-['Bricolage_Grotesque'] text-2xl font-extrabold text-[#1B2A5E]">
            Browse Services
>>>>>>> 787f85d9a103a0cb7ea32862f6c0627c27a36de0
          </h2>

          <div className="flex items-center gap-6">

            {/* SEARCH */}
            <div className="relative w-72">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2">
                search
              </span>
              <input
                className="w-full bg-surface-container-low border-none rounded-lg py-2 pl-10 pr-4 focus:ring-2 focus:ring-primary/40 text-sm"
                placeholder="Search services..."
              />
            </div>

            {/* USER */}
            <div className="flex items-center gap-3 border-l border-slate-200 pl-6">
              <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center text-white font-bold">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <span className="font-medium text-[#1B2A5E]">
                {user?.name || "User"}
              </span>
            </div>

          </div>
        </header>

        <div className="px-10 py-8 max-w-7xl mx-auto">

          {/* HERO */}
          <section className="mb-12 relative overflow-hidden rounded-[20px] bg-primary-container p-12 text-white">
            <p className="text-sm uppercase tracking-widest mb-3">
              Dashboard Overview
            </p>

            <h3 className="text-5xl font-bold mb-4">
              Good morning, {user?.name || "User"}
            </h3>

            {business ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-2xl">
                    {business.verificationStatus === "approved" ? "check_circle" : 
                     business.verificationStatus === "rejected" ? "error" : "hourglass"}
                  </span>
                  <p className="text-lg font-medium">
                    Business Status: {
                      business.verificationStatus === "approved" ? "Verified & Live" :
                      business.verificationStatus === "rejected" ? "Rejected" : "Under Review"
                    }
                  </p>
                </div>
                <p className="text-sm opacity-90">
                  {business.verificationStatus === "approved" 
                    ? "Your business is live and visible to customers!"
                    : business.verificationStatus === "rejected"
                    ? "Please update your business details and resubmit."
                    : "Your business is being reviewed. We'll notify you once verified."
                  }
                </p>
                <button
                  onClick={() => navigate('/business-status')}
                  className="mt-4 bg-white text-primary px-6 py-2 rounded-lg font-bold hover:bg-gray-100 transition"
                >
                  View Details →
                </button>
              </div>
            ) : (
              <p className="text-sm">
                Explore new growth opportunities for your business today.
              </p>
            )}
          </section>

          {/* SERVICES GRID */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {isLoading ? (
              <div className="col-span-full text-center py-12">
                <p className="text-slate-500">Loading services...</p>
              </div>
            ) : services.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <p className="text-slate-500">No services available at the moment.</p>
              </div>
            ) : (
              services.map((service) => (
                <div
                  key={service._id}
                  className="bg-surface-container-lowest rounded-[16px] p-8 shadow hover:-translate-y-1 transition"
                >
                  <h5 className="text-xl font-bold text-[#1B2A5E] mb-3">
                    {service.name}
                  </h5>
                  <p className="text-slate-500 text-sm mb-4">
                    {service.shortDescription || "Professional service to boost your business."}
                  </p>
                  <div className="mb-6">
                    <p className="text-lg font-bold text-[#1DB887]">
                      {service.billingType === "recurring" ? `$${service.price}/month` : `$${service.price} one-time`}
                    </p>
                    {service.features && service.features.length > 0 && (
                      <ul className="text-xs text-slate-400 mt-2 space-y-1">
                        {service.features.slice(0, 3).map((feature, idx) => (
                          <li key={idx}>• {feature}</li>
                        ))}
                        {service.features.length > 3 && (
                          <li>• +{service.features.length - 3} more features</li>
                        )}
                      </ul>
                    )}
                  </div>
                  <button
                    onClick={() => handleGetStarted(service._id)}
                    className="w-full bg-[#1DB887] text-white font-bold text-sm py-3 rounded-lg hover:opacity-90 transition"
                  >
                    Get Started →
                  </button>
                </div>
              ))
            )}
          </section>

        </div>

        {/* FOOTER */}
        <footer className="bg-slate-50 border-t py-8 text-center text-sm text-slate-500">
          © 2024 LocalBoost. All rights reserved.
        </footer>

      </main>
    </div>
  );
}