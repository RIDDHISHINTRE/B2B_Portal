import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getServices,
  createService,
  deleteService,
} from "../api/serviceApi";
import {
  getAdminBusinesses,
  getDashboardStats,
  updateBusinessStatus,
} from "../api/adminApi";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { tab } = useParams();

  const activeTab = tab || "overview";

  const [services, setServices] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [user, setUser] = useState(null);

  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [userFilter, setUserFilter] = useState("all");

  const [businesses, setBusinesses] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // FIXED: missing form state
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    currency: "INR",
    features: "",
  });

  const getRelativeTime = (timestamp) => {
    if (!timestamp) return "Just now";

    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} mins ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} hours ago`;

    const days = Math.floor(hours / 24);

    return `${days} days ago`;
  };

  const mapBusinessRecord = (business) => {
    const ownerName = business.userId?.name || "Unknown Owner";

    const serviceName = business.serviceId?.name || "Growth";

    const features = Array.isArray(business.serviceId?.features)
      ? business.serviceId.features
      : [];

    return {
      id: business._id,
      businessName: business.businessName,
      ownerName,
      email: business.userId?.email || "noreply@localboost.com",
      phone: business.userId?.phone || "N/A",
      category: business.category,
      status: business.verificationStatus || "pending",
      active: business.verificationStatus === "approved",
      plan: serviceName,
      lastActive: getRelativeTime(
        business.updatedAt || business.createdAt
      ),
      services: serviceName ? [serviceName] : [],
      features: {
        analytics: features.some((f) => /analytics/i.test(f)),
        scheduler: features.some((f) => /scheduler/i.test(f)),
        chat: features.some((f) => /chat/i.test(f)),
        emailCampaign: features.some((f) => /email/i.test(f)),
      },
      showPricing: business.serviceId?.billingType === "recurring",
      notes: business.rejectionReason || "No audit notes recorded.",
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
        ownerName
      )}&background=0F1A3D&color=FFFFFF`,
    };
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (storedUser) setUser(storedUser);
  }, []);

  useEffect(() => {
    async function fetchData() {
      setIsLoading(true);

      try {
        const [businessData, statsResponse, servicesData] =
          await Promise.all([
            getAdminBusinesses(),
            getDashboardStats(),
            getServices(),
          ]);

        setBusinesses(businessData);
        setDashboardStats(statsResponse);
        setServices(servicesData);
      } catch (error) {
        console.error("Error fetching admin data:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, []);

  useEffect(() => {
    if (businesses.length > 0 && !selectedUserId) {
      setSelectedUserId(businesses[0]._id);
    }
  }, [businesses, selectedUserId]);

  const businessRecords = businesses.map(mapBusinessRecord);

  const pendingBusinesses = businessRecords.filter(
    (u) => u.status === "pending"
  );

  const filteredBusinessRecords = businessRecords.filter(
    (u) =>
      (userFilter === "all" || u.status === userFilter) &&
      (u.businessName
        .toLowerCase()
        .includes(userSearch.toLowerCase()) ||
        u.ownerName
          .toLowerCase()
          .includes(userSearch.toLowerCase()))
  );

  const selectedBusiness =
    businessRecords.find((u) => u.id === selectedUserId) ||
    businessRecords[0] || {
      id: null,
      businessName: "No business selected",
      ownerName: "—",
      email: "",
      phone: "",
      category: "",
      status: "pending",
      active: false,
      plan: "Growth",
      lastActive: "Just now",
      services: [],
      features: {
        analytics: false,
        scheduler: false,
        chat: false,
        emailCampaign: false,
      },
      showPricing: false,
      notes: "",
      avatar:
        "https://ui-avatars.com/api/?name=Admin&background=0F1A3D&color=FFFFFF",
    };

  const fetchServices = async () => {
    try {
      const data = await getServices();
      setServices(data);
    } catch (err) {
      console.error("Error fetching services", err);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Delete this service?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      await deleteService(id, token);

      fetchServices();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const handleApproveBusiness = async (id) => {
    try {
      await updateBusinessStatus(id, "approved");

      const updatedBusinesses =
        await getAdminBusinesses();

      setBusinesses(updatedBusinesses);
    } catch (err) {
      console.error("Approve failed", err);
    }
  };

  const handleCreate = async () => {
    try {
      const token = localStorage.getItem("token");

      await createService(
        {
          ...form,
          features: form.features
            .split(",")
            .map((f) => f.trim()),
        },
        token
      );

      setShowForm(false);

      fetchServices();
    } catch (err) {
      console.error("Create failed", err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      icon: "dashboard",
    },
    {
      id: "verification",
      label: "Verify Businesses",
      icon: "verified_user",
    },
    {
      id: "services",
      label: "Manage Services",
      icon: "list_alt",
    },
    {
      id: "users",
      label: "Users",
      icon: "group",
    },
  ];

  const currentTabLabel =
    tabs.find((t) => t.id === activeTab)?.label ||
    "Dashboard";

  return (
    <div className="bg-surface font-ui text-on-background antialiased min-h-screen">
      <aside className="h-screen w-72 fixed left-0 top-0 bg-[#0F1A3D] text-white shadow-2xl flex flex-col py-10 px-6 z-50">
        <div className="mb-12">
          <span className="font-['Bricolage_Grotesque'] font-black text-[#1DB887] text-2xl tracking-tighter">
            LocalBoost
          </span>

          <div className="mt-8 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary-container flex items-center justify-center border border-white/10 overflow-hidden">
              {user?.name ? (
                <div className="font-bold text-lg text-white">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              ) : (
                <img
                  alt="Admin Avatar"
                  className="rounded-full w-full h-full object-cover"
                  src="https://ui-avatars.com/api/?name=Admin"
                />
              )}
            </div>

            <div>
              <p className="font-['Bricolage_Grotesque'] text-sm font-bold tracking-widest uppercase">
                {user?.name || "Admin Control"}
              </p>

              <p className="text-xs text-slate-400">
                System Oversight
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() =>
                navigate(`/admin/${t.id}`)
              }
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                activeTab === t.id
                  ? "text-white bg-[#1DB887]"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <span className="material-symbols-outlined">
                {t.icon}
              </span>

              <span className="font-ui text-sm font-medium uppercase tracking-widest">
                {t.label}
              </span>
            </button>
          ))}

          <button
            onClick={() =>
              navigate("/admin/commandcentre")
            }
            className="mt-4 w-full flex items-center gap-3 px-4 py-3 rounded-xl text-yellow-500 hover:text-yellow-400 hover:bg-white/5 transition-all duration-300"
          >
            <span className="material-symbols-outlined">
              rocket_launch
            </span>

            <span className="font-ui text-sm font-medium uppercase tracking-widest">
              Command Centre
            </span>
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-slate-400 hover:text-white px-4 py-3 w-full hover:bg-white/5 transition-all duration-300"
          >
            <span className="material-symbols-outlined">
              logout
            </span>

            <span className="font-ui text-sm font-medium uppercase tracking-widest">
              Logout
            </span>
          </button>
        </div>
      </aside>

      <main className="ml-72 min-h-screen flex flex-col">
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-40 px-10 py-6 flex justify-between items-center shadow-sm">
          <div>
            <p className="font-ui text-[11px] font-bold text-[#1DB887] uppercase tracking-[0.12em] mb-1">
              Administrative Terminal
            </p>

            <h1 className="font-['Bricolage_Grotesque'] text-3xl font-bold text-primary tracking-tight">
              {currentTabLabel}
            </h1>
          </div>
        </header>

        <section className="p-10 space-y-10 flex-1">
          {activeTab === "overview" && (
            <div>
              <h2 className="text-3xl font-bold">
                Overview Dashboard
              </h2>
            </div>
          )}

          {activeTab === "verification" && (
            <div>
              <h2 className="text-3xl font-bold mb-6">
                Verification Queue
              </h2>

              <div className="space-y-4">
                {pendingBusinesses.map((u) => (
                  <div
                    key={u.id}
                    className="p-6 bg-white rounded-2xl shadow-sm border"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-lg">
                          {u.businessName}
                        </h3>

                        <p className="text-sm text-gray-500">
                          {u.ownerName}
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          handleApproveBusiness(u.id)
                        }
                        className="bg-[#1DB887] text-white px-4 py-2 rounded-xl"
                      >
                        Approve
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "services" && (
            <div className="bg-surface-container-lowest rounded-[20px] shadow overflow-hidden border">
              <div className="p-8 flex justify-between items-center">
                <h2 className="text-xl font-bold">
                  Service Catalogue
                </h2>

                <button
                  onClick={() =>
                    navigate("/admin/service/new")
                  }
                  className="bg-[#1DB887] text-white px-6 py-2 rounded-lg"
                >
                  + Add Service
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-y-2">
                  <thead>
                    <tr className="text-sm">
                      <th className="px-6 py-4">
                        Service Name
                      </th>

                      <th className="px-6 py-4">
                        Category
                      </th>

                      <th className="px-6 py-4">
                        Price
                      </th>

                      <th className="px-6 py-4">
                        Status
                      </th>

                      <th className="px-6 py-4 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {services.map((s) => (
                      <tr
                        key={s._id}
                        className="bg-white shadow-sm"
                      >
                        <td className="px-6 py-5">
                          {s.name}
                        </td>

                        <td className="px-6 py-5">
                          {s.category}
                        </td>

                        <td className="px-6 py-5">
                          {s.currency === "INR"
                            ? "₹"
                            : "$"}
                          {s.price}
                        </td>

                        <td className="px-6 py-5">
                          {s.isActive
                            ? "Active"
                            : "Inactive"}
                        </td>

                        <td className="px-6 py-5 text-right space-x-3">
                          <button
                            onClick={() =>
                              navigate(
                                `/admin/service/edit/${s._id}`
                              )
                            }
                            className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDelete(s._id)
                            }
                            className="bg-red-100 text-red-700 px-4 py-2 rounded-lg"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "users" && (
            <div>
              <h2 className="text-3xl font-bold mb-6">
                Users
              </h2>

              <div className="grid grid-cols-3 gap-6">
                {filteredBusinessRecords.map((u) => (
                  <div
                    key={u.id}
                    className="bg-white rounded-2xl p-6 shadow border"
                  >
                    <img
                      src={u.avatar}
                      alt=""
                      className="w-16 h-16 rounded-xl mb-4"
                    />

                    <h3 className="font-bold text-lg">
                      {u.businessName}
                    </h3>

                    <p className="text-sm text-gray-500">
                      {u.ownerName}
                    </p>

                    <p className="text-xs mt-2">
                      {u.email}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}