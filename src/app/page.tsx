"use client";

import Link from "next/link";
import { useMockData } from "@/context/MockDataContext";
import { 
  Calendar, 
  Smartphone, 
  CheckCircle, 
  ArrowRight, 
  User, 
  Zap, 
  MessageSquare, 
  CreditCard 
} from "lucide-react";

export default function Home() {
  const { profile } = useMockData();

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Navigation Header */}
      <header className="border-b border-slate-100 sticky top-0 bg-white/85 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-orange-600 flex items-center justify-center shadow-md shadow-orange-200">
              <span className="text-white font-extrabold text-lg">S</span>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-950">
              SLOTLY
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
            <a href="#features" className="hover:text-orange-600 transition-colors">Features</a>
            <Link href="/pricing" className="hover:text-orange-600 transition-colors">Pricing</Link>
            <Link href={`/${profile.username}`} className="hover:text-orange-600 transition-colors">Demo Booking Page</Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link 
              href="/login" 
              className="text-sm font-semibold text-slate-700 hover:text-orange-600 transition-colors"
            >
              Sign In
            </Link>
            <Link 
              href="/login" 
              className="px-4 py-2 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl transition-all shadow-md shadow-orange-200 flex items-center gap-1.5"
            >
              Get Booking Page <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-20 md:pt-32 md:pb-28 overflow-hidden bg-gradient-to-b from-orange-50/50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid md:grid-cols-12 gap-12 items-center">
            <div className="md:col-span-7 space-y-6 text-center md:text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold">
                <Zap className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                Designed for Indian Local Professionals
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-none">
                Book me like you book a <span className="text-orange-600">restaurant.</span>
              </h1>
              <p className="text-lg text-slate-600 max-w-xl mx-auto md:mx-0 leading-relaxed">
                Give your clients a custom booking link. No app downloads. No client logins. Instant calendar checking and real-time WhatsApp confirmations.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4">
                <Link 
                  href="/login" 
                  className="w-full sm:w-auto px-8 py-4 text-base font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-2xl shadow-lg shadow-orange-200 transition-all text-center"
                >
                  Create Your Page (Free)
                </Link>
                <Link 
                  href={`/${profile.username}`} 
                  className="w-full sm:w-auto px-8 py-4 text-base font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all text-center flex items-center justify-center gap-2 border border-slate-200/60"
                >
                  <User className="h-4 w-4 text-slate-500" />
                  View Demo Client Page
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-6 gap-y-3 pt-4 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-emerald-500" /> No Credit Card Required</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-emerald-500" /> Pre-seeded with Kolkata Demo Profile</span>
                <span className="flex items-center gap-1.5"><CheckCircle className="h-4 w-4 text-emerald-500" /> 1-min Booking Flow</span>
              </div>
            </div>

            <div className="md:col-span-5 relative">
              <div className="relative mx-auto max-w-[320px] aspect-[9/18.5] bg-slate-950 rounded-[40px] shadow-2xl border-[8px] border-slate-900 overflow-hidden">
                {/* Speaker pill */}
                <div className="absolute top-3 left-1/2 -translate-x-1/2 h-4 w-28 bg-slate-900 rounded-full z-20 flex items-center justify-center">
                  <div className="h-1 w-10 bg-slate-800 rounded-full"></div>
                </div>

                {/* Inner Mock Screen - Public Profile demo */}
                <div className="absolute inset-0 bg-slate-50 p-4 pt-10 overflow-y-auto select-none no-scrollbar flex flex-col justify-between">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex flex-col items-center text-center space-y-1">
                      <img 
                        src={profile.photo_url} 
                        className="h-16 w-16 rounded-full ring-2 ring-orange-500/10 object-cover shadow-sm"
                        alt="Profile Pic" 
                      />
                      <h3 className="font-extrabold text-sm text-slate-900 leading-tight">{profile.name}</h3>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{profile.profession}</p>
                      <span className="text-[10px] text-slate-400 font-medium bg-slate-100 px-2 py-0.5 rounded-full">{profile.location}</span>
                    </div>

                    {/* Bio */}
                    <p className="text-[10px] text-slate-600 text-center leading-normal">
                      "Clinical nutritionist helping you achieve a healthier lifestyle..."
                    </p>

                    {/* Services */}
                    <div className="space-y-2">
                      <p className="text-[9px] font-bold text-slate-800 uppercase tracking-wider">Services</p>
                      <div className="p-2.5 bg-white border border-slate-100 rounded-xl flex items-center justify-between shadow-xs">
                        <div>
                          <p className="font-bold text-[10px] text-slate-900">Diet Consultation</p>
                          <p className="text-[8px] text-slate-400">45 mins • ₹800</p>
                        </div>
                        <span className="text-[8px] font-extrabold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg">Book</span>
                      </div>
                      <div className="p-2.5 bg-white border border-slate-100 rounded-xl flex items-center justify-between shadow-xs opacity-80">
                        <div>
                          <p className="font-bold text-[10px] text-slate-900">Follow-up Session</p>
                          <p className="text-[8px] text-slate-400">30 mins • ₹400</p>
                        </div>
                        <span className="text-[8px] font-extrabold text-orange-600 bg-orange-50 px-2 py-1 rounded-lg">Book</span>
                      </div>
                    </div>
                  </div>

                  {/* Powered Badge */}
                  <div className="py-2 text-center">
                    <span className="text-[8px] font-bold text-slate-400">Powered by <span className="text-orange-600 font-extrabold">Slotly</span></span>
                  </div>
                </div>
              </div>

              {/* Decorative accent */}
              <div className="absolute -z-10 -right-6 -bottom-6 w-72 h-72 rounded-full bg-orange-100 blur-3xl opacity-60"></div>
              <div className="absolute -z-10 -left-6 -top-6 w-72 h-72 rounded-full bg-amber-100 blur-3xl opacity-60"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Grid */}
      <section className="py-12 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">
            Instant Sandbox Access
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link 
              href={`/${profile.username}`}
              className="p-6 bg-white border border-slate-200/50 hover:border-orange-500 rounded-2xl hover:shadow-lg transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 mb-4 group-hover:scale-110 transition-transform">
                <User className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                1. Booking Page <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all text-orange-600" />
              </h3>
              <p className="text-xs text-slate-500 leading-normal">
                Visit the public calendar page that clients see at <strong>/{profile.username}</strong>
              </p>
            </Link>

            <Link 
              href={`/${profile.username}/book`}
              className="p-6 bg-white border border-slate-200/50 hover:border-orange-500 rounded-2xl hover:shadow-lg transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 mb-4 group-hover:scale-110 transition-transform">
                <Calendar className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                2. Booking Flow <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all text-orange-600" />
              </h3>
              <p className="text-xs text-slate-500 leading-normal">
                Test the client booking steps: picking a date, picking a slot, and mock payments.
              </p>
            </Link>

            <Link 
              href="/dashboard"
              className="p-6 bg-white border border-slate-200/50 hover:border-orange-500 rounded-2xl hover:shadow-lg transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 mb-4 group-hover:scale-110 transition-transform">
                <Smartphone className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                3. Pro Dashboard <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all text-orange-600" />
              </h3>
              <p className="text-xs text-slate-500 leading-normal">
                Manage bookings, update schedule availability, edit services, and review client data.
              </p>
            </Link>

            <Link 
              href="/pricing"
              className="p-6 bg-white border border-slate-200/50 hover:border-orange-500 rounded-2xl hover:shadow-lg transition-all group"
            >
              <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 mb-4 group-hover:scale-110 transition-transform">
                <CreditCard className="h-5 w-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                4. Pricing Page <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all text-orange-600" />
              </h3>
              <p className="text-xs text-slate-500 leading-normal">
                Review the Monetization structure: Free vs Pro comparison and transaction fees.
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Breakdown Section */}
      <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">
            Why Indian professionals choose Slotly
          </h2>
          <p className="text-base text-slate-500 leading-relaxed">
            Standard calendar platforms are built for corporate enterprise meetings. Slotly is customized from the ground up for the Indian local service ecosystem.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="p-8 rounded-3xl bg-slate-50 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">Automatic WhatsApp Alerts</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every booking, confirmation, reminder, and payment trigger shoots an automated WhatsApp message to both client and professional. Prevents no-shows completely.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-orange-100 text-orange-800 flex items-center justify-center">
              <Smartphone className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">Zero Client Friction</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Clients drop off instantly when asked to download apps or sign up. Slotly bookings require only a Name and WhatsApp number to secure a slot in 4 taps.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-slate-50 space-y-4">
            <div className="h-12 w-12 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center">
              <CreditCard className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">Advance Payment Collection</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Accept advance booking percentages (25%, 50%, or 100%) through integrated Razorpay UPI, cards, and Netbanking. If payment fails within 15 minutes, the slot is automatically released.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-slate-950 text-slate-400 py-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-orange-600 flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">S</span>
            </div>
            <span className="font-extrabold text-base tracking-tight text-white">SLOTLY</span>
          </div>
          <p className="text-xs text-slate-500">
            &copy; 2026 Slotly. Built for local professionals in Kolkata & India.
          </p>
        </div>
      </footer>
    </div>
  );
}
