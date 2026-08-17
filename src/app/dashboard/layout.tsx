"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMockData } from "@/context/MockDataContext";
import { 
  LayoutDashboard, 
  CalendarDays, 
  ClipboardList, 
  Clock, 
  Settings, 
  ExternalLink,
  ChevronRight
} from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { profile } = useMockData();

  const navigation = [
    { name: "Overview", href: "/dashboard", icon: LayoutDashboard },
    { name: "Bookings", href: "/dashboard/bookings", icon: ClipboardList },
    { name: "Services", href: "/dashboard/services", icon: CalendarDays },
    { name: "Availability", href: "/dashboard/availability", icon: Clock },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row pb-16 md:pb-0">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 text-slate-350 border-r border-slate-800 shrink-0 sticky top-0 h-screen justify-between py-6 px-4">
        <div className="space-y-8">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 px-2">
            <div className="h-8 w-8 rounded-xl bg-orange-600 flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">S</span>
            </div>
            <span className="font-extrabold text-base tracking-tight text-white">
              SLOTLY
            </span>
            <span className="text-[9px] font-black text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700/50">PRO</span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive 
                      ? "bg-orange-600 text-white shadow-md shadow-orange-900/10" 
                      : "hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <item.icon className="h-4.5 w-4.5" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Professional Profile details & View Link */}
        <div className="space-y-4 border-t border-slate-800 pt-6 px-2">
          <div className="flex items-center gap-3">
            <img
              src={profile.photo_url}
              alt={profile.name}
              className="h-10 w-10 rounded-xl object-cover ring-2 ring-slate-800"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-white truncate">{profile.name}</p>
              <p className="text-[10px] text-slate-500 truncate">@{profile.username}</p>
            </div>
          </div>

          <a
            href={`/${profile.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between w-full py-2 px-3 bg-slate-800/60 hover:bg-slate-800 rounded-xl text-[10px] font-bold text-slate-300 hover:text-white transition-all group"
          >
            <span className="flex items-center gap-1.5"><ExternalLink className="h-3.5 w-3.5" /> View Public Page</span>
            <ChevronRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </a>
        </div>
      </aside>

      {/* Floating Bottom Nav Bar for Mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-slate-900 text-slate-400 border-t border-slate-800 z-50 flex justify-around py-2 px-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
                isActive 
                  ? "text-orange-500 font-extrabold" 
                  : "hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[9px] font-bold tracking-tight">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header Banner */}
        <header className="md:hidden bg-slate-900 text-white h-14 flex items-center justify-between px-4 border-b border-slate-800 sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-orange-600 flex items-center justify-center">
              <span className="text-white font-extrabold text-sm">S</span>
            </div>
            <span className="font-extrabold text-sm tracking-tight">SLOTLY</span>
          </div>
          <a
            href={`/${profile.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-[10px] font-bold text-slate-200 flex items-center gap-1 border border-slate-700/50"
          >
            Public Site <ExternalLink className="h-3 w-3" />
          </a>
        </header>

        {/* Page Inner Container */}
        <div className="flex-grow p-4 sm:p-6 md:p-8 max-w-5xl w-full mx-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
