"use client";

import React, { use, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMockData } from "@/context/MockDataContext";
import { 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Share2, 
  User, 
  Smartphone, 
  Sparkles,
  MessageSquare,
  ArrowRight
} from "lucide-react";

interface ConfirmedPageProps {
  params: Promise<{ username: string }>;
}

function BookingConfirmedInner({ params }: ConfirmedPageProps) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const { bookings, services, profile } = useMockData();

  const username = resolvedParams.username;
  const bookingId = searchParams.get("bookingId");

  // Find booking
  const booking = bookings.find(b => b.id === bookingId);
  const service = booking ? services.find(s => s.id === booking.service_id) : null;

  if (!booking || !service) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center bg-white border border-slate-200 rounded-3xl p-8 max-w-sm shadow-md space-y-4">
          <p className="text-slate-500 font-bold text-sm">Booking details could not be found.</p>
          <Link 
            href={`/${username}`}
            className="w-full block py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm rounded-xl"
          >
            Go Back
          </Link>
        </div>
      </div>
    );
  }

  // Format booking details
  const formattedDate = new Date(booking.appointment_date).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const format24hTo12h = (time24: string): string => {
    const [hours24, minutes] = time24.split(":").map(Number);
    const ampm = hours24 >= 12 ? "PM" : "AM";
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    return `${hours12}:${minutes.toString().padStart(2, "0")} ${ampm}`;
  };

  const bookingTime12 = format24hTo12h(booking.appointment_time);

  // Simulated WhatsApp Text Templates
  const clientWhatsAppMsg = `🟢 Booking confirmed with ${profile.name} for ${service.name} on ${booking.appointment_date} at ${bookingTime12}. Address: ${profile.location}`;
  const professionalWhatsAppMsg = `🔔 New booking! ${booking.client_name} booked ${service.name} on ${booking.appointment_date} at ${bookingTime12}. Phone: ${booking.client_phone}`;

  // Generate Google Calendar Link
  const getGoogleCalendarLink = () => {
    const [startH, startM] = booking.appointment_time.split(":");
    const [endH, endM] = booking.end_time.split(":");
    
    const datePart = booking.appointment_date.replace(/-/g, "");
    const startTimeStr = `${datePart}T${startH}${startM}00`;
    const endTimeStr = `${datePart}T${endH}${endM}00`;

    const text = encodeURIComponent(service.name);
    const dates = encodeURIComponent(`${startTimeStr}/${endTimeStr}`);
    const details = encodeURIComponent(`Booking client: ${booking.client_name}\nNotes: ${booking.client_notes}`);
    const location = encodeURIComponent(profile.location);

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&location=${location}`;
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Brand Header */}
      <header className="py-5 px-6 max-w-xl mx-auto w-full flex justify-center">
        <Link href="/" className="flex items-center gap-1.5">
          <div className="h-6 w-6 rounded bg-orange-600 flex items-center justify-center">
            <span className="text-white font-black text-xs">S</span>
          </div>
          <span className="font-extrabold text-sm tracking-tight text-slate-900">
            SLOTLY
          </span>
        </Link>
      </header>

      <main className="max-w-xl mx-auto w-full px-4 pb-12 flex-1 space-y-6">
        
        {/* Confirmed Jumbotron */}
        <div className="bg-white rounded-3xl border border-slate-200/60 p-6 sm:p-8 shadow-xl text-center space-y-4">
          <div className="inline-flex h-14 w-14 bg-emerald-100 text-emerald-600 rounded-full items-center justify-center shadow-inner">
            <CheckCircle2 className="h-8 w-8 stroke-[2.5]" />
          </div>
          
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              Appointment Confirmed!
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              We've blocked your slot and sent alerts via WhatsApp
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 text-left border border-slate-100 space-y-3">
            <div className="flex gap-3">
              <Sparkles className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-extrabold text-slate-900 text-sm">{service.name}</h4>
                <p className="text-xs text-slate-500 mt-0.5">{profile.name} • {service.duration_minutes} mins</p>
              </div>
            </div>

            <div className="h-px bg-slate-200/50"></div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold text-slate-600">
              <div className="flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-slate-400" />
                <span>{formattedDate}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>{bookingTime12}</span>
              </div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                <span className="leading-tight">{profile.location}</span>
              </div>
            </div>
          </div>

          {/* Payment Status Summary */}
          {booking.amount_advance > 0 && (
            <div className="p-3 bg-orange-50/30 border border-orange-100 rounded-xl flex items-center justify-between text-xs font-bold text-orange-800">
              <span>Advance Paid: ₹{booking.amount_paid}</span>
              <span>Pending Fee: ₹{booking.amount_total - booking.amount_paid}</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <a
              href={getGoogleCalendarLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <CalendarIcon className="h-4 w-4" /> Add to Google Calendar
            </a>
            <Link
              href={`/${profile.username}`}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all border border-slate-200 flex items-center justify-center gap-1.5"
            >
              Done
            </Link>
          </div>
        </div>

        {/* WhatsApp Simulation Alerts Card */}
        <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-md space-y-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4 text-emerald-600" />
            WhatsApp Notification Triggers
          </h3>
          
          <div className="space-y-3">
            {/* Client Notification */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alert Sent to Client ({booking.client_name})</span>
              <div className="p-3.5 bg-emerald-50 text-slate-800 rounded-2xl border border-emerald-100 text-xs leading-relaxed font-semibold relative">
                {clientWhatsAppMsg}
                <span className="absolute bottom-1 right-2 text-[8px] text-emerald-600 font-bold">10:00 AM • Read ✓✓</span>
              </div>
            </div>

            {/* Professional Notification */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alert Sent to Professional ({profile.name})</span>
              <div className="p-3.5 bg-emerald-50 text-slate-800 rounded-2xl border border-emerald-100 text-xs leading-relaxed font-semibold relative">
                {professionalWhatsAppMsg}
                <span className="absolute bottom-1 right-2 text-[8px] text-emerald-600 font-bold">10:00 AM • Read ✓✓</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pro Portal Promotion */}
        <div className="bg-slate-900 text-white rounded-3xl p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h4 className="font-extrabold text-xs tracking-wider text-orange-400 uppercase">Are you a professional?</h4>
            <p className="text-[11px] text-slate-300 leading-normal">Set up your custom booking URL and calendar page with Slotly.</p>
          </div>
          <Link 
            href="/login" 
            className="px-3.5 py-2 bg-orange-600 hover:bg-orange-700 text-white text-[11px] font-bold rounded-lg shrink-0 flex items-center gap-1"
          >
            Sign Up <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </main>

      <footer className="py-6 text-center text-xs font-semibold text-slate-400">
        &copy; 2026 Slotly. All rights reserved.
      </footer>
    </div>
  );
}

export default function BookingConfirmedPage({ params }: ConfirmedPageProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-650 border-t-transparent"></div>
      </div>
    }>
      <BookingConfirmedInner params={params} />
    </Suspense>
  );
}
