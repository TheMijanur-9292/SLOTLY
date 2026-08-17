"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useMockData } from "@/context/MockDataContext";
import { Phone, Lock, UserCheck, ArrowRight, Smartphone, AlertCircle } from "lucide-react";

export default function ProfessionalLoginPage() {
  const router = useRouter();
  const { profile, updateProfile } = useMockData();

  // Login steps: "phone" -> "otp" -> "username-setup" -> redirect
  const [step, setStep] = useState<"phone" | "otp" | "setup">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [usernameInput, setUsernameInput] = useState(profile.username);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSetupSaving, setIsSetupSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) {
      setErrorMessage("Please enter a valid 10-digit phone number.");
      return;
    }
    setErrorMessage("");
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setStep("otp");
    }, 1200);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      setErrorMessage("Enter the 6-digit OTP code sent to your phone.");
      return;
    }
    setErrorMessage("");
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      // If profile username is already configured, direct to dashboard
      // Otherwise, let them set up their username
      if (profile.username && profile.username !== "temp") {
        router.push("/dashboard");
      } else {
        setStep("setup");
      }
    }, 1200);
  };

  const handleSetupUsername = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUsername = usernameInput.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    if (cleanUsername.length < 3) {
      setErrorMessage("Username must be at least 3 characters and alphanumeric.");
      return;
    }
    setErrorMessage("");
    setIsSetupSaving(true);
    setTimeout(() => {
      setIsSetupSaving(false);
      updateProfile({ username: cleanUsername });
      router.push("/dashboard");
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Upper Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="h-10 w-10 rounded-2xl bg-orange-600 flex items-center justify-center shadow-lg shadow-orange-200">
            <span className="text-white font-black text-xl">S</span>
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-slate-950">
            SLOTLY
          </span>
        </Link>
        <p className="mt-2 text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Professional Hub
        </p>
      </div>

      {/* Main card */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 border border-slate-200/60 rounded-3xl shadow-xl shadow-slate-100 sm:px-10">
          
          {step === "phone" && (
            <form onSubmit={handleSendOtp} className="space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-950 leading-tight">Welcome to Slotly</h2>
                <p className="text-xs text-slate-500 mt-1 leading-normal">Enter your mobile number to sign in or create an account via OTP code.</p>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errorMessage}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Indian Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 font-bold text-sm">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    placeholder="98300 98300"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-extrabold text-sm rounded-xl transition-all shadow-md shadow-orange-100 flex items-center justify-center gap-1.5"
              >
                {isVerifying ? "Requesting OTP..." : "Get OTP Code"}
                {!isVerifying && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          )}

          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-950 leading-tight">Enter verification code</h2>
                <p className="text-xs text-slate-500 mt-1 leading-normal">A 6-digit OTP code has been sent to +91 {phone}. Enter it below.</p>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errorMessage}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">6-Digit OTP</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400"><Lock className="h-4 w-4" /></span>
                  <input
                    type="text"
                    required
                    pattern="[0-9]{6}"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm tracking-[0.25em] text-center font-black focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950"
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] font-semibold text-slate-400 mt-1">
                  <span>Didn't receive code?</span>
                  <button type="button" onClick={() => setStep("phone")} className="text-orange-600 hover:underline">Change Number</button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-extrabold text-sm rounded-xl transition-all shadow-md shadow-orange-100 flex items-center justify-center gap-1.5"
              >
                {isVerifying ? "Verifying..." : "Verify & Sign In"}
                {!isVerifying && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          )}

          {step === "setup" && (
            <form onSubmit={handleSetupUsername} className="space-y-6">
              <div>
                <h2 className="text-lg font-black text-slate-950 leading-tight">Claim your booking URL</h2>
                <p className="text-xs text-slate-500 mt-1 leading-normal">Choose your unique handle. Clients will visit this link to book appointments with you.</p>
              </div>

              {errorMessage && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errorMessage}
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600">Booking URL Username</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 font-bold text-sm bg-slate-100 px-3 rounded-l-xl border-r border-slate-200">
                    slotly.in/
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="drpriya"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))}
                    className="w-full pl-[5.5rem] pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 focus:bg-white transition-all font-bold text-slate-950"
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 mt-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-500" /> Username is available. You can change this later in settings.
                </span>
              </div>

              <button
                type="submit"
                disabled={isSetupSaving}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-extrabold text-sm rounded-xl transition-all shadow-md shadow-orange-100 flex items-center justify-center gap-1.5"
              >
                {isSetupSaving ? "Creating account..." : "Claim Page & Go to Dashboard"}
                {!isSetupSaving && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>
          )}

        </div>
      </div>

      <footer className="mt-12 text-center text-xs font-medium text-slate-400">
        Demo Login Sandbox. Enter any 10-digit number & any 6-digit OTP code to test.
      </footer>
    </div>
  );
}
