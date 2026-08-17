"use client";

import React, { useState } from "react";
import { useMockData } from "@/context/MockDataContext";
import { 
  Clock, 
  Calendar, 
  Plus, 
  X, 
  Check, 
  AlertCircle, 
  Lock, 
  Sliders 
} from "lucide-react";

export default function AvailabilitySettingsPage() {
  const { 
    availability, 
    blockedDates, 
    updateAvailability, 
    addBlockedDate, 
    removeBlockedDate 
  } = useMockData();

  // Weekly Schedule Local State
  const [workingDays, setWorkingDays] = useState<number[]>(availability.working_days);
  const [startTime, setStartTime] = useState(availability.start_time);
  const [endTime, setEndTime] = useState(availability.end_time);
  const [breakStart, setBreakStart] = useState(availability.break_start || "");
  const [breakEnd, setBreakEnd] = useState(availability.break_end || "");

  // Advanced Booking Config Local State
  const [maxBookings, setMaxBookings] = useState(availability.max_bookings_per_day);
  const [advanceWindow, setAdvanceWindow] = useState(availability.advance_booking_days);
  const [minNotice, setMinNotice] = useState(availability.min_notice_hours);

  // Blocked Date Form State
  const [newBlockedDate, setNewBlockedDate] = useState("");
  const [blockedReason, setBlockedReason] = useState("");
  
  // Feedback alerts
  const [successMsg, setSuccessMsg] = useState("");

  const daysOfWeek = [
    { label: "Sunday", value: 0 },
    { label: "Monday", value: 1 },
    { label: "Tuesday", value: 2 },
    { label: "Wednesday", value: 3 },
    { label: "Thursday", value: 4 },
    { label: "Friday", value: 5 },
    { label: "Saturday", value: 6 }
  ];

  const handleToggleDay = (dayValue: number) => {
    setWorkingDays(prev => 
      prev.includes(dayValue) 
        ? prev.filter(d => d !== dayValue) 
        : [...prev, dayValue].sort()
    );
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    updateAvailability({
      working_days: workingDays,
      start_time: startTime,
      end_time: endTime,
      break_start: breakStart || null,
      break_end: breakEnd || null,
      max_bookings_per_day: Number(maxBookings),
      advance_booking_days: Number(advanceWindow),
      min_notice_hours: Number(minNotice)
    });
    
    setSuccessMsg("Weekly schedule and booking limits updated successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  const handleAddBlockedDateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockedDate) return;
    
    addBlockedDate(newBlockedDate, blockedReason || "Personal Leave / Holiday");
    setNewBlockedDate("");
    setBlockedReason("");
    
    setSuccessMsg("Holiday/date blocked successfully!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">Availability Settings</h1>
        <p className="text-xs text-slate-500">Configure weekly business hours, breaks, holidays, and booking windows.</p>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-2xl text-xs font-bold flex items-center gap-2">
          <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          {successMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Schedule Manager */}
        <div className="lg:col-span-2 space-y-6">
          
          <form onSubmit={handleSaveSchedule} className="bg-white border border-slate-200/60 rounded-3xl p-6 shadow-xs space-y-6">
            
            {/* Working Days */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-orange-600" />
                1. Working Days
              </h3>
              <p className="text-xs text-slate-500">Select the days clients can book slots with you.</p>
              
              <div className="flex flex-wrap gap-2 pt-1">
                {daysOfWeek.map((day) => {
                  const isChecked = workingDays.includes(day.value);
                  return (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => handleToggleDay(day.value)}
                      className={`px-4 py-2 border rounded-xl text-xs font-bold transition-all ${
                        isChecked
                          ? "border-orange-500 bg-orange-50/20 text-orange-700 font-extrabold"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-350"
                      }`}
                    >
                      {day.label.slice(0, 3)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-slate-100"></div>

            {/* Daily Hours & Break */}
            <div className="space-y-4">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-orange-600" />
                2. Working Hours & Lunch Break
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Hours Start & End */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Work Day Start</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Work Day End</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  />
                </div>

                {/* Lunch Break start & end */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Break Start (Optional)</label>
                  <input
                    type="time"
                    value={breakStart}
                    onChange={(e) => setBreakStart(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Break End (Optional)</label>
                  <input
                    type="time"
                    value={breakEnd}
                    onChange={(e) => setBreakEnd(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100"></div>

            {/* Constraints */}
            <div className="space-y-4">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                <Sliders className="h-4 w-4 text-orange-600" />
                3. Booking Windows & Caps
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Max bookings */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Max Bookings/Day</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={maxBookings}
                    onChange={(e) => setMaxBookings(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  />
                </div>

                {/* Advance booking days */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Booking Window (Days)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={advanceWindow}
                    onChange={(e) => setAdvanceWindow(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  />
                </div>

                {/* Minimum notice */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Min Notice (Hours)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={minNotice}
                    onChange={(e) => setMinNotice(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm rounded-xl shadow-md transition-all text-center"
            >
              Save Schedule Settings
            </button>

          </form>
        </div>

        {/* Blocked Dates Scheduler (Sidebar) */}
        <div className="space-y-6">
          
          {/* Add Blocked Date Form */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
              <Lock className="h-4.5 w-4.5 text-orange-600" />
              Block Specific Dates
            </h3>
            <p className="text-[11px] text-slate-500 leading-normal">
              Block full days for holidays, travel, or medical leaves. Slots will show as unavailable.
            </p>

            <form onSubmit={handleAddBlockedDateSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-600 block">Select Date</label>
                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={newBlockedDate}
                  onChange={(e) => setNewBlockedDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-600 block">Reason (e.g. Holiday)</label>
                <input
                  type="text"
                  placeholder="Attending medical meet"
                  value={blockedReason}
                  onChange={(e) => setBlockedReason(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={!newBlockedDate}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-1"
              >
                <Plus className="h-4 w-4" /> Block Date
              </button>
            </form>
          </div>

          {/* Blocked Dates List */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="font-extrabold text-slate-900 text-sm">Currently Blocked Dates</h3>
            
            {blockedDates.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">No dates currently blocked.</p>
            ) : (
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {blockedDates.map((block) => {
                  const dateFormatted = new Date(block.blocked_date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric"
                  });

                  return (
                    <div 
                      key={block.id} 
                      className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900">{dateFormatted}</p>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5" title={block.reason}>
                          {block.reason}
                        </p>
                      </div>
                      
                      <button
                        onClick={() => removeBlockedDate(block.id)}
                        className="p-1 hover:bg-rose-100 text-slate-400 hover:text-rose-600 rounded-md transition-all shrink-0"
                        title="Remove/Unblock"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
