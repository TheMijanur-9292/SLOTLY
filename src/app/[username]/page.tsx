"use client";

import React from "react";
import Link from "next/link";
import { use } from "react";
import { useMockData } from "@/context/MockDataContext";
import { MapPin, Instagram, Phone, Clock, IndianRupee, ArrowRight, ShieldCheck } from "lucide-react";

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export default function PublicProfilePage({ params }: ProfilePageProps) {
  const resolvedParams = use(params);
  const { profile, services } = useMockData();

  // In a real app, we would query the backend by username.
  // In our mock sandbox, we show the main mock profile.
  // If the username matches or if they type any other slug, we show the mock dietitian but reflect their typed username if custom.
  const displayUsername = resolvedParams.username;
  const isMatch = profile.username.toLowerCase() === displayUsername.toLowerCase();
  
  const displayProfile = isMatch 
    ? profile 
    : { ...profile, username: displayUsername };

  const activeServices = services.filter(s => s.is_active);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Upper Brand Badge */}
      <header className="py-4 px-6 max-w-2xl mx-auto w-full flex items-center justify-between">
        <Link href="/" className="flex items-center gap-1.5 group">
          <div className="h-6 w-6 rounded bg-orange-600 flex items-center justify-center">
            <span className="text-white font-black text-xs">S</span>
          </div>
          <span className="font-extrabold text-xs tracking-wider text-slate-400 group-hover:text-orange-600 transition-colors">
            SLOTLY
          </span>
        </Link>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-200/50 px-2 py-0.5 rounded-full">
          Verified Professional
        </span>
      </header>

      {/* Main Profile Card */}
      <main className="max-w-2xl mx-auto w-full px-4 sm:px-6 pb-12 flex-1">
        <div className="bg-white rounded-3xl border border-slate-200/60 shadow-xl shadow-slate-100 overflow-hidden">
          
          {/* Card Accent Top Bar */}
          <div className="h-3 bg-gradient-to-r from-orange-500 to-amber-500"></div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Professional Info */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
              <img 
                src={displayProfile.photo_url} 
                alt={displayProfile.name}
                className="h-24 w-24 rounded-2xl object-cover ring-4 ring-orange-50 shadow-md"
              />
              <div className="space-y-1.5">
                <h1 className="text-2xl font-black text-slate-900 leading-tight">
                  {displayProfile.name}
                </h1>
                <p className="text-sm font-bold text-orange-600 tracking-wide uppercase">
                  {displayProfile.profession}
                </p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {displayProfile.location}
                  </span>
                  
                  {displayProfile.instagram_url && (
                    <a 
                      href={displayProfile.instagram_url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="inline-flex items-center gap-1 hover:text-orange-600 bg-slate-100 hover:bg-orange-50 px-2.5 py-1 rounded-full transition-all"
                    >
                      <Instagram className="h-3.5 w-3.5" />
                      @{displayProfile.username}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Bio Statement */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <p className="text-sm text-slate-600 leading-relaxed italic text-center sm:text-left">
                "{displayProfile.bio}"
              </p>
            </div>

            {/* Service Selection List */}
            <div className="space-y-4 pt-2">
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Choose a Service to Book
              </h2>

              {activeServices.length === 0 ? (
                <div className="py-8 text-center border border-dashed border-slate-200 rounded-2xl">
                  <p className="text-sm text-slate-400">No active services listed at the moment.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeServices.map((service) => (
                    <div 
                      key={service.id} 
                      className="p-5 bg-white border border-slate-200 rounded-2xl hover:border-orange-500 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-md">
                        <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                          {service.name}
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {service.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500 pt-1">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            {service.duration_minutes} mins
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-slate-800">
                            <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                            {service.price}
                          </span>
                          {service.advance_percent > 0 && (
                            <span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded-md text-[10px] font-bold">
                              Requires {service.advance_percent}% Advance
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="sm:self-center shrink-0">
                        <Link
                          href={{
                            pathname: `/${displayProfile.username}/book`,
                            query: { serviceId: service.id }
                          }}
                          className="w-full sm:w-auto px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-sm rounded-xl shadow-md shadow-orange-100 flex items-center justify-center gap-1 transition-all group"
                        >
                          Book Now
                          <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Powered by Banner */}
      <footer className="py-6 text-center text-xs font-medium text-slate-400 space-y-2">
        <div className="flex items-center justify-center gap-1 text-[10px]">
          <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
          Secure booking platform
        </div>
        <p>
          Powered by <Link href="/" className="font-extrabold text-orange-600 hover:underline">Slotly</Link>
        </p>
      </footer>
    </div>
  );
}
