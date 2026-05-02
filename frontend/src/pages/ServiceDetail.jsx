import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getServiceById, updateService } from "../api/serviceApi";

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(false);

  const iconsList = [
    "language", "storefront", "campaign", "security", "brush",
    "trending_up", "monitoring", "mail", "chat", "code"
  ];

  useEffect(() => {
    fetchService();
  }, [id]);

  const fetchService = async () => {
    try {
      const data = await getServiceById(id);
      if (data) {
        setService(data);
      }
    } catch (err) {
      console.error("Error fetching service:", err);
      alert("Failed to load service");
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setService((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const toggleField = (field) => {
    setService((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleUpdate = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const submissionData = {
        name: service.name,
        shortDescription: service.shortDescription,
        longDescription: service.longDescription,
        category: service.category,
        features: Array.isArray(service.features) ? service.features : (typeof service.features === 'string' ? service.features.split(',').map(f => f.trim()) : []),
        icon: service.icon,
        thumbnailUrl: service.thumbnailUrl || "",
        price: Number(service.price),
        currency: service.currency,
        billingType: service.billingType,
        billingInterval: service.billingInterval,
        billingCycle: service.billingCycle,
        intervalCount: Number(service.intervalCount),
        duration: Number(service.duration),
        offerFreeTrial: service.offerFreeTrial,
        trialDays: service.offerFreeTrial ? Number(service.trialDays) : 0,
        discount: service.discount ? Number(service.discount) : 0,
        isActive: service.isActive,
        showPricePublicly: service.showPricePublicly,
        isFeatured: service.isFeatured,
      };
      
      await updateService(id, submissionData, token);
      alert("Service updated successfully");
      navigate("/admin/services");
    } catch (err) {
      console.error("Error updating service:", err);
      alert("Failed to update service");
    } finally {
      setLoading(false);
    }
  };

  if (!service) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="bg-slate-50 text-slate-900 font-ui antialiased flex flex-col min-h-screen">
      {/* TopNavBar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="flex justify-between items-center px-6 py-2 h-16 w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-6 flex-1">
            <button 
              type="button"
              onClick={() => navigate("/admin/services")}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to Dashboard
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors cursor-pointer active:opacity-70">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <button className="p-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors cursor-pointer active:opacity-70">
              <span className="material-symbols-outlined">help_outline</span>
            </button>
            <button className="p-2 text-slate-600 hover:bg-slate-50 rounded-full transition-colors cursor-pointer active:opacity-70">
              <span className="material-symbols-outlined">account_circle</span>
            </button>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 p-8 overflow-y-auto w-full max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-display">
              {service.name}
            </h1>
            <p className="text-sm text-slate-500 mt-1">View and manage service details.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              type="button"
              onClick={() => navigate("/admin/services")}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="button"
              onClick={handleUpdate}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1DB887] border border-transparent rounded-lg shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1DB887] transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">save</span>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Card 1: Basic Info */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-800 font-display flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500">info</span>
                  Basic Information
                </h3>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Service Name</label>
                  <input 
                    name="name"
                    value={service.name}
                    onChange={handleChange}
                    className="block w-full rounded-lg border-slate-300 shadow-sm px-3 py-2 border focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none" 
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Short Description</label>
                  <input 
                    name="shortDescription"
                    value={service.shortDescription}
                    onChange={handleChange}
                    className="block w-full rounded-lg border-slate-300 shadow-sm px-3 py-2 border focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none" 
                    type="text"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Detailed Description</label>
                  <textarea 
                    name="longDescription"
                    value={service.longDescription}
                    onChange={handleChange}
                    className="block w-full border-0 py-3 px-3 text-slate-900 placeholder:text-slate-400 focus:ring-0 sm:text-sm resize-y outline-none border border-slate-300 rounded-lg" 
                    rows="6"
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Card 2: Category & Features */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-800 font-display flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500">category</span>
                  Category &amp; Features
                </h3>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Primary Category</label>
                  <select 
                    name="category"
                    value={service.category}
                    onChange={handleChange}
                    className="block w-full border px-3 py-2 rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                  >
                    <option value="">Select a category</option>
                    <option value="website">Website</option>
                    <option value="marketing">Marketing</option>
                    <option value="compliance">Compliance</option>
                    <option value="branding">Branding</option>
                    <option value="seo">SEO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Features</label>
                  <input 
                    name="features"
                    value={Array.isArray(service.features) ? service.features.join(", ") : service.features}
                    onChange={(e) => setService({...service, features: e.target.value})}
                    className="block w-full px-3 py-2 border rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none" 
                    type="text"
                  />
                </div>
              </div>
            </div>

            {/* Card 3: Icon Selection */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-800 font-display flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500">imagesmode</span>
                  Service Icon
                </h3>
              </div>
              <div className="p-6">
                <div className="border border-slate-200 rounded-xl p-4">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
                      <span className="material-symbols-outlined text-2xl text-blue-600">{service.icon}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-2 max-h-32 overflow-y-auto p-1">
                    {iconsList.map(ic => (
                      <button 
                        key={ic}
                        onClick={() => setService({...service, icon: ic})}
                        className={`p-2 border rounded flex items-center justify-center cursor-pointer ${service.icon === ic ? "border-blue-500 ring-1 ring-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50 hover:border-blue-300"}`} 
                        type="button"
                      >
                        <span className={`material-symbols-outlined ${service.icon === ic ? "text-blue-600" : "text-slate-600"}`}>{ic}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-slate-700 mb-2" htmlFor="thumbnailUrl">Thumbnail URL</label>
                    <input
                      id="thumbnailUrl"
                      name="thumbnailUrl"
                      type="url"
                      value={service.thumbnailUrl || ""}
                      onChange={handleChange}
                      placeholder="https://..."
                      className="block w-full rounded-lg border-slate-300 shadow-sm px-3 py-2 border focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                    />
                    {service.thumbnailUrl && (
                      <div className="mt-4">
                        <p className="text-xs text-slate-500 mb-2">Preview</p>
                        <img
                          src={service.thumbnailUrl}
                          alt="Thumbnail preview"
                          className="w-full h-40 rounded-xl border border-slate-200 object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "";
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            
            {/* Card 4: Pricing & Billing */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-800 font-display flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500">payments</span>
                  Pricing Details
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Price</label>
                    <div className="relative rounded-lg shadow-sm">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-slate-500 sm:text-sm">$</span>
                      </div>
                      <input 
                        name="price"
                        type="number"
                        value={service.price}
                        onChange={handleChange}
                        className="focus:ring-blue-500 border border-slate-300 focus:border-blue-500 block w-full pl-7 pr-3 py-2 outline-none sm:text-sm rounded-lg" 
                      />
                    </div>
                  </div>
                  <div className="w-1/3">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
                    <select 
                      name="currency"
                      value={service.currency}
                      onChange={handleChange}
                      className="block w-full border px-3 py-2 rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                    >
                      <option>USD</option>
                      <option>EUR</option>
                      <option>GBP</option>
                      <option>INR</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Billing Type</label>
                  <select 
                    name="billingType"
                    value={service.billingType}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                  >
                    <option value="recurring">Recurring</option>
                    <option value="one_time">One-time</option>
                  </select>
                </div>

                {service.billingType === "recurring" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Billing Interval</label>
                      <select 
                        name="billingInterval"
                        value={service.billingInterval}
                        onChange={handleChange}
                        className="block w-full px-3 py-2 border rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                      >
                        <option value="month">Monthly</option>
                        <option value="quarter">Quarterly</option>
                        <option value="year">Yearly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Interval Count</label>
                      <input 
                        name="intervalCount"
                        type="number"
                        min="1"
                        value={service.intervalCount}
                        onChange={handleChange}
                        className="block w-full px-3 py-2 border rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                      />
                    </div>
                  </>
                )}

                {service.billingType === "one_time" && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Duration (days)</label>
                    <input 
                      name="duration"
                      type="number"
                      value={service.duration}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Discount (%)</label>
                  <input 
                    name="discount"
                    type="number"
                    value={service.discount}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <label className="text-sm font-medium text-slate-700">Offer Free Trial</label>
                  <button 
                    type="button"
                    onClick={() => toggleField('offerFreeTrial')}
                    className={`${service.offerFreeTrial ? 'bg-blue-600' : 'bg-slate-200'} relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors`}
                  >
                    <span className={`${service.offerFreeTrial ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition`}></span>
                  </button>
                </div>

                {service.offerFreeTrial && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Trial Days</label>
                    <input 
                      name="trialDays"
                      type="number"
                      value={service.trialDays}
                      onChange={handleChange}
                      className="block w-full px-3 py-2 border rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Card 5: Visibility & Status */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-lg font-semibold text-slate-800 font-display flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-500">visibility</span>
                  Status &amp; Visibility
                </h3>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Active Status</label>
                  <button 
                    type="button"
                    onClick={() => toggleField('isActive')}
                    className={`${service.isActive ? 'bg-blue-600' : 'bg-slate-200'} relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors`}
                  >
                    <span className={`${service.isActive ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Show Price Publicly</label>
                  <button 
                    type="button"
                    onClick={() => toggleField('showPricePublicly')}
                    className={`${service.showPricePublicly ? 'bg-blue-600' : 'bg-slate-200'} relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors`}
                  >
                    <span className={`${service.showPricePublicly ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition`}></span>
                  </button>
                </div>
                
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">Featured</label>
                  <button 
                    type="button"
                    onClick={() => toggleField('isFeatured')}
                    className={`${service.isFeatured ? 'bg-blue-600' : 'bg-slate-200'} relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors`}
                  >
                    <span className={`${service.isFeatured ? 'translate-x-5' : 'translate-x-0'} pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform transition`}></span>
                  </button>
                </div>

                <hr className="border-slate-200" />

                <div className="text-xs text-slate-500 space-y-1 pt-2">
                  <p><strong>Service ID:</strong> {service._id}</p>
                  <p><strong>Created:</strong> {new Date(service.createdAt).toLocaleDateString()}</p>
                  <p><strong>Updated:</strong> {new Date(service.updatedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
