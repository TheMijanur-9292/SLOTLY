import { AvailabilitySettings, Booking, BlockedDate, Service } from "../context/MockDataContext";

// Helper to convert "HH:MM" (24h) to minutes from midnight
export const timeToMinutes = (timeStr: string): number => {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
};

// Helper to convert minutes from midnight to "HH:MM"
export const minutesToTime = (mins: number): string => {
  const hours = Math.floor(mins / 60) % 24;
  const minutes = mins % 60;
  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
};

// Helper to convert minutes to readable 12-hour format (e.g. "10:15 AM")
export const formatMinutesTo12h = (mins: number): string => {
  const hours24 = Math.floor(mins / 60) % 24;
  const minutes = mins % 60;
  const ampm = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${ampm}`;
};

export interface CalculatedSlot {
  time24: string; // "14:15"
  time12: string; // "02:15 PM"
  minutes: number;
}

export const calculateAvailableSlots = (
  dateStr: string, // "YYYY-MM-DD"
  service: Service,
  availability: AvailabilitySettings,
  bookings: Booking[],
  blockedDates: BlockedDate[]
): CalculatedSlot[] => {
  const targetDate = new Date(dateStr);
  const todayStr = new Date().toISOString().split("T")[0];
  const now = new Date();

  // 1. Check if date is a blocked date
  const isBlocked = blockedDates.some((b) => b.blocked_date === dateStr);
  if (isBlocked) return [];

  // 2. Check if date is within working days
  const dayOfWeek = targetDate.getDay(); // 0 = Sun, 1 = Mon ...
  if (!availability.working_days.includes(dayOfWeek)) return [];

  // 3. Check if date is inside the allowed booking window
  const diffTime = targetDate.getTime() - new Date(todayStr).getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays < 0 || diffDays > availability.advance_booking_days) {
    return [];
  }

  // Parse availability limits
  const startMins = timeToMinutes(availability.start_time);
  const endMins = timeToMinutes(availability.end_time);
  const serviceDur = service.duration_minutes;
  const serviceBuf = service.buffer_minutes;

  const breakStartMins = availability.break_start ? timeToMinutes(availability.break_start) : null;
  const breakEndMins = availability.break_end ? timeToMinutes(availability.break_end) : null;

  // Filter bookings for this date that are active (not cancelled)
  const activeBookings = bookings.filter(
    (b) => b.appointment_date === dateStr && b.status !== "cancelled"
  );

  // Check if daily booking limit is reached
  if (activeBookings.length >= availability.max_bookings_per_day) {
    return [];
  }

  // Pre-calculate blocked intervals in minutes
  // Existing bookings block: [bk_start, bk_start + bk_duration + bk_buffer]
  const blockedIntervals: { start: number; end: number }[] = [];

  activeBookings.forEach((b) => {
    // Find the buffer of the service booked, fallback to booking's service or 0
    const bkStart = timeToMinutes(b.appointment_time);
    const bkEnd = timeToMinutes(b.end_time);
    const bkBuffer = serviceBuf; // using current service buffer as representation, or standard
    blockedIntervals.push({
      start: bkStart,
      end: bkEnd + bkBuffer,
    });
  });

  // Lunch break blocks: [break_start, break_end]
  if (breakStartMins !== null && breakEndMins !== null) {
    blockedIntervals.push({
      start: breakStartMins,
      end: breakEndMins,
    });
  }

  // Determine minimum start time if date is today
  let minAllowedStartMins = startMins;
  if (dateStr === todayStr) {
    // Current time + minimum notice hours
    const currentMins = now.getHours() * 60 + now.getMinutes();
    const noticeMins = availability.min_notice_hours * 60;
    minAllowedStartMins = Math.max(startMins, currentMins + noticeMins);
  }

  const slots: CalculatedSlot[] = [];
  // Candidate slots start from minAllowedStartMins and step forward by 15 mins
  const slotIntervalMinutes = 15;

  for (
    let candidateStart = minAllowedStartMins;
    candidateStart + serviceDur <= endMins;
    candidateStart += slotIntervalMinutes
  ) {
    const candidateEnd = candidateStart + serviceDur;
    const candidateEndWithBuffer = candidateEnd + serviceBuf;

    // Check if slot overlaps with any blocked intervals
    let isOverlap = false;
    for (const interval of blockedIntervals) {
      // Overlap condition: start1 < end2 && end1 > start2
      // For slots, we check if the candidate interval overlaps with the blocked interval
      // Candidate blocks: [candidateStart, candidateEndWithBuffer]
      // Blocked blocks: [interval.start, interval.end]
      if (candidateStart < interval.end && candidateEndWithBuffer > interval.start) {
        isOverlap = true;
        break;
      }
    }

    if (!isOverlap) {
      slots.push({
        time24: minutesToTime(candidateStart),
        time12: formatMinutesTo12h(candidateStart),
        minutes: candidateStart,
      });
    }
  }

  return slots;
};
