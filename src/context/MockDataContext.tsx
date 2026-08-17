"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface ProfessionalProfile {
  id: string;
  phone: string;
  name: string;
  username: string;
  profession: string;
  bio: string;
  photo_url: string;
  location: string;
  instagram_url: string;
  whatsapp_number: string;
  razorpay_account_id: string;
  plan: "free" | "pro";
  plan_expires_at: string | null;
  created_at: string;
}

export interface Service {
  id: string;
  professional_id: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  advance_percent: number; // 0, 25, 50, 100
  buffer_minutes: number;
  is_active: boolean;
  created_at: string;
}

export interface AvailabilitySettings {
  working_days: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  start_time: string; // "09:00"
  end_time: string; // "18:00"
  break_start: string | null; // "13:00"
  break_end: string | null; // "14:00"
  max_bookings_per_day: number;
  advance_booking_days: number;
  min_notice_hours: number;
}

export interface BlockedDate {
  id: string;
  blocked_date: string; // "YYYY-MM-DD"
  reason: string;
}

export interface Booking {
  id: string;
  professional_id: string;
  service_id: string;
  client_name: string;
  client_phone: string;
  client_notes: string;
  appointment_date: string; // "YYYY-MM-DD"
  appointment_time: string; // "HH:MM" (24h format)
  end_time: string; // "HH:MM" (24h format)
  status: "pending_payment" | "confirmed" | "completed" | "cancelled" | "no_show";
  amount_total: number;
  amount_advance: number;
  amount_paid: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  cancellation_reason: string;
  cancelled_by: "professional" | "client" | "system" | null;
  created_at: string;
}

interface MockDataContextType {
  profile: ProfessionalProfile;
  services: Service[];
  availability: AvailabilitySettings;
  blockedDates: BlockedDate[];
  bookings: Booking[];
  updateProfile: (updates: Partial<ProfessionalProfile>) => void;
  addService: (service: Omit<Service, "id" | "professional_id" | "created_at">) => void;
  updateService: (id: string, updates: Partial<Service>) => void;
  toggleServiceActive: (id: string) => void;
  updateAvailability: (updates: Partial<AvailabilitySettings>) => void;
  addBlockedDate: (date: string, reason: string) => void;
  removeBlockedDate: (id: string) => void;
  createBooking: (booking: Omit<Booking, "id" | "professional_id" | "created_at" | "end_time">) => Booking;
  updateBookingStatus: (id: string, status: Booking["status"], cancellationReason?: string, cancelledBy?: Booking["cancelled_by"]) => void;
  rescheduleBooking: (id: string, date: string, time: string, endTime: string) => void;
}

const DEFAULT_PROFILE: ProfessionalProfile = {
  id: "prof-1",
  phone: "+919830098300",
  name: "Dr. Priya Sen",
  username: "drpriya",
  profession: "Clinical Dietitian & Nutritionist",
  bio: "Clinical nutritionist helping you achieve a healthier lifestyle. Specialized in weight management, diabetic diets, and holistic wellness. Over 8+ years of experience in Kolkata.",
  photo_url: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=300&h=300&fit=crop",
  location: "Salt Lake, Sector V, Kolkata",
  instagram_url: "https://instagram.com/drpriya_nutrition",
  whatsapp_number: "+919830098300",
  razorpay_account_id: "acc_pay_12345slotly",
  plan: "free",
  plan_expires_at: null,
  created_at: new Date().toISOString(),
};

