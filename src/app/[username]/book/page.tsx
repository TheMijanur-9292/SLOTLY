"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useMockData, Service, Booking } from "@/context/MockDataContext";
import { calculateAvailableSlots, CalculatedSlot } from "@/utils/slotCalculator";
import { 
  ArrowLeft, 
  Calendar as CalendarIcon, 
  Clock, 
  Check, 
  User, 
  Phone, 
  FileText, 
  IndianRupee, 
  CreditCard, 
  AlertCircle 
} from "lucide-react";
import { Suspense } from "react";

interface BookPageProps {
  params: Promise<{ username: string }>;
}

function BookingFlowInner({ params }: BookPageProps) {
  const resolvedParams = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, services, availability, blockedDates, bookings, createBooking, updateBookingStatus } = useMockData();

  const username = resolvedParams.username;
  const preSelectedServiceId = searchParams.get("serviceId");

  // State
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(""); // YYYY-MM-DD
  const [selectedSlot, setSelectedSlot] = useState<CalculatedSlot | null>(null);
  const [availableSlots, setAvailableSlots] = useState<CalculatedSlot[]>([]);
  
  // Client Form Details
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  
  // Payment Simulation
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Calendar Month Navigation
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // 0-indexed

  // Initialize selected service from URL if valid
  useEffect(() => {
    if (preSelectedServiceId) {
      const service = services.find(s => s.id === preSelectedServiceId && s.is_active);
      if (service) {
        setSelectedService(service);
        setStep(2); // Skip step 1 if service is preselected
      }
    }
  }, [preSelectedServiceId, services]);

  // Recalculate available slots when date or service changes
  useEffect(() => {
    if (selectedDate && selectedService) {
      const slots = calculateAvailableSlots(
        selectedDate,
        selectedService,
        availability,
        bookings,
        blockedDates
      );
      setAvailableSlots(slots);
      setSelectedSlot(null); // Reset selected slot
    }
  }, [selectedDate, selectedService, availability, bookings, blockedDates]);

  // Handle slot calculation and date eligibility
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 = Sun
  };

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const isDateSelectable = (year: number, month: number, day: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dateToCheck = new Date(year, month, day);
    
    // Past dates are not selectable
    if (dateToCheck < today) return false;

    const dateStr = `${year}-${(month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
    
    // Check if blocked date
    const isBlocked = blockedDates.some(b => b.blocked_date === dateStr);
    if (isBlocked) return false;

    // Check if working day
    const dayOfWeek = dateToCheck.getDay();
    if (!availability.working_days.includes(dayOfWeek)) return false;

    // Check if outside booking window (e.g. 30 days)
    const diffTime = dateToCheck.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays > availability.advance_booking_days) return false;

    return true;
  };

  const handleDateSelect = (day: number) => {
    const formattedDate = `${currentYear}-${(currentMonth + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
    setSelectedDate(formattedDate);
  };

  const handleNextStep = () => {
    if (step === 1 && selectedService) {
      setStep(2);
    } else if (step === 2 && selectedDate && selectedSlot) {
      setStep(3);
    } else if (step === 3 && clientName.trim() && clientPhone.trim()) {
      if (selectedService && selectedService.advance_percent > 0) {
        setStep(4);
      } else {
        handleFinalizeBooking("confirmed");
      }
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      // If service was preselected and we are in step 2, going back takes us to profile page
      if (step === 2 && preSelectedServiceId) {
        router.push(`/${username}`);
      } else {
        setStep(prev => prev - 1);
      }
    }
  };

  const handleFinalizeBooking = (status: Booking["status"]) => {
    if (!selectedService || !selectedSlot) return;

    const advancePercent = selectedService.advance_percent;
    const totalAmount = selectedService.price;
    const advanceAmount = Math.round((totalAmount * advancePercent) / 100);

    const bookingData = {
      service_id: selectedService.id,
      client_name: clientName,
      client_phone: clientPhone.startsWith("+91") ? clientPhone : `+91${clientPhone.replace(/\D/g, "")}`,
      client_notes: clientNotes,
      appointment_date: selectedDate,
      appointment_time: selectedSlot.time24,
      status: status,
      amount_total: totalAmount,
      amount_advance: advanceAmount,
      amount_paid: status === "confirmed" ? advanceAmount : 0,
      razorpay_order_id: status === "confirmed" && advanceAmount > 0 ? `order_rzp_${Date.now()}` : "",
      razorpay_payment_id: status === "confirmed" && advanceAmount > 0 ? `pay_rzp_${Date.now()}` : "",
      cancellation_reason: "",
      cancelled_by: null,
    };

    const newBooking = createBooking(bookingData);

    // Redirect to confirmed page
    router.push(`/${username}/book/confirmed?bookingId=${newBooking.id}`);
  };

  const simulatePayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setPaymentSuccess(true);
      setTimeout(() => {
        handleFinalizeBooking("confirmed");
      }, 1000);
    }, 2000);
  };

  // Month rendering constants
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const daysOfWeekLetters = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  // Calculate Advance payment details
  const totalAmount = selectedService?.price || 0;
  const advancePercent = selectedService?.advance_percent || 0;
  const advanceAmount = Math.round((totalAmount * advancePercent) / 100);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-200/60 bg-white sticky top-0 z-30">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button 
            onClick={handlePrevStep}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-extrabold text-slate-900 text-base leading-tight">
              Book Appointment
            </h1>
            <p className="text-xs text-slate-500">
              with {profile.name}
            </p>
          </div>
        </div>
      </header>

      {/* Step Indicators */}
      <div className="bg-white border-b border-slate-200/50 py-3">
        <div className="max-w-2xl mx-auto px-4 flex items-center justify-between text-xs font-bold text-slate-400">
          <span className={`${step >= 1 ? "text-orange-600" : ""} flex items-center gap-1`}>
            <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] ${step >= 1 ? "bg-orange-600 text-white" : "bg-slate-100"}`}>1</span>
            Service
          </span>
          <div className={`flex-1 h-0.5 mx-2 ${step >= 2 ? "bg-orange-200" : "bg-slate-100"}`}></div>
          <span className={`${step >= 2 ? "text-orange-600" : ""} flex items-center gap-1`}>
            <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] ${step >= 2 ? "bg-orange-600 text-white" : "bg-slate-100"}`}>2</span>
            Slot
          </span>
          <div className={`flex-1 h-0.5 mx-2 ${step >= 3 ? "bg-orange-200" : "bg-slate-100"}`}></div>
          <span className={`${step >= 3 ? "text-orange-600" : ""} flex items-center gap-1`}>
            <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] ${step >= 3 ? "bg-orange-600 text-white" : "bg-slate-100"}`}>3</span>
            Details
          </span>
          {selectedService && selectedService.advance_percent > 0 && (
            <>
              <div className={`flex-1 h-0.5 mx-2 ${step >= 4 ? "bg-orange-200" : "bg-slate-100"}`}></div>
              <span className={`${step >= 4 ? "text-orange-600" : ""} flex items-center gap-1`}>
                <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] ${step >= 4 ? "bg-orange-600 text-white" : "bg-slate-100"}`}>4</span>
                Pay
              </span>
            </>
          )}
        </div>
      </div>

      <main className="max-w-2xl mx-auto w-full px-4 py-8 flex-1 flex flex-col justify-between">
        
        {/* Step 1: Select Service */}
        {step === 1 && (
          <div className="space-y-4 flex-1">
            <h2 className="text-lg font-black text-slate-900">Select a Service</h2>
            <div className="space-y-3">
              {services.filter(s => s.is_active).map(s => (
                <button
                  key={s.id}
                  onClick={() => { setSelectedService(s); setStep(2); }}
                  className={`w-full text-left p-5 border rounded-2xl transition-all ${
                    selectedService?.id === s.id 
                      ? "border-orange-500 bg-orange-50/20 ring-2 ring-orange-500/10" 
                      : "border-slate-200 bg-white hover:border-slate-350"
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-extrabold text-slate-900 text-sm">{s.name}</h3>
                    <span className="font-black text-slate-800 text-sm shrink-0">₹{s.price}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-normal">{s.description}</p>
                  <div className="flex gap-4 text-xs font-bold text-slate-500 mt-3 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {s.duration_minutes} mins</span>
                    {s.advance_percent > 0 && (
                      <span className="text-orange-700 bg-orange-100/60 px-2 py-0.5 rounded text-[10px]">
                        {s.advance_percent}% Advance (₹{(s.price * s.advance_percent)/100})
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Date and Time selection */}
        {step === 2 && selectedService && (
          <div className="space-y-6 flex-1">
            {/* Service Summary Tag */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-between shadow-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Selected Service</span>
                <h3 className="font-extrabold text-slate-900 text-sm">{selectedService.name}</h3>
              </div>
              <div className="text-right shrink-0">
                <span className="font-black text-slate-900 text-sm">₹{selectedService.price}</span>
                <p className="text-[10px] text-slate-500">{selectedService.duration_minutes} mins</p>
              </div>
            </div>

            {/* Custom Interactive Calendar */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-slate-900 text-sm">
                  {monthNames[currentMonth]} {currentYear}
                </h3>
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={handlePrevMonth}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    &larr;
                  </button>
                  <button 
                    onClick={handleNextMonth}
                    className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    &rarr;
                  </button>
                </div>
              </div>

              {/* Days label */}
              <div className="grid grid-cols-7 text-center text-xs font-bold text-slate-400">
                {daysOfWeekLetters.map(day => (
                  <div key={day} className="py-1">{day}</div>
                ))}
              </div>

              {/* Grid of days */}
              <div className="grid grid-cols-7 text-center text-xs gap-y-1 font-semibold">
                {/* Empty spacer cells */}
                {Array.from({ length: firstDayIndex }).map((_, i) => (
                  <div key={`empty-${i}`} className="py-2"></div>
                ))}

                {/* Days numbers */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = `${currentYear}-${(currentMonth + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
                  const isSelectable = isDateSelectable(currentYear, currentMonth, day);
                  const isSelected = selectedDate === dateStr;

                  return (
                    <button
                      key={`day-${day}`}
                      disabled={!isSelectable}
                      onClick={() => handleDateSelect(day)}
                      className={`py-2 rounded-xl transition-all font-bold ${
                        isSelected 
                          ? "bg-orange-600 text-white shadow-md shadow-orange-100" 
                          : isSelectable 
                            ? "hover:bg-orange-50 text-slate-800 hover:text-orange-700" 
                            : "text-slate-200 cursor-not-allowed"
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slot Picker */}
            {selectedDate && (
              <div className="space-y-3">
                <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-orange-600" />
                  Available slots for {new Date(selectedDate).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                </h3>

                {availableSlots.length === 0 ? (
                  <div className="p-8 text-center bg-white border border-slate-200 rounded-2xl">
                    <p className="text-sm text-slate-400">No slots available on this day. Please pick another date.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.time24}
                        onClick={() => setSelectedSlot(slot)}
                        className={`py-3 px-2 border rounded-xl text-xs font-bold text-center transition-all ${
                          selectedSlot?.time24 === slot.time24
                            ? "border-orange-600 bg-orange-600 text-white shadow-md"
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
        )}

        {/* Step 3: Enter Details */}
        {step === 3 && selectedService && selectedSlot && (
          <div className="space-y-6 flex-1">
            <h2 className="text-lg font-black text-slate-900">Your Details</h2>
            
            {/* Booking Summary Box */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-xs">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Booking Summary</h3>
              <div className="space-y-2 text-sm text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-500">Service:</span>
                  <span className="font-bold text-slate-950">{selectedService.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Duration:</span>
                  <span className="font-bold text-slate-950">{selectedService.duration_minutes} mins</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date:</span>
                  <span className="font-bold text-slate-950">{new Date(selectedDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Time Slot:</span>
                  <span className="font-bold text-slate-950">{selectedSlot.time12}</span>
                </div>
                <div className="h-px bg-slate-100 my-2"></div>
                <div className="flex justify-between text-base font-black">
                  <span>Total Price:</span>
                  <span className="text-slate-950">₹{selectedService.price}</span>
                </div>
              </div>
            </div>

            {/* Input Form */}
            <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">Your Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><User className="h-4 w-4" /></span>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">WhatsApp Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400"><Phone className="h-4 w-4" /></span>
                  <input
                    type="tel"
                    required
                    placeholder="98765 43210 (without +91)"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950"
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1 mt-1">
                  <Check className="h-3 w-3 text-emerald-500" /> Used to send automated booking alerts and links via WhatsApp.
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block">Note for the Professional (Optional)</label>
                <div className="relative">
                  <span className="absolute top-3 left-3 text-slate-400"><FileText className="h-4 w-4" /></span>
                  <textarea
                    rows={3}
                    placeholder="Any specific requirement or medical history..."
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    className="w-full pl-9 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 focus:bg-white transition-all text-slate-950"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Razorpay Payment Simulation */}
        {step === 4 && selectedService && selectedSlot && (
          <div className="space-y-6 flex-1">
            <h2 className="text-lg font-black text-slate-900">Secure Advance Payment</h2>

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6">
              
              {/* Payment Math Breakdown */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Service Fee:</span>
                  <span className="text-sm font-bold text-slate-800">₹{totalAmount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-500">Advance Percentage:</span>
                  <span className="text-sm font-bold text-slate-800">{advancePercent}%</span>
                </div>
                <div className="h-px bg-slate-100"></div>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-base font-black text-slate-900">Amount to Pay Upfront:</span>
                    <p className="text-[10px] text-slate-400 mt-0.5">Remaining ₹{totalAmount - advanceAmount} paid after service</p>
                  </div>
                  <span className="text-xl font-black text-orange-600">₹{advanceAmount}</span>
                </div>
              </div>

              {/* Razorpay Simulator Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-blue-600 text-white text-[9px] font-bold px-3 py-1 rounded-bl-lg tracking-wider uppercase">
                  Razorpay Demo
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                    <CreditCard className="h-4.5 w-4.5 text-white" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-xs">Simulated Checkout Gateway</h4>
                    <p className="text-[9px] text-slate-500">Safe sandbox transaction simulation</p>
                  </div>
                </div>

                {isProcessingPayment ? (
                  <div className="py-6 flex flex-col items-center justify-center space-y-3">
                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
                    <span className="text-xs font-bold text-blue-700">Connecting to UPI/Netbanking bank API...</span>
                  </div>
                ) : paymentSuccess ? (
                  <div className="py-6 flex flex-col items-center justify-center space-y-2 bg-emerald-50 border border-emerald-100 rounded-xl">
                    <div className="h-10 w-10 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-100">
                      <Check className="h-6 w-6 stroke-[3]" />
                    </div>
                    <span className="text-xs font-bold text-emerald-800">Transaction Successful!</span>
                  </div>
                ) : (
                  <div className="space-y-3 pt-2">
                    <button
                      onClick={simulatePayment}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <IndianRupee className="h-4 w-4" /> Pay ₹{advanceAmount} via UPI / Card
                    </button>
                    <div className="flex items-center justify-center gap-1.5 text-[9px] text-slate-400 font-semibold">
                      <AlertCircle className="h-3 w-3" /> Clicking triggers a simulated payout response instantly.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer Actions */}
        {step < 4 && (
          <div className="pt-8 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={handlePrevStep}
              className="w-full sm:w-1/3 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl transition-all text-center border border-slate-200"
            >
              Back
            </button>
            <button
              disabled={
                (step === 1 && !selectedService) ||
                (step === 2 && (!selectedDate || !selectedSlot)) ||
                (step === 3 && (!clientName.trim() || !clientPhone.trim()))
              }
              onClick={handleNextStep}
              className="w-full sm:w-2/3 py-3.5 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-sm rounded-xl transition-all shadow-md shadow-orange-100 text-center"
            >
              {step === 3 && (!selectedService || selectedService.advance_percent === 0) 
                ? "Confirm Booking" 
                : "Proceed to Next Step"
              }
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function BookingFlowPage({ params }: BookPageProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-orange-650 border-t-transparent"></div>
      </div>
    }>
      <BookingFlowInner params={params} />
    </Suspense>
  );
}
