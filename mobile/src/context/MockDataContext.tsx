import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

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
  professional_id: string;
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
  // Compatibility getters (for active professional)
  profile: ProfessionalProfile;
  services: Service[];
  availability: AvailabilitySettings;
  blockedDates: BlockedDate[];
  bookings: Booking[];
  
  // App-wide lists
  profiles: ProfessionalProfile[];
  allServices: Service[];
  allAvailabilities: Record<string, AvailabilitySettings>;
  allBlockedDates: BlockedDate[];
  allBookings: Booking[];
  
  loaded: boolean;
  
  // Select active profile
  setActiveProfileId: (id: string) => void;
  
  // Mutators
  updateProfile: (updates: Partial<ProfessionalProfile>) => Promise<void>;
  addService: (service: Omit<Service, "id" | "professional_id" | "created_at">) => Promise<void>;
  updateService: (id: string, updates: Partial<Service>) => Promise<void>;
  toggleServiceActive: (id: string) => Promise<void>;
  updateAvailability: (updates: Partial<AvailabilitySettings>) => Promise<void>;
  addBlockedDate: (date: string, reason: string) => Promise<void>;
  removeBlockedDate: (id: string) => Promise<void>;
  createBooking: (booking: Omit<Booking, "id" | "created_at" | "end_time">) => Promise<Booking>;
  updateBookingStatus: (id: string, status: Booking["status"], cancellationReason?: string, cancelledBy?: Booking["cancelled_by"]) => Promise<void>;
  rescheduleBooking: (id: string, date: string, time: string, endTime: string) => Promise<void>;
  
  // Registration and utility
  registerProfessional: (
    newProfile: Omit<ProfessionalProfile, "id" | "created_at" | "plan" | "plan_expires_at">,
    initialServices: Omit<Service, "id" | "professional_id" | "created_at">[]
  ) => Promise<string>;
  getProfessionalServices: (profId: string) => Service[];
  getProfessionalAvailability: (profId: string) => AvailabilitySettings;
  getProfessionalBlockedDates: (profId: string) => BlockedDate[];
  resetToDefault: () => Promise<void>;
}

// Seed Profiles
const SEED_PROFILES: ProfessionalProfile[] = [
  {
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
    razorpay_account_id: "drpriya@okaxis",
    plan: "pro",
    plan_expires_at: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "prof-2",
    phone: "+919820098200",
    name: "Rajesh Patel",
    username: "rajeshphysio",
    profession: "Physical Therapist & Rehab Specialist",
    bio: "Recover from sports injuries, back pain, and post-surgery limitations. Over 10+ years treating athletes and seniors in Mumbai.",
    photo_url: "https://images.unsplash.com/photo-1594824813573-246434de83fb?q=80&w=300&h=300&fit=crop",
    location: "Bandra West, Mumbai",
    instagram_url: "https://instagram.com/rajesh_physio",
    whatsapp_number: "+919820098200",
    razorpay_account_id: "rajesh@okicici",
    plan: "free",
    plan_expires_at: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "prof-3",
    phone: "+919810098100",
    name: "Amit Sharma",
    username: "amitca",
    profession: "Chartered Accountant & Tax Consultant",
    bio: "Filing ITR, tax planning for startups, and corporate compliance made simple. Fast, digital, and professional advisory services.",
    photo_url: "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=300&h=300&fit=crop",
    location: "Connaught Place, New Delhi",
    instagram_url: "https://instagram.com/amit_ca",
    whatsapp_number: "+919810098100",
    razorpay_account_id: "amitsharma@okaxis",
    plan: "pro",
    plan_expires_at: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "prof-4",
    phone: "+919870098700",
    name: "Ananya Das",
    username: "ananyadesigns",
    profession: "Brand & UI/UX Designer",
    bio: "Freelance creative director helping startups build modern brand identities, logo design, and high-converting app interfaces.",
    photo_url: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=300&h=300&fit=crop",
    location: "Indiranagar, Bangalore",
    instagram_url: "https://instagram.com/ananya_designs",
    whatsapp_number: "+919870098700",
    razorpay_account_id: "ananya@okpaytm",
    plan: "free",
    plan_expires_at: null,
    created_at: new Date().toISOString(),
  }
];