const DEFAULT_SERVICES: Service[] = [
  {
    id: "ser-1",
    professional_id: "prof-1",
    name: "Initial Diet Consultation",
    description: "Detailed analysis of your dietary habits, health history, lifestyle assessment, and goal setting.",
    duration_minutes: 45,
    price: 800,
    advance_percent: 50, // 50% advance = ₹400
    buffer_minutes: 15,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "ser-2",
    professional_id: "prof-1",
    name: "Follow-up Session",
    description: "Weekly progress check, diet adjustment, and resolving any challenges you faced.",
    duration_minutes: 30,
    price: 400,
    advance_percent: 0,
    buffer_minutes: 10,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "ser-3",
    professional_id: "prof-1",
    name: "1-Month Comprehensive Plan",
    description: "4 personalized diet charts (delivered weekly), 24/7 WhatsApp chat support, and 4 audio check-ins.",
    duration_minutes: 60,
    price: 3500,
    advance_percent: 100, // Pay full upfront
    buffer_minutes: 15,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

const DEFAULT_AVAILABILITY: AvailabilitySettings = {
  working_days: [1, 2, 3, 4, 5, 6], // Mon - Sat
  start_time: "09:00",
  end_time: "18:00",
  break_start: "13:00",
  break_end: "14:00",
  max_bookings_per_day: 10,
  advance_booking_days: 30,
  min_notice_hours: 2,
};

// Helper to get dates relative to today
const getRelativeDateString = (offsetDays: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split("T")[0];
};

const DEFAULT_BLOCKED_DATES: BlockedDate[] = [
  {
    id: "block-1",
    blocked_date: getRelativeDateString(3), // 3 days from now
    reason: "Going out of town for medical conference",
  }
];

const DEFAULT_BOOKINGS: Booking[] = [
  {
    id: "bk-1",
    professional_id: "prof-1",
    service_id: "ser-1",
    client_name: "Ayan Mukhopadhyay",
    client_phone: "+919876543210",
    client_notes: "Looking to manage high cholesterol and lose about 5 kgs in 2 months.",
    appointment_date: getRelativeDateString(0), // Today
    appointment_time: "10:00",
    end_time: "10:45",
    status: "confirmed",
    amount_total: 800,
    amount_advance: 400,
    amount_paid: 400,
    razorpay_order_id: "order_bk1_1",
    razorpay_payment_id: "pay_bk1_1",
    cancellation_reason: "",
    cancelled_by: null,
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: "bk-2",
    professional_id: "prof-1",
    service_id: "ser-2",
    client_name: "Sneha Chatterjee",
    client_phone: "+919001122334",
    client_notes: "Follow up review of the week 2 diet plan.",
    appointment_date: getRelativeDateString(0), // Today
    appointment_time: "11:30",
    end_time: "12:00",
    status: "confirmed",
    amount_total: 400,
    amount_advance: 0,
    amount_paid: 0,
    razorpay_order_id: "",
    razorpay_payment_id: "",
    cancellation_reason: "",
    cancelled_by: null,
    created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: "bk-3",
    professional_id: "prof-1",
    service_id: "ser-3",
    client_name: "Rajesh Sharma",
    client_phone: "+918888877777",
    client_notes: "Diabetic diet planning. Has history of high HbA1c.",
    appointment_date: getRelativeDateString(0), // Today
    appointment_time: "15:00",
    end_time: "16:00",
    status: "pending_payment",
    amount_total: 3500,
    amount_advance: 3500,
    amount_paid: 0,
    razorpay_order_id: "order_bk3_1",
    razorpay_payment_id: "",
    cancellation_reason: "",
    cancelled_by: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "bk-4",
    professional_id: "prof-1",
    service_id: "ser-1",
    client_name: "Ananya Das",
    client_phone: "+917777766666",
    client_notes: "Need gluten-free alternatives recommendations.",
    appointment_date: getRelativeDateString(1), // Tomorrow
    appointment_time: "10:00",
    end_time: "10:45",
    status: "confirmed",
    amount_total: 800,
    amount_advance: 400,
    amount_paid: 400,
    razorpay_order_id: "order_bk4_1",
    razorpay_payment_id: "pay_bk4_1",
    cancellation_reason: "",
    cancelled_by: null,
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: "bk-5",
    professional_id: "prof-1",
    service_id: "ser-2",
    client_name: "Amit Patel",
    client_phone: "+919999911111",
    client_notes: "Weight gain routine review.",
    appointment_date: getRelativeDateString(2), // Day after tomorrow
    appointment_time: "14:00",
    end_time: "14:30",
    status: "cancelled",
    amount_total: 400,
    amount_advance: 0,
    amount_paid: 0,
    razorpay_order_id: "",
    razorpay_payment_id: "",
    cancellation_reason: "Personal emergency at work.",
    cancelled_by: "client",
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
  }
];

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

export const MockDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<ProfessionalProfile>(DEFAULT_PROFILE);
  const [services, setServices] = useState<Service[]>(DEFAULT_SERVICES);
  const [availability, setAvailability] = useState<AvailabilitySettings>(DEFAULT_AVAILABILITY);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(DEFAULT_BLOCKED_DATES);
  const [bookings, setBookings] = useState<Booking[]>(DEFAULT_BOOKINGS);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedProfile = localStorage.getItem("slotly_profile");
      const storedServices = localStorage.getItem("slotly_services");
      const storedAvailability = localStorage.getItem("slotly_availability");
      const storedBlockedDates = localStorage.getItem("slotly_blocked_dates");
      const storedBookings = localStorage.getItem("slotly_bookings");

      if (storedProfile) setProfile(JSON.parse(storedProfile));
      if (storedServices) setServices(JSON.parse(storedServices));
      if (storedAvailability) setAvailability(JSON.parse(storedAvailability));
      if (storedBlockedDates) setBlockedDates(JSON.parse(storedBlockedDates));
      if (storedBookings) setBookings(JSON.parse(storedBookings));
      
      setLoaded(true);
    }
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (loaded && typeof window !== "undefined") {
      localStorage.setItem("slotly_profile", JSON.stringify(profile));
    }
  }, [profile, loaded]);

  useEffect(() => {
    if (loaded && typeof window !== "undefined") {
      localStorage.setItem("slotly_services", JSON.stringify(services));
    }
  }, [services, loaded]);

  useEffect(() => {
    if (loaded && typeof window !== "undefined") {
      localStorage.setItem("slotly_availability", JSON.stringify(availability));
    }
  }, [availability, loaded]);

  useEffect(() => {
    if (loaded && typeof window !== "undefined") {
      localStorage.setItem("slotly_blocked_dates", JSON.stringify(blockedDates));
    }
  }, [blockedDates, loaded]);

  useEffect(() => {
    if (loaded && typeof window !== "undefined") {
      localStorage.setItem("slotly_bookings", JSON.stringify(bookings));
    }
  }, [bookings, loaded]);

  const updateProfile = (updates: Partial<ProfessionalProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const addService = (newService: Omit<Service, "id" | "professional_id" | "created_at">) => {
    const service: Service = {
      ...newService,
      id: `ser-${Date.now()}`,
      professional_id: profile.id,
      created_at: new Date().toISOString(),
    };
    setServices((prev) => [...prev, service]);
  };

  const updateService = (id: string, updates: Partial<Service>) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const toggleServiceActive = (id: string) => {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, is_active: !s.is_active } : s))
    );
  };

  const updateAvailability = (updates: Partial<AvailabilitySettings>) => {
    setAvailability((prev) => ({ ...prev, ...updates }));
  };

  const addBlockedDate = (date: string, reason: string) => {
    const newBlocked: BlockedDate = {
      id: `block-${Date.now()}`,
      blocked_date: date,
      reason,
    };
    setBlockedDates((prev) => [...prev, newBlocked]);
  };

  const removeBlockedDate = (id: string) => {
    setBlockedDates((prev) => prev.filter((d) => d.id !== id));
  };

  const createBooking = (newBooking: Omit<Booking, "id" | "professional_id" | "created_at" | "end_time">) => {
    // Find service to calculate end_time
    const service = services.find((s) => s.id === newBooking.service_id);
    const duration = service ? service.duration_minutes : 30;

    // Calculate end time
    const [hours, minutes] = newBooking.appointment_time.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes + duration;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMins = totalMinutes % 60;
    const end_time = `${endHours.toString().padStart(2, "0")}:${endMins.toString().padStart(2, "0")}`;

    const booking: Booking = {
      ...newBooking,
      id: `bk-${Date.now()}`,
      professional_id: profile.id,
      end_time,
      created_at: new Date().toISOString(),
    };

    setBookings((prev) => [...prev, booking]);
    return booking;
  };

  const updateBookingStatus = (
    id: string,
    status: Booking["status"],
    cancellationReason = "",
    cancelledBy: Booking["cancelled_by"] = null
  ) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const updates: Partial<Booking> = { status };
          if (status === "cancelled") {
            updates.cancellation_reason = cancellationReason;
            updates.cancelled_by = cancelledBy;
          }
          if (status === "confirmed" && b.status === "pending_payment") {
            updates.amount_paid = b.amount_advance; // Mark paid on payment confirmation
            updates.razorpay_payment_id = `pay_sim_${Date.now()}`;
          }
          return { ...b, ...updates };
        }
        return b;
      })
    );
  };

  const rescheduleBooking = (id: string, date: string, time: string, endTime: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              appointment_date: date,
              appointment_time: time,
              end_time: endTime,
              status: b.amount_advance > 0 && b.amount_paid === 0 ? "pending_payment" : "confirmed", // keep confirmed if already paid
            }
          : b
      )
    );
  };

  return (
    <MockDataContext.Provider
      value={{
        profile,
        services,
        availability,
        blockedDates,
        bookings,
        updateProfile,
        addService,
        updateService,
        toggleServiceActive,
        updateAvailability,
        addBlockedDate,
        removeBlockedDate,
        createBooking,
        updateBookingStatus,
        rescheduleBooking,
      }}
    >
      {children}
    </MockDataContext.Provider>
  );
};

export const useMockData = () => {
  const context = useContext(MockDataContext);
  if (context === undefined) {
    throw new Error("useMockData must be used within a MockDataProvider");
  }
  return context;
};
