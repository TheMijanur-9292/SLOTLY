"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useMockData } from "@/context/MockDataContext";
import { Check, ArrowRight, ShieldCheck, HelpCircle, AlertCircle } from "lucide-react";

export default function PricingComparisonPage() {
  const { profile, updateProfile } = useMockData();
  const [successUpgrade, setSuccessUpgrade] = useState(false);

  const handleUpgrade = () => {
    updateProfile({ plan: "pro" });
    setSuccessUpgrade(true);
    setTimeout(() => setSuccessUpgrade(false), 3000);
  };

  const freeFeatures = [
    { name: "Public booking page" },
    { name: "Up to 3 active services" },
    { name: "Up to 20 bookings per month" },
    { name: "30 WhatsApp alerts / month" },
    { name: "Standard customer support" }
  ];

  const proFeatures = [
    { name: "Everything in Free" },
    { name: "Unlimited services & bookings" },
    { name: "Unlimited WhatsApp notifications" },
    { name: "Advance payment collection (Razorpay)" },
    { name: "Automatic reminders (24h + 1h alerts)" },
    { name: "Custom booking page brand colors" },
    { name: "Remove 'Powered by Slotly' badge" },
    { name: "Priority support (WhatsApp / Phone)" }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Brand Header */}
      <header className="border-b border-slate-200/50 bg-white sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1.5">
            <div className="h-7 w-7 rounded bg-orange-600 flex items-center justify-center">
              <span className="text-white font-black text-sm">S</span>
            </div>
            <span className="font-extrabold text-sm tracking-tight text-slate-900">
              SLOTLY
            </span>
          </Link>
          <Link 
            href="/dashboard" 
            className="text-xs font-bold text-slate-650 hover:text-orange-600 transition-colors"
          >
            Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Pricing Section */}
      <main className="max-w-4xl mx-auto w-full px-4 py-12 flex-1 space-y-12">
        
        {/* Title */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight sm:text-4xl">
            Choose the plan that fits your growth
          </h1>
          <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
            Start free and upgrade to Pro as your client base expands. Simple pricing, no hidden setup fees.
          </p>
        </div>

        {successUpgrade && (
          <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-2xl text-xs font-bold flex items-center gap-2 max-w-xl mx-auto">
            <Check className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
            Plan upgraded to PRO successfully! Features are now unlocked on your dashboard.
          </div>
        )}

        {/* Pricing Cards Grid */}
        <div className="grid md:grid-cols-2 gap-8 items-start max-w-3xl mx-auto">
          
          {/* Free Plan */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-slate-400 uppercase tracking-widest">Free Plan</h3>
              <div className="flex items-baseline">
                <span className="text-4xl font-black text-slate-950">₹0</span>
                <span className="text-xs text-slate-500 font-bold ml-1">/ forever</span>
              </div>
              <p className="text-xs text-slate-500 leading-normal">
                Perfect for part-time tutors, freelancers, or just getting started.
              </p>
            </div>

            <div className="h-px bg-slate-100"></div>

            <ul className="space-y-3 text-xs font-semibold text-slate-600">
              {freeFeatures.map((feat) => (
                <li key={feat.name} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-orange-500 shrink-0" />
                  <span>{feat.name}</span>
                </li>
              ))}
            </ul>

            <Link
              href="/dashboard"
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all text-center block border border-slate-200"
            >
              {profile.plan === "free" ? "Active Plan" : "Downgrade to Free (Demo)"}
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="bg-white border-2 border-orange-500 rounded-3xl p-6 sm:p-8 shadow-lg shadow-orange-100 space-y-6 relative">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-orange-600 text-white text-[9px] font-black uppercase px-4 py-1 rounded-full tracking-wider">
              Most Popular
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-extrabold text-orange-600 uppercase tracking-widest">Pro Plan</h3>
              <div className="flex items-baseline">
                <span className="text-4xl font-black text-slate-950">₹299</span>
                <span className="text-xs text-slate-500 font-bold ml-1">/ month</span>
              </div>
              <p className="text-xs text-slate-500 leading-normal">
                For established professionals who require payments and unlimited volume.
              </p>
            </div>

            <div className="h-px bg-slate-100"></div>

            <ul className="space-y-3 text-xs font-semibold text-slate-650">
              {proFeatures.map((feat) => (
                <li key={feat.name} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                  <span>{feat.name}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={handleUpgrade}
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white text-xs font-extrabold rounded-xl transition-all text-center shadow-md shadow-orange-100 flex items-center justify-center gap-1.5"
            >
              {profile.plan === "pro" ? "Active Pro Plan" : "Upgrade to Pro (Demo)"}
              {profile.plan !== "pro" && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>

        </div>

        {/* Transaction Fee Breakdown */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-xl mx-auto space-y-4 shadow-sm">
          <h3 className="font-extrabold text-slate-950 text-sm flex items-center gap-1.5">
            <ShieldCheck className="h-5 w-5 text-orange-600" />
            Transaction Fee Details
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            When you collect advance payments through Slotly, standard processing commissions apply:
          </p>
          <div className="grid grid-cols-2 gap-4 text-xs font-bold pt-2 border-t border-slate-150">
            <div>
              <p className="text-slate-400 text-[10px] uppercase">Slotly Commission</p>
              <p className="text-slate-950 text-base font-black mt-0.5">2.0%</p>
            </div>
            <div>
              <p className="text-slate-400 text-[10px] uppercase">Razorpay Gateway Fee</p>
              <p className="text-slate-950 text-base font-black mt-0.5">~2.0%</p>
            </div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl text-[10px] font-semibold text-slate-400 flex items-start gap-1.5">
            <AlertCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            Example: If a client pays ₹500 advance for your consultation, you will receive approximately ₹480 deposited directly into your bank account.
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs font-semibold text-slate-400">
        &copy; 2026 Slotly. Simple scheduling.
      </footer>
    </div>
  );
}