// Seed Services
const SEED_SERVICES: Service[] = [
  // Dr. Priya Sen
  {
    id: "ser-1",
    professional_id: "prof-1",
    name: "Initial Diet Consultation",
    description: "Detailed analysis of your dietary habits, health history, lifestyle assessment, and goal setting.",
    duration_minutes: 45,
    price: 800,
    advance_percent: 50,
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
    advance_percent: 100,
    buffer_minutes: 15,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  
  // Rajesh Patel
  {
    id: "ser-4",
    professional_id: "prof-2",
    name: "Physiotherapy Assessment",
    description: "Full evaluation of motion range, postural analysis, pain trigger diagnosis, and recovery plan design.",
    duration_minutes: 60,
    price: 700,
    advance_percent: 0,
    buffer_minutes: 15,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "ser-5",
    professional_id: "prof-2",
    name: "Standard Rehab Therapy",
    description: "Focused recovery session consisting of manual therapy, guided exercises, dry needling, or taping.",
    duration_minutes: 45,
    price: 500,
    advance_percent: 50,
    buffer_minutes: 10,
    is_active: true,
    created_at: new Date().toISOString(),
  },

  // Amit Sharma
  {
    id: "ser-6",
    professional_id: "prof-3",
    name: "ITR Filing Consultation",
    description: "Individual income tax return preparation and direct submission filing for salary/freelance income.",
    duration_minutes: 30,
    price: 1200,
    advance_percent: 100,
    buffer_minutes: 10,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "ser-7",
    professional_id: "prof-3",
    name: "Business Tax Audit Advisory",
    description: "Detailed compliance review and consulting on commercial audit statements for small businesses.",
    duration_minutes: 60,
    price: 2500,
    advance_percent: 50,
    buffer_minutes: 15,
    is_active: true,
    created_at: new Date().toISOString(),
  },

  // Ananya Das
  {
    id: "ser-8",
    professional_id: "prof-4",
    name: "Logo & Visual Design Consultation",
    description: "Deep dive into your startup's core identity, visual aesthetic review, and creative concepts planning.",
    duration_minutes: 45,
    price: 1500,
    advance_percent: 100,
    buffer_minutes: 15,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: "ser-9",
    professional_id: "prof-4",
    name: "Landing Page UX Review",
    description: "Live screen share auditing your web landing page. Actionable changes to boost conversion and usability.",
    duration_minutes: 60,
    price: 2000,
    advance_percent: 50,
    buffer_minutes: 15,
    is_active: true,
    created_at: new Date().toISOString(),
  }
];

// Seed Availabilities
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

const SEED_AVAILABILITIES: Record<string, AvailabilitySettings> = {
  "prof-1": { ...DEFAULT_AVAILABILITY },
  "prof-2": { ...DEFAULT_AVAILABILITY, start_time: "10:00", end_time: "19:00", break_start: "14:00", break_end: "15:00" },
  "prof-3": { ...DEFAULT_AVAILABILITY, working_days: [1, 2, 3, 4, 5] },
  "prof-4": { ...DEFAULT_AVAILABILITY, start_time: "09:00", end_time: "17:00", working_days: [1, 2, 3, 4, 5] },
};

const getRelativeDateString = (offsetDays: number) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split("T")[0];
};

// Seed Blocked Dates
const SEED_BLOCKED_DATES: BlockedDate[] = [
  {
    id: "block-1",
    professional_id: "prof-1",
    blocked_date: getRelativeDateString(3),
    reason: "Going out of town for medical conference",
  },
  {
    id: "block-2",
    professional_id: "prof-2",
    blocked_date: getRelativeDateString(5),
    reason: "Personal leave",
  }
];

