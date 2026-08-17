"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMockData, Booking } from "@/context/MockDataContext";
import { 
  Users, 
  IndianRupee, 
  CalendarCheck, 
  Clock, 
  ChevronRight, 
  Copy, 
  Check, 
  Phone, 
  MessageSquare,
  MoreVertical,
  XCircle,
  CheckCircle2,
  Calendar
} from "lucide-react";

export default function DashboardOverviewPage() {
  const { bookings, services, profile, updateBookingStatus } = useMockData();
  const [copied, setCopied] = useState(false);

  // Helper to format Date
  const todayStr = new Date().toISOString().split("T")[0];
  const todayReadable = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });

  // Calculate statistics
  const activeBookings = bookings.filter(b => b.status !== "cancelled");
  const todayBookings = activeBookings.filter(b => b.appointment_date === todayStr);
  
  // Sort today's bookings chronologically
  const sortedTodayBookings = [...todayBookings].sort((a, b) => a.appointment_time.localeCompare(b.appointment_time));

  // Revenue math
  const confirmedBookings = bookings.filter(b => b.status === "confirmed" || b.status === "completed");
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.amount_paid, 0);
  const pendingRevenue = bookings.filter(b => b.status === "pending_payment").reduce((sum, b) => sum + b.amount_advance, 0);

  const copyBookingLink = () => {
    const link = `${window.location.origin}/${profile.username}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getServiceColor = (serviceId: string) => {
    if (serviceId === "ser-1") return "border-l-orange-500 bg-orange-50/20";
    if (serviceId === "ser-2") return "border-l-indigo-500 bg-indigo-50/20";
    return "border-l-emerald-500 bg-emerald-50/20";
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 bg-white border border-slate-200/60 rounded-3xl shadow-xs">
        <div className="space-y-1">
          <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">{todayReadable}</span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">Namaste, {profile.name}!</h1>
          <p className="text-xs text-slate-500">Here's your schedule overview for today.</p>
        </div>

        {/* Share Link Tool */}
        <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl flex items-center justify-between gap-4 max-w-xs shrink-0 self-start sm:self-center">
          <div className="min-w-0">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Your Booking Link</span>
            <p className="text-xs font-semibold text-slate-700 truncate">slotly.in/{profile.username}</p>
          </div>
          <button
            onClick={copyBookingLink}
            className="p-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl shadow-md shadow-orange-100 shrink-0 transition-all flex items-center justify-center"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Bookings */}
        <div className="p-5 bg-white border border-slate-200/60 rounded-3xl shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Today's Bookings</span>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{todayBookings.length}</h3>
            <p className="text-[10px] text-slate-400 font-semibold">{activeBookings.length} total active bookings</p>
          </div>
        </div>

        {/* Revenue collected */}
        <div className="p-5 bg-white border border-slate-200/60 rounded-3xl shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <IndianRupee className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Revenue Collected</span>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">₹{totalRevenue}</h3>
            <p className="text-[10px] text-slate-400 font-semibold">T+2 payouts enabled</p>
          </div>
        </div>

        {/* Pending payments */}
        <div className="p-5 bg-white border border-slate-200/60 rounded-3xl shadow-xs flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pending Advances</span>
            <h3 className="text-2xl font-black text-slate-900 mt-0.5">₹{pendingRevenue}</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Auto-releases in 15 mins</p>
          </div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Schedule Timeline */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">
            Today's Schedule
          </h2>

          {sortedTodayBookings.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-4 shadow-xs">
              <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Calendar className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">No Appointments Today</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  Share your booking page link on WhatsApp groups or Instagram bio to start getting appointments!
                </p>
              </div>
              <button 
                onClick={copyBookingLink}
                className="px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 mx-auto"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                Copy Booking Link
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-6 relative overflow-hidden">
              <div className="absolute top-6 bottom-6 left-12 w-0.5 bg-slate-100"></div>
              
              <div className="space-y-6 relative">
                {sortedTodayBookings.map((booking) => {
                  const s = services.find(ser => ser.id === booking.service_id);
                  const startHour24 = Number(booking.appointment_time.split(":")[0]);
                  const endHour24 = Number(booking.end_time.split(":")[0]);
                  
                  const format12h = (time24: string) => {
                    const [h, m] = time24.split(":").map(Number);
                    const ampm = h >= 12 ? "PM" : "AM";
                    return `${h % 12 === 0 ? 12 : h % 12}:${m.toString().padStart(2, "0")} ${ampm}`;
                  };

                  return (
                    <div key={booking.id} className="flex gap-4 items-start relative z-10 group">
                      
                      {/* Left: Time indicator */}
                      <div className="w-14 text-right shrink-0 pt-1.5">
                        <span className="text-[10px] font-black text-slate-950 block">
                          {format12h(booking.appointment_time)}
                        </span>
                        <span className="text-[8px] font-bold text-slate-400 block mt-0.5">
                          {format12h(booking.end_time)}
                        </span>
                      </div>

                      {/* Timeline Dot */}
                      <div className={`h-5 w-5 rounded-full border-4 border-white flex items-center justify-center shrink-0 mt-1 shadow-md ${
                        booking.status === "completed" 
                          ? "bg-emerald-500 shadow-emerald-100" 
                          : booking.status === "pending_payment" 
                            ? "bg-amber-400 shadow-amber-100" 
                            : "bg-orange-600 shadow-orange-100"
                      }`}>
                      </div>

                      {/* Right: Detailed Appointment card */}
                      <div className={`flex-1 p-4 border-l-4 rounded-2xl shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate-200 bg-white ${getServiceColor(booking.service_id)}`}>
                        <div className="space-y-1">
                          <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">{s?.name}</span>
                          <h4 className="font-extrabold text-slate-900 text-sm">{booking.client_name}</h4>
                          
                          {booking.client_notes && (
                            <p className="text-[11px] text-slate-500 italic max-w-sm line-clamp-2">
                              "{booking.client_notes}"
                            </p>
                          )}

                          <div className="flex gap-3 text-[10px] font-bold pt-1.5 text-slate-500">
                            <span className={`px-1.5 py-0.5 rounded uppercase text-[8px] font-black ${
                              booking.status === "completed" 
                                ? "bg-emerald-100 text-emerald-800" 
                                : booking.status === "pending_payment" 
                                  ? "bg-amber-100 text-amber-800" 
                                  : "bg-orange-100 text-orange-850"
                            }`}>
                              {booking.status.replace("_", " ")}
                            </span>
                            {booking.amount_advance > 0 && (
                              <span className="text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-[8px]">
                                Paid: ₹{booking.amount_paid}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Booking Contact Actions */}
                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <a 
                            href={`tel:${booking.client_phone}`}
                            className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-800 rounded-xl transition-all shadow-xs flex items-center justify-center"
                          >
                            <Phone className="h-3.5 w-3.5" />
                          </a>
                          
                          <a 
                            href={`https://wa.me/${booking.client_phone.replace("+", "")}?text=${encodeURIComponent(`Hello ${booking.client_name}, this is ${profile.name}. Looking forward to our session.`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-emerald-600 hover:text-emerald-800 rounded-xl transition-all shadow-xs flex items-center justify-center"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                          </a>

                          {booking.status === "confirmed" && (
                            <button
                              onClick={() => updateBookingStatus(booking.id, "completed")}
                              className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md shadow-emerald-100 transition-all flex items-center justify-center"
                              title="Mark Complete"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right sidebar: Quick Info / Calendar mini view */}
        <div className="space-y-4">
          <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest">
            Dashboard Utilities
          </h2>

          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm">Active Plan Settings</h3>
            
            <div className="p-4 bg-orange-50/40 border border-orange-100 rounded-2xl space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-600">Plan:</span>
                <span className="font-black text-orange-600 uppercase">Free Sandbox</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                  <span>Month Limit: 20 Bookings</span>
                  <span>{bookings.length} / 20</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-orange-600 h-full transition-all" 
                    style={{ width: `${Math.min((bookings.length / 20) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
              <Link 
                href="/pricing"
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all text-center block"
              >
                Upgrade to Pro (₹299/mo)
              </Link>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
