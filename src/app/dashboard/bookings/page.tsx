"use client";

import React, { useState } from "react";
import { useMockData, Booking } from "@/context/MockDataContext";
import { calculateAvailableSlots, CalculatedSlot } from "@/utils/slotCalculator";
import { 
  ClipboardList, 
  Search, 
  Filter, 
  Phone, 
  MessageSquare, 
  Check, 
  X, 
  Calendar, 
  Clock, 
  AlertCircle,
  HelpCircle,
  FileText
} from "lucide-react";

export default function BookingsManagementPage() {
  const { 
    bookings, 
    services, 
    availability, 
    blockedDates, 
    updateBookingStatus, 
    rescheduleBooking,
    profile
  } = useMockData();

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Interaction Modals
  const [cancellationBooking, setCancellationBooking] = useState<Booking | null>(null);
  const [cancellationReason, setCancellationReason] = useState("");
  
  const [rescheduleBookingObj, setRescheduleBookingObj] = useState<Booking | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlot, setRescheduleSlot] = useState<CalculatedSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<CalculatedSlot[]>([]);

  // Calculate slots when reschedule date is chosen
  const handleRescheduleDateChange = (date: string) => {
    setRescheduleDate(date);
    if (rescheduleBookingObj) {
      const service = services.find(s => s.id === rescheduleBookingObj.service_id);
      if (service) {
        const slots = calculateAvailableSlots(
          date,
          service,
          availability,
          bookings,
          blockedDates
        );
        setAvailableSlots(slots);
        setRescheduleSlot(null);
      }
    }
  };

  const executeReschedule = () => {
    if (!rescheduleBookingObj || !rescheduleDate || !rescheduleSlot) return;
    
    // Find service to compute duration
    const service = services.find(s => s.id === rescheduleBookingObj.service_id);
    const duration = service ? service.duration_minutes : 30;

    // Calculate end time
    const [hours, minutes] = rescheduleSlot.time24.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes + duration;
    const end_time = `${(Math.floor(totalMinutes / 60) % 24).toString().padStart(2, "0")}:${(totalMinutes % 60).toString().padStart(2, "0")}`;

    rescheduleBooking(rescheduleBookingObj.id, rescheduleDate, rescheduleSlot.time24, end_time);
    
    // Close modal
    setRescheduleBookingObj(null);
    setRescheduleDate("");
    setRescheduleSlot(null);
  };

  const executeCancellation = () => {
    if (!cancellationBooking) return;
    updateBookingStatus(
      cancellationBooking.id, 
      "cancelled", 
      cancellationReason || "Cancelled by professional", 
      "professional"
    );
    setCancellationBooking(null);
    setCancellationReason("");
  };

  // Filter Bookings
  const filteredBookings = bookings.filter((b) => {
    const service = services.find(s => s.id === b.service_id);
    const matchesSearch = 
      b.client_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      b.client_phone.includes(searchTerm) || 
      (service && service.name.toLowerCase().includes(searchTerm.toLowerCase()));
      
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }).sort((a, b) => b.appointment_date.localeCompare(a.appointment_date) || b.appointment_time.localeCompare(a.appointment_time));

  const getStatusBadge = (status: Booking["status"]) => {
    const base = "px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider inline-flex items-center gap-1 ";
    switch (status) {
      case "confirmed":
        return base + "bg-emerald-50 text-emerald-700 border border-emerald-100";
      case "completed":
        return base + "bg-slate-100 text-slate-700 border border-slate-200";
      case "pending_payment":
        return base + "bg-amber-50 text-amber-700 border border-amber-100";
      case "cancelled":
        return base + "bg-rose-50 text-rose-700 border border-rose-100";
      default:
        return base + "bg-slate-50 text-slate-600 border border-slate-100";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">All Bookings</h1>
          <p className="text-xs text-slate-500">Search, filter, confirm, reschedule, or cancel client appointments.</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-4 shadow-xs flex flex-col md:flex-row items-center gap-3">
        
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
            <Search className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            placeholder="Search by client name, service, or mobile number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-medium"
          />
        </div>

        {/* Filters */}
        <div className="flex gap-2 w-full md:w-auto overflow-x-auto py-1 no-scrollbar shrink-0">
          {[
            { id: "all", label: "All Bookings" },
            { id: "pending_payment", label: "Pending" },
            { id: "confirmed", label: "Confirmed" },
            { id: "completed", label: "Completed" },
            { id: "cancelled", label: "Cancelled" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

      </div>

      {/* Bookings List Grid */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-12 text-center space-y-4">
          <div className="h-12 w-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">No Bookings Found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              No appointments matching your search query or filter selection were found.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((booking) => {
            const service = services.find(s => s.id === booking.service_id);
            const dateObj = new Date(booking.appointment_date);
            const dateStr = dateObj.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric"
            });
            const timeStr = booking.appointment_time;

            return (
              <div 
                key={booking.id} 
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                
                {/* Client & Service Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <h3 className="font-extrabold text-slate-950 text-sm">{booking.client_name}</h3>
                    {getStatusBadge(booking.status)}
                  </div>
                  
                  <div className="space-y-1 text-xs text-slate-500 font-semibold">
                    <p className="text-slate-800 font-bold">{service?.name || "Service ID: " + booking.service_id}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-slate-400" /> {dateStr}</span>
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-slate-400" /> {timeStr}</span>
                      <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[10px] font-bold">Total Fee: ₹{booking.amount_total}</span>
                    </div>
                  </div>

                  {booking.client_notes && (
                    <div className="mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100 max-w-md">
                      <p className="text-[11px] text-slate-500 italic leading-relaxed flex items-start gap-1">
                        <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" />
                        "{booking.client_notes}"
                      </p>
                    </div>
                  )}

                  {booking.status === "cancelled" && booking.cancellation_reason && (
                    <div className="mt-2 bg-rose-50/50 p-2.5 rounded-xl border border-rose-100 max-w-md">
                      <p className="text-[11px] text-rose-700 font-bold leading-normal">
                        Cancellation Reason ({booking.cancelled_by}): "{booking.cancellation_reason}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Booking Interactions */}
                <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
                  {/* Comm actions */}
                  <a 
                    href={`tel:${booking.client_phone}`}
                    className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition-all shadow-xs flex items-center justify-center"
                    title="Call Client"
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                  
                  <a 
                    href={`https://wa.me/${booking.client_phone.replace("+", "")}?text=${encodeURIComponent(`Hello ${booking.client_name}, this is ${profile.name}. Regarding your appointment on ${booking.appointment_date}...`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-emerald-600 rounded-xl transition-all shadow-xs flex items-center justify-center"
                    title="WhatsApp Message"
                  >
                    <MessageSquare className="h-4 w-4" />
                  </a>

                  <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block"></div>

                  {/* Rescheduling & Cancellations */}
                  {booking.status === "confirmed" && (
                    <>
                      <button
                        onClick={() => updateBookingStatus(booking.id, "completed")}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1"
                      >
                        <Check className="h-3.5 w-3.5" /> Complete
                      </button>

                      <button
                        onClick={() => { setRescheduleBookingObj(booking); setRescheduleDate(booking.appointment_date); handleRescheduleDateChange(booking.appointment_date); }}
                        className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition-all"
                      >
                        Reschedule
                      </button>

                      <button
                        onClick={() => setCancellationBooking(booking)}
                        className="p-2.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded-xl transition-all shadow-xs flex items-center justify-center"
                        title="Cancel Appointment"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  )}

                  {booking.status === "pending_payment" && (
                    <button
                      onClick={() => updateBookingStatus(booking.id, "confirmed")}
                      className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1"
                    >
                      Verify Payment
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Modal */}
      {cancellationBooking && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-250 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Cancel Appointment</h3>
              <p className="text-xs text-slate-500 mt-1 leading-normal">
                Are you sure you want to cancel the booking for <strong>{cancellationBooking.client_name}</strong>?
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-600">Cancellation Reason</label>
              <textarea
                rows={3}
                placeholder="Mention the reason (sent to client via WhatsApp)..."
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-medium"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setCancellationBooking(null); setCancellationReason(""); }}
                className="w-1/2 py-2.5 border border-slate-200 text-slate-600 font-bold text-xs rounded-xl bg-slate-50 hover:bg-slate-100 transition-all"
              >
                Go Back
              </button>
              <button
                onClick={executeCancellation}
                className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-100 transition-all"
              >
                Cancel Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleBookingObj && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-250 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 my-8">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Reschedule Appointment</h3>
                <p className="text-xs text-slate-500 mt-0.5">Pick a new date and open slot for {rescheduleBookingObj.client_name}</p>
              </div>
              <button onClick={() => setRescheduleBookingObj(null)} className="p-1 hover:bg-slate-100 rounded-full text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Date Input */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Select Date</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => handleRescheduleDateChange(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                />
              </div>

              {/* Time Slots */}
              {rescheduleDate && (
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 block">Available Time Slots</label>
                  {availableSlots.length === 0 ? (
                    <div className="p-4 text-center bg-slate-50 border border-slate-150 rounded-xl">
                      <p className="text-xs text-slate-400">No available slots found for this date.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5 max-h-48 overflow-y-auto p-1 border border-slate-100 rounded-xl">
                      {availableSlots.map(slot => (
                        <button
                          key={slot.time24}
                          onClick={() => setRescheduleSlot(slot)}
                          className={`py-2 px-1 border rounded-lg text-[10px] font-bold text-center transition-all ${
                            rescheduleSlot?.time24 === slot.time24
                              ? "border-orange-600 bg-orange-650 text-white"
                              : "border-slate-200 bg-white hover:border-orange-500 hover:text-orange-600 text-slate-700"
                          }`}
                        >
                          {slot.time12}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => { setRescheduleBookingObj(null); setRescheduleDate(""); setRescheduleSlot(null); }}
                className="w-1/2 py-3 border border-slate-200 text-slate-600 font-bold text-xs rounded-xl bg-slate-50 hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>
              <button
                disabled={!rescheduleDate || !rescheduleSlot}
                onClick={executeReschedule}
                className="w-1/2 py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-xs rounded-xl shadow-md transition-all"
              >
                Save New Time
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
