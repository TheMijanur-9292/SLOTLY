"use client";

import React, { useState } from "react";
import { useMockData, Service } from "@/context/MockDataContext";
import { 
  CalendarDays, 
  Plus, 
  Clock, 
  IndianRupee, 
  Check, 
  X, 
  ToggleLeft, 
  ToggleRight,
  Edit3,
  HelpCircle,
  Percent
} from "lucide-react";

export default function ServicesManagementPage() {
  const { services, addService, updateService, toggleServiceActive } = useMockData();

  // Modal control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState(30);
  const [price, setPrice] = useState("");
  const [advancePercent, setAdvancePercent] = useState(0);
  const [bufferTime, setBufferTime] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const openAddModal = () => {
    setEditingService(null);
    setName("");
    setDescription("");
    setDuration(30);
    setPrice("");
    setAdvancePercent(0);
    setBufferTime(0);
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (s: Service) => {
    setEditingService(s);
    setName(s.name);
    setDescription(s.description);
    setDuration(s.duration_minutes);
    setPrice(s.price.toString());
    setAdvancePercent(s.advance_percent);
    setBufferTime(s.buffer_minutes);
    setIsActive(s.is_active);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !price) return;

    const serviceData = {
      name: name,
      description: description,
      duration_minutes: Number(duration),
      price: Number(price),
      advance_percent: Number(advancePercent),
      buffer_minutes: Number(bufferTime),
      is_active: isActive,
    };

    if (editingService) {
      updateService(editingService.id, serviceData);
    } else {
      addService(serviceData);
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">My Services</h1>
          <p className="text-xs text-slate-500">Configure appointment types, pricing structures, and buffers.</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs rounded-xl shadow-md shadow-orange-100 flex items-center justify-center gap-1.5 self-start sm:self-center transition-all"
        >
          <Plus className="h-4.5 w-4.5" /> Add New Service
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {services.map((service) => (
          <div 
            key={service.id} 
            className={`bg-white border rounded-3xl p-6 shadow-xs flex flex-col justify-between gap-6 transition-all ${
              service.is_active ? "border-slate-200" : "border-slate-200/50 opacity-60"
            }`}
          >
            <div className="space-y-3">
              {/* Card Title & Toggle Switch */}
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base leading-snug">
                    {service.name}
                  </h3>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mt-1">
                    {service.is_active ? "Active & Bookable" : "Deactivated"}
                  </span>
                </div>
                
                <button 
                  onClick={() => toggleServiceActive(service.id)}
                  className="text-slate-400 hover:text-slate-650 transition-colors"
                >
                  {service.is_active ? (
                    <ToggleRight className="h-8 w-8 text-orange-600" />
                  ) : (
                    <ToggleLeft className="h-8 w-8 text-slate-300" />
                  )}
                </button>
              </div>

              <p className="text-xs text-slate-500 leading-relaxed">
                {service.description || "No description provided."}
              </p>

              {/* Service Config metadata */}
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-bold text-slate-600 border-t border-slate-100">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {service.duration_minutes} mins
                </span>
                <span className="flex items-center gap-1">
                  <IndianRupee className="h-4 w-4 text-slate-400" />
                  ₹{service.price}
                </span>
                {service.buffer_minutes > 0 && (
                  <span className="text-[10px] text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md font-bold">
                    +{service.buffer_minutes}m Buffer
                  </span>
                )}
                {service.advance_percent > 0 && (
                  <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md font-bold">
                    {service.advance_percent}% Upfront
                  </span>
                )}
              </div>
            </div>

            {/* Edit Trigger */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => openEditModal(service)}
                className="px-4 py-2 border border-slate-200/60 text-slate-700 font-bold text-xs rounded-xl bg-slate-50 hover:bg-slate-100 transition-all flex items-center gap-1"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-250 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 my-8">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-extrabold text-slate-900 text-lg">
                  {editingService ? "Edit Service" : "Add Service"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Define booking rules for this service.</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-slate-100 rounded-full text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">Service Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1-hour Math Tutoring Session"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                />
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">Description (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Covers syllabus details, consultation outline, or guidelines..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-medium"
                />
              </div>

              {/* Dual inputs: Duration & Price */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">Duration (Mins)</label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  >
                    {[15, 30, 45, 60, 90, 120].map((t) => (
                      <option key={t} value={t}>{t} minutes</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">Price (INR)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-450 text-xs font-bold">₹</span>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="500"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full pl-7 pr-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* Dual inputs: Buffer & Advance % */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">Buffer Time</label>
                  <select
                    value={bufferTime}
                    onChange={(e) => setBufferTime(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  >
                    <option value={0}>0 minutes</option>
                    <option value={10}>10 minutes</option>
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 block">Advance Required</label>
                  <select
                    value={advancePercent}
                    onChange={(e) => setAdvancePercent(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950 font-bold"
                  >
                    <option value={0}>0% (Pay later)</option>
                    <option value={25}>25% upfront</option>
                    <option value={50}>50% upfront</option>
                    <option value={100}>100% upfront</option>
                  </select>
                </div>
              </div>

              {/* Toggle Active status */}
              <div className="flex items-center justify-between py-2 border-y border-slate-100">
                <div>
                  <span className="text-xs font-bold text-slate-700 block">Service Active Status</span>
                  <span className="text-[10px] text-slate-400 block">Deactivated services are hidden from booking lists.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsActive(!isActive)}
                  className="text-slate-400"
                >
                  {isActive ? (
                    <ToggleRight className="h-8 w-8 text-orange-600" />
                  ) : (
                    <ToggleLeft className="h-8 w-8 text-slate-350" />
                  )}
                </button>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 py-3 border border-slate-200 text-slate-600 font-bold text-xs rounded-xl bg-slate-50 hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all"
                >
                  {editingService ? "Save Changes" : "Create Service"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