// Seed Bookings
const SEED_BOOKINGS = (): Booking[] => [
  {
    id: "bk-1",
    professional_id: "prof-1",
    service_id: "ser-1",
    client_name: "Ayan Mukhopadhyay",
    client_phone: "+919876543210",
    client_notes: "Looking to manage high cholesterol and lose about 5 kgs in 2 months.",
    appointment_date: getRelativeDateString(0),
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
    appointment_date: getRelativeDateString(0),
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
    appointment_date: getRelativeDateString(0),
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
    professional_id: "prof-2",
    service_id: "ser-5",
    client_name: "Rahul Roy",
    client_phone: "+919876543212",
    client_notes: "Shoulder injury rehabilitation advice.",
    appointment_date: getRelativeDateString(0),
    appointment_time: "11:00",
    end_time: "11:45",
    status: "confirmed",
    amount_total: 500,
    amount_advance: 250,
    amount_paid: 250,
    razorpay_order_id: "order_bk2_4",
    razorpay_payment_id: "pay_bk2_4",
    cancellation_reason: "",
    cancelled_by: null,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  }
];

const MockDataContext = createContext<MockDataContextType | undefined>(undefined);

export const MockDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // App lists
  const [profiles, setProfiles] = useState<ProfessionalProfile[]>(SEED_PROFILES);
  const [allServices, setAllServices] = useState<Service[]>(SEED_SERVICES);
  const [allAvailabilities, setAllAvailabilities] = useState<Record<string, AvailabilitySettings>>(SEED_AVAILABILITIES);
  const [allBlockedDates, setAllBlockedDates] = useState<BlockedDate[]>(SEED_BLOCKED_DATES);
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  
  // Selected Profile state
  const [activeProfileId, setActiveProfileId] = useState<string>("prof-1");
  const [loaded, setLoaded] = useState(false);

  // Load from AsyncStorage on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const storedProfiles = await AsyncStorage.getItem("slotly_profiles");
        const storedServices = await AsyncStorage.getItem("slotly_services");
        const storedAvailabilities = await AsyncStorage.getItem("slotly_availabilities");
        const storedBlockedDates = await AsyncStorage.getItem("slotly_blocked_dates");
        const storedBookings = await AsyncStorage.getItem("slotly_bookings");
        const storedActiveId = await AsyncStorage.getItem("slotly_active_id");

        if (storedProfiles) setProfiles(JSON.parse(storedProfiles));
        if (storedServices) setAllServices(JSON.parse(storedServices));
        if (storedAvailabilities) setAllAvailabilities(JSON.parse(storedAvailabilities));
        if (storedBlockedDates) setAllBlockedDates(JSON.parse(storedBlockedDates));
        if (storedActiveId) setActiveProfileId(storedActiveId);
        
        if (storedBookings) {
          setAllBookings(JSON.parse(storedBookings));
        } else {
          const defaultB = SEED_BOOKINGS();
          setAllBookings(defaultB);
          await AsyncStorage.setItem("slotly_bookings", JSON.stringify(defaultB));
        }
      } catch (error) {
        console.error("Failed to load mock data:", error);
      } finally {
        setLoaded(true);
      }
    };
    loadData();
  }, []);

  // Sync active professional id
  const handleSelectProfile = async (id: string) => {
    setActiveProfileId(id);
    await AsyncStorage.setItem("slotly_active_id", id);
  };

  // Mapped getters for compatibility with existing professional-facing components
  const activeProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0] || SEED_PROFILES[0];
  const services = allServices.filter((s) => s.professional_id === activeProfile.id);
  const availability = allAvailabilities[activeProfile.id] || DEFAULT_AVAILABILITY;
  const blockedDates = allBlockedDates.filter((d) => d.professional_id === activeProfile.id);
  const bookings = allBookings.filter((b) => b.professional_id === activeProfile.id);

  // MUTATORS
  const updateProfile = async (updates: Partial<ProfessionalProfile>) => {
    const updatedProfiles = profiles.map((p) => (p.id === activeProfile.id ? { ...p, ...updates } : p));
    setProfiles(updatedProfiles);
    await AsyncStorage.setItem("slotly_profiles", JSON.stringify(updatedProfiles));
  };

  const addService = async (newService: Omit<Service, "id" | "professional_id" | "created_at">) => {
    const service: Service = {
      ...newService,
      id: `ser-${Date.now()}`,
      professional_id: activeProfile.id,
      created_at: new Date().toISOString(),
    };
    const updatedServices = [...allServices, service];
    setAllServices(updatedServices);
    await AsyncStorage.setItem("slotly_services", JSON.stringify(updatedServices));
  };

  const updateService = async (id: string, updates: Partial<Service>) => {
    const updatedServices = allServices.map((s) => (s.id === id ? { ...s, ...updates } : s));
    setAllServices(updatedServices);
    await AsyncStorage.setItem("slotly_services", JSON.stringify(updatedServices));
  };

  const toggleServiceActive = async (id: string) => {
    const updatedServices = allServices.map((s) => (s.id === id ? { ...s, is_active: !s.is_active } : s));
    setAllServices(updatedServices);
    await AsyncStorage.setItem("slotly_services", JSON.stringify(updatedServices));
  };

  const updateAvailability = async (updates: Partial<AvailabilitySettings>) => {
    const updatedAvails = {
      ...allAvailabilities,
      [activeProfile.id]: {
        ...(allAvailabilities[activeProfile.id] || DEFAULT_AVAILABILITY),
        ...updates,
      },
    };
    setAllAvailabilities(updatedAvails);
    await AsyncStorage.setItem("slotly_availabilities", JSON.stringify(updatedAvails));
  };

  const addBlockedDate = async (date: string, reason: string) => {
    const newBlocked: BlockedDate = {
      id: `block-${Date.now()}`,
      professional_id: activeProfile.id,
      blocked_date: date,
      reason,
    };
    const updatedBlocked = [...allBlockedDates, newBlocked];
    setAllBlockedDates(updatedBlocked);
    await AsyncStorage.setItem("slotly_blocked_dates", JSON.stringify(updatedBlocked));
  };

  const removeBlockedDate = async (id: string) => {
    const updatedBlocked = allBlockedDates.filter((d) => d.id !== id);
    setAllBlockedDates(updatedBlocked);
    await AsyncStorage.setItem("slotly_blocked_dates", JSON.stringify(updatedBlocked));
  };

  const createBooking = async (newBooking: Omit<Booking, "id" | "created_at" | "end_time">) => {
    // Look up service of this booking (belonging to booking's professional_id)
    const service = allServices.find((s) => s.id === newBooking.service_id);
    const duration = service ? service.duration_minutes : 30;

    const [hours, minutes] = newBooking.appointment_time.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes + duration;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMins = totalMinutes % 60;
    const end_time = `${endHours.toString().padStart(2, "0")}:${endMins.toString().padStart(2, "0")}`;

    const booking: Booking = {
      ...newBooking,
      id: `bk-${Date.now()}`,
      end_time,
      created_at: new Date().toISOString(),
    };

    const updatedBookings = [...allBookings, booking];
    setAllBookings(updatedBookings);
    await AsyncStorage.setItem("slotly_bookings", JSON.stringify(updatedBookings));
    return booking;
  };

  const updateBookingStatus = async (
    id: string,
    status: Booking["status"],
    cancellationReason = "",
    cancelledBy: Booking["cancelled_by"] = null
  ) => {
    const updatedBookings = allBookings.map((b) => {
      if (b.id === id) {
        const updates: Partial<Booking> = { status };
        if (status === "cancelled") {
          updates.cancellation_reason = cancellationReason;
          updates.cancelled_by = cancelledBy;
        }
        if (status === "confirmed" && b.status === "pending_payment") {
          updates.amount_paid = b.amount_advance;
          updates.razorpay_payment_id = `pay_sim_${Date.now()}`;
        }
        return { ...b, ...updates };
      }
      return b;
    });
    setAllBookings(updatedBookings);
    await AsyncStorage.setItem("slotly_bookings", JSON.stringify(updatedBookings));
  };

  const rescheduleBooking = async (id: string, date: string, time: string, endTime: string) => {
    const updatedBookings = allBookings.map((b) =>
      b.id === id
        ? {
            ...b,
            appointment_date: date,
            appointment_time: time,
            end_time: endTime,
            status: (b.amount_advance > 0 && b.amount_paid === 0 ? "pending_payment" : "confirmed") as Booking["status"],
          }
        : b
    );
    setAllBookings(updatedBookings);
    await AsyncStorage.setItem("slotly_bookings", JSON.stringify(updatedBookings));
  };

  // Professional Signup
  const registerProfessional = async (
    newProfileData: Omit<ProfessionalProfile, "id" | "created_at" | "plan" | "plan_expires_at">,
    initialServices: Omit<Service, "id" | "professional_id" | "created_at">[]
  ) => {
    const newId = `prof-${Date.now()}`;
    const newProfile: ProfessionalProfile = {
      ...newProfileData,
      id: newId,
      plan: "free",
      plan_expires_at: null,
      created_at: new Date().toISOString(),
    };

    // Add profile
    const updatedProfiles = [...profiles, newProfile];
    setProfiles(updatedProfiles);
    await AsyncStorage.setItem("slotly_profiles", JSON.stringify(updatedProfiles));

    // Create default availability schedule
    const updatedAvails = {
      ...allAvailabilities,
      [newId]: { ...DEFAULT_AVAILABILITY },
    };
    setAllAvailabilities(updatedAvails);
    await AsyncStorage.setItem("slotly_availabilities", JSON.stringify(updatedAvails));

    // Create services
    const addedServices: Service[] = initialServices.map((s, idx) => ({
      ...s,
      id: `ser-${Date.now()}-${idx}`,
      professional_id: newId,
      created_at: new Date().toISOString(),
    }));
    const updatedServices = [...allServices, ...addedServices];
    setAllServices(updatedServices);
    await AsyncStorage.setItem("slotly_services", JSON.stringify(updatedServices));

    // Set active
    setActiveProfileId(newId);
    await AsyncStorage.setItem("slotly_active_id", newId);

    return newId;
  };

  const getProfessionalServices = (profId: string) => {
    return allServices.filter((s) => s.professional_id === profId && s.is_active);
  };

  const getProfessionalAvailability = (profId: string) => {
    return allAvailabilities[profId] || DEFAULT_AVAILABILITY;
  };

  const getProfessionalBlockedDates = (profId: string) => {
    return allBlockedDates.filter((d) => d.professional_id === profId);
  };

  const resetToDefault = async () => {
    setProfiles(SEED_PROFILES);
    setAllServices(SEED_SERVICES);
    setAllAvailabilities(SEED_AVAILABILITIES);
    setAllBlockedDates(SEED_BLOCKED_DATES);
    const defaultB = SEED_BOOKINGS();
    setAllBookings(defaultB);
    setActiveProfileId("prof-1");

    await AsyncStorage.setItem("slotly_profiles", JSON.stringify(SEED_PROFILES));
    await AsyncStorage.setItem("slotly_services", JSON.stringify(SEED_SERVICES));
    await AsyncStorage.setItem("slotly_availabilities", JSON.stringify(SEED_AVAILABILITIES));
    await AsyncStorage.setItem("slotly_blocked_dates", JSON.stringify(SEED_BLOCKED_DATES));
    await AsyncStorage.setItem("slotly_bookings", JSON.stringify(defaultB));
    await AsyncStorage.setItem("slotly_active_id", "prof-1");
  };

  return (
    <MockDataContext.Provider
      value={{
        // Compatibility active hooks
        profile: activeProfile,
        services,
        availability,
        blockedDates,
        bookings,
        
        // Lists
        profiles,
        allServices,
        allAvailabilities,
        allBlockedDates,
        allBookings,
        
        loaded,
        setActiveProfileId: handleSelectProfile,
        
        // Mutators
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
        
        // Registration
        registerProfessional,
        getProfessionalServices,
        getProfessionalAvailability,
        getProfessionalBlockedDates,
        resetToDefault,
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
