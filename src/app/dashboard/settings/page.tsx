"use client";

import React, { useState } from "react";
import { useMockData } from "@/context/MockDataContext";
import { 
  User, 
  MapPin, 
  Instagram, 
  Phone, 
  CreditCard, 
  Sparkles, 
  Trash2, 
  Check, 
  AlertCircle 
} from "lucide-react";

export default function ProfileSettingsPage() {
  const { profile, updateProfile } = useMockData();

  // Form States
  const [name, setName] = useState(profile.name);
  const [profession, setProfession] = useState(profile.profession);
  const [bio, setBio] = useState(profile.bio);
  const [photoUrl, setPhotoUrl] = useState(profile.photo_url);
  const [location, setLocation] = useState(profile.location);
  const [instagram, setInstagram] = useState(profile.instagram_url);
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp_number);
  const [razorpayId, setRazorpayId] = useState(profile.razorpay_account_id);

  // Interaction feedback states
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isConnectingRazorpay, setIsConnectingRazorpay] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      profession,
      bio,
      photo_url: photoUrl,
      location,
      instagram_url: instagram,
      whatsapp_number: whatsapp,
      razorpay_account_id: razorpayId
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleTogglePlan = () => {
    const nextPlan = profile.plan === "free" ? "pro" : "free";
    updateProfile({ plan: nextPlan });
  };

  const simulateConnectRazorpay = () => {
    setIsConnectingRazorpay(true);
    setTimeout(() => {
      setIsConnectingRazorpay(false);
      setRazorpayId(`acc_pay_sim_${Date.now()}`);
    }, 1500);
  };

  const handleDeleteAccount = () => {
    if (deleteConfirmText.toLowerCase() === "delete") {
      // In sandbox, reset localStorage and redirect
      localStorage.clear();
      window.location.href = "/";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">Profile Settings</h1>
        <p className="text-xs text-slate-500">Update your public profile, set up payouts, or manage your subscription.</p>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-2xl text-xs font-bold flex items-center gap-2">
          <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          Settings saved successfully! Public booking pages have been updated.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Settings Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-5">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <User className="h-4.5 w-4.5 text-orange-600" />
              Public Bio Profile
            </h3>

            {/* Profile Pic Link & Preview */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <img
                src={photoUrl}
                alt="Profile Preview"
                className="h-16 w-16 rounded-2xl object-cover ring-2 ring-slate-100 shadow-sm shrink-0"
              />
              <div className="space-y-1 w-full">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Profile Photo URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-900 font-bold"
                />
              </div>
            </div>

            {/* Name & Profession */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-900 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Profession Tagline</label>
                <input
                  type="text"
                  required
                  value={profession}
                  onChange={(e) => setProfession(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-900 font-bold"
                />
              </div>
            </div>

            {/* Location & Instagram */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Location Label</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400"><MapPin className="h-4 w-4" /></span>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Instagram Profile Link</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400"><Instagram className="h-4 w-4" /></span>
                  <input
                    type="url"
                    placeholder="https://instagram.com/username"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-900 font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Bio Description */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600 block">Short Bio (Public booking page)</label>
              <textarea
                rows={3}
                required
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-900 font-medium leading-relaxed"
              />
            </div>

            {/* Notification and Comm Details */}
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 border-b border-slate-100 pt-4 pb-3">
              <Phone className="h-4.5 w-4.5 text-orange-600" />
              Contacts & Notifications
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-650">Login Account Phone</label>
                <input
                  type="text"
                  disabled
                  value={profile.phone}
                  className="w-full p-3 bg-slate-100 border border-slate-200 rounded-xl text-xs text-slate-400 cursor-not-allowed font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-650">WhatsApp Alert Number</label>
                <input
                  type="text"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-900 font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm rounded-xl shadow-md transition-all text-center"
            >
              Save Profile Configurations
            </button>
          </form>
        </div>

        {/* Plan Upgrade & Razorpay Integration (Sidebar) */}
        <div className="space-y-6">
          
          {/* Active Subscription details */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-orange-600" />
              Subscription Status
            </h3>

            <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600">Active Tier:</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                  profile.plan === "pro" 
                    ? "bg-amber-100 text-amber-800" 
                    : "bg-slate-200 text-slate-800"
                }`}>
                  {profile.plan} Plan
                </span>
              </div>
              <p className="text-[11px] text-slate-500 leading-normal">
                {profile.plan === "pro" 
                  ? "Enjoying unlimited monthly client bookings, customized colors, and zero platform badges."
                  : "Limited to 3 services and 20 monthly bookings. Upgrade to unleash growth."
                }
              </p>
              
              <button
                onClick={handleTogglePlan}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1"
              >
                Switch Tier (Demo Toggle)
              </button>
            </div>
          </div>

          {/* Razorpay Merchant Onboarding */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
              <CreditCard className="h-4.5 w-4.5 text-orange-600" />
              Razorpay Payments
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal">
              Onboard to accept booking advances instantly via UPI or card. Settlements directly to bank accounts (T+2).
            </p>

            {razorpayId ? (
              <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-2 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                  Gateway Connected
                </div>
                <div className="font-semibold text-slate-500 text-[10px]">
                  ID: <span className="text-slate-700 font-bold">{razorpayId}</span>
                </div>
                <button
                  onClick={() => setRazorpayId("")}
                  className="text-[10px] font-bold text-slate-400 hover:text-rose-600 block pt-1 hover:underline"
                >
                  Disconnect Account
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {isConnectingRazorpay ? (
                  <div className="py-4 flex flex-col items-center justify-center space-y-2">
                    <div className="animate-spin rounded-full h-6 w-6 border-3 border-orange-600 border-t-transparent"></div>
                    <span className="text-[10px] font-bold text-slate-500">Redirecting to Razorpay KYC...</span>
                  </div>
                ) : (
                  <button
                    onClick={simulateConnectRazorpay}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-750 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
                  >
                    Connect Razorpay Account
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Account Deletion */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
              <Trash2 className="h-4.5 w-4.5 text-rose-600" />
              Danger Zone
            </h3>
            
            <button
              onClick={() => setShowDeleteModal(true)}
              className="w-full py-2.5 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 hover:text-rose-700 text-xs font-bold rounded-xl transition-all"
            >
              Delete Account
            </button>
          </div>

        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-250 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="space-y-1">
              <h3 className="font-extrabold text-slate-900 text-base">Permanently Delete Account?</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                This will purge all services, preferences, and anonymize client histories. This action is irreversible.
              </p>
            </div>

            <div className="space-y-1 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
              <p className="text-[10px] font-semibold text-rose-800 flex items-center gap-1">
                <AlertCircle className="h-4 w-4 shrink-0" />
                Type <strong className="uppercase">delete</strong> to confirm this request.
              </p>
              <input
                type="text"
                placeholder="delete"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                className="w-full mt-2 p-2 bg-white border border-rose-200 rounded-lg text-xs font-bold focus:outline-none focus:border-rose-500 text-slate-905"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(""); }}
                className="w-1/2 py-2 border border-slate-200 text-slate-600 font-bold text-xs rounded-xl bg-slate-50 hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>
              <button
                disabled={deleteConfirmText.toLowerCase() !== "delete"}
                onClick={handleDeleteAccount}
                className="w-1/2 py-2 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-150 disabled:text-slate-450 text-white font-bold text-xs rounded-xl shadow-md transition-all"
              >
                Purge Account
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
