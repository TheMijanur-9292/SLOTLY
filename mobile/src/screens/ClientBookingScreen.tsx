import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  SafeAreaView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData, Service, Booking } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

interface ClientBookingScreenProps {
  professionalId: string;
  onBackToDirectory: () => void;
}

export const ClientBookingScreen: React.FC<ClientBookingScreenProps> = ({
  professionalId,
  onBackToDirectory,
}) => {
  const { profiles, allServices, allAvailabilities, allBlockedDates, createBooking } = useMockData();

  // Map settings and details for selected professional
  const profile = profiles.find((p) => p.id === professionalId) || profiles[0];
  const services = allServices.filter((s) => s.professional_id === professionalId && s.is_active);
  const availability = allAvailabilities[professionalId] || allAvailabilities[profiles[0].id];
  const blockedDates = allBlockedDates.filter((d) => d.professional_id === professionalId);

  // Booking Flow Steps:
  // 1: Select Service & Date
  // 2: Enter Details & Verify
  // 3: Razorpay Payment Simulation (if applicable)
  // 4: Confirmation & WhatsApp Alert
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Selections
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);

  // Client Details
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientNotes, setClientNotes] = useState("");

  // Payment Simulation State
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");
  const [upiVpa, setUpiVpa] = useState("");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);

  // Pre-select first service on mount
  useEffect(() => {
    if (services.length > 0) {
      setSelectedService(services.filter((s) => s.is_active)[0] || services[0]);
    }
    // Set default selected date as tomorrow or today
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split("T")[0]);
  }, [services]);

  // Generate next 14 days for date picker
  const datesList: { dateString: string; dayName: string; dayOfMonth: number; isBlocked: boolean; isWorking: boolean }[] = [];
  const daysOfWeekNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  for (let i = 0; i < 14; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateString = d.toISOString().split("T")[0];
    const dayName = daysOfWeekNames[d.getDay()];
    const dayOfMonth = d.getDate();
    
    // Check if blocked
    const isBlocked = blockedDates.some((b) => b.blocked_date === dateString);
    // Check if doctor works on this weekday
    const isWorking = availability.working_days.includes(d.getDay());
    
    datesList.push({ dateString, dayName, dayOfMonth, isBlocked, isWorking });
  }

  // Calculate available time slots dynamically when date or service changes
  useEffect(() => {
    if (!selectedDate || !selectedService) return;

    // Check if date is blocked or not working
    const dayObj = datesList.find((d) => d.dateString === selectedDate);
    if (!dayObj || dayObj.isBlocked || !dayObj.isWorking) {
      setAvailableSlots([]);
      return;
    }

    // Generate slots
    const slots: string[] = [];
    const duration = selectedService.duration_minutes;
    const buffer = selectedService.buffer_minutes;
    const stepMin = duration + buffer;

    // Parse start and end times
    const [startH, startM] = availability.start_time.split(":").map(Number);
    const [endH, endM] = availability.end_time.split(":").map(Number);
    
    let currentMin = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;

    // Parse break times
    let breakStartMin = 0;
    let breakEndMin = 0;
    if (availability.break_start && availability.break_end) {
      const [bsH, bsM] = availability.break_start.split(":").map(Number);
      const [beH, beM] = availability.break_end.split(":").map(Number);
      breakStartMin = bsH * 60 + bsM;
      breakEndMin = beH * 60 + beM;
    }

    while (currentMin + duration <= endMinutes) {
      // Check if overlaps with break
      const slotEndMin = currentMin + duration;
      const overlapsBreak =
        availability.break_start &&
        !(slotEndMin <= breakStartMin || currentMin >= breakEndMin);

      if (!overlapsBreak) {
        const hh = Math.floor(currentMin / 60).toString().padStart(2, "0");
        const mm = (currentMin % 60).toString().padStart(2, "0");
        slots.push(`${hh}:${mm}`);
      }

      currentMin += stepMin;
    }

    setAvailableSlots(slots);
    
    // Clear selection if current selected time is not in the new slots list
    if (selectedTime && !slots.includes(selectedTime)) {
      setSelectedTime("");
    }
  }, [selectedDate, selectedService]);

  const handleNextStep1 = () => {
    if (!selectedService) {
      Alert.alert("Error", "Please select a service.");
      return;
    }
    if (!selectedDate) {
      Alert.alert("Error", "Please select a date.");
      return;
    }
    if (!selectedTime) {
      Alert.alert("Error", "Please select a time slot.");
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (!clientName.trim() || !clientPhone.trim()) {
      Alert.alert("Required Fields", "Please enter your name and WhatsApp number.");
      return;
    }

    const advancePercent = selectedService?.advance_percent || 0;
    if (advancePercent > 0) {
      setStep(3); // Go to Razorpay Payment Simulator
    } else {
      processFinalBooking(""); // Direct booking
    }
  };

  const processFinalBooking = async (paymentId: string) => {
    if (!selectedService) return;

    const totalAmt = selectedService.price;
    const advancePercent = selectedService.advance_percent;
    const advanceAmt = (totalAmt * advancePercent) / 100;
    
    const newBookingData = {
      professional_id: profile.id,
      service_id: selectedService.id,
      client_name: clientName,
      client_phone: clientPhone,
      client_notes: clientNotes,
      appointment_date: selectedDate,
      appointment_time: selectedTime,
      status: advancePercent > 0 ? ("confirmed" as const) : ("confirmed" as const), // auto confirmed for simulation
      amount_total: totalAmt,
      amount_advance: advanceAmt,
      amount_paid: advancePercent > 0 ? advanceAmt : 0,
      razorpay_order_id: advancePercent > 0 ? `order_sim_${Date.now()}` : "",
      razorpay_payment_id: paymentId,
      cancellation_reason: "",
      cancelled_by: null,
    };

    try {
      const bk = await createBooking(newBookingData);
      setCompletedBooking(bk);
      setStep(4); // Confirmation
    } catch (e) {
      Alert.alert("Error", "Failed to book slot.");
    }
  };

  const simulatePayment = () => {
    if (paymentMethod === "upi" && !upiVpa.trim()) {
      Alert.alert("Required", "Please enter your UPI ID.");
      return;
    }
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      processFinalBooking(`pay_sim_${Date.now()}`);
    }, 2500);
  };

  const handleRestart = () => {
    setClientName("");
    setClientPhone("");
    setClientNotes("");
    setSelectedTime("");
    setUpiVpa("");
    setCompletedBooking(null);
    setStep(1);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Banner */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={onBackToDirectory}>
          <Feather name="arrow-left" size={20} color={Theme.colors.textPrimary} />
          <Text style={styles.backBtnText}>Directory</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Booking Simulator</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Step Indicator */}
        <View style={styles.progressRow}>
          <View style={[styles.progressDot, step >= 1 && styles.progressDotActive]}><Text style={styles.dotText}>1</Text></View>
          <View style={styles.progressBar} />
          <View style={[styles.progressDot, step >= 2 && styles.progressDotActive]}><Text style={styles.dotText}>2</Text></View>
          {selectedService && selectedService.advance_percent > 0 && (
            <>
              <View style={styles.progressBar} />
              <View style={[styles.progressDot, step >= 3 && styles.progressDotActive]}><Text style={styles.dotText}>3</Text></View>
            </>
          )}
          <View style={styles.progressBar} />
          <View style={[styles.progressDot, step >= 4 && styles.progressDotActive]}><Text style={styles.dotText}>✓</Text></View>
        </View>

        {/* STEP 1: Select Service & Slots */}
        {step === 1 && (
          <View style={styles.stepContainer}>
            
            {/* Dr. Priya profile banner */}
            <View style={styles.profileHeaderCard}>
              <Image source={{ uri: profile.photo_url }} style={styles.profileAvatar} />
              <Text style={styles.profileName}>{profile.name}</Text>
              <Text style={styles.profileTagline}>{profile.profession}</Text>
              <Text style={styles.profileLocation}>📍 {profile.location}</Text>
              <Text style={styles.profileBio}>“{profile.bio}”</Text>
            </View>

            {/* Service Selection */}
            <Text style={styles.sectionTitle}>1. Select Service</Text>
            <View style={styles.servicesList}>
              {services
                .filter((s) => s.is_active)
                .map((service) => {
                  const isSelected = selectedService?.id === service.id;
                  return (
                    <TouchableOpacity
                      key={service.id}
                      style={[styles.serviceOption, isSelected && styles.serviceOptionSelected]}
                      onPress={() => setSelectedService(service)}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.serviceOptionName, isSelected && styles.textWhite]}>
                          {service.name}
                        </Text>
                        <Text style={[styles.serviceOptionDesc, isSelected && { color: "#ffedd5" }]}>
                          {service.duration_minutes} mins • ₹{service.price}
                        </Text>
                      </View>
                      {service.advance_percent > 0 && (
                        <View style={styles.advanceBadge}>
                          <Text style={styles.advanceBadgeText}>{service.advance_percent}% Adv</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  );
                })}
            </View>

            {/* Date Selection */}
            <Text style={styles.sectionTitle}>2. Choose Date</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesScroll}>
              {datesList.map((dObj) => {
                const isSelected = selectedDate === dObj.dateString;
                const isAvailable = dObj.isWorking && !dObj.isBlocked;
                
                return (
                  <TouchableOpacity
                    key={dObj.dateString}
                    disabled={!isAvailable}
                    style={[
                      styles.dateBtn,
                      isSelected && styles.dateBtnSelected,
                      !isAvailable && styles.dateBtnDisabled,
                    ]}
                    onPress={() => setSelectedDate(dObj.dateString)}
                  >
                    <Text style={[styles.dateDayText, isSelected && styles.textWhite, !isAvailable && styles.textMuted]}>
                      {dObj.dayName}
                    </Text>
                    <Text style={[styles.dateNumText, isSelected && styles.textWhite, !isAvailable && styles.textMuted]}>
                      {dObj.dayOfMonth}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Time Slot Selection */}
            <Text style={styles.sectionTitle}>3. Choose Time Slot</Text>
            {availableSlots.length === 0 ? (
              <View style={styles.noSlotsCard}>
                <Text style={styles.noSlotsText}>No slots available for this date.</Text>
              </View>
            ) : (
              <View style={styles.slotsGrid}>
                {availableSlots.map((time) => {
                  const isSelected = selectedTime === time;
                  return (
                    <TouchableOpacity
                      key={time}
                      style={[styles.slotBadge, isSelected && styles.slotBadgeSelected]}
                      onPress={() => setSelectedTime(time)}
                    >
                      <Text style={[styles.slotText, isSelected && styles.textWhite]}>{time}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <TouchableOpacity style={styles.continueBtn} onPress={handleNextStep1}>
              <Text style={styles.continueBtnText}>Continue to Details</Text>
            </TouchableOpacity>

          </View>
        )}

        {/* STEP 2: Client Info Form */}
        {step === 2 && selectedService && (
          <View style={styles.stepContainer}>
            <Text style={styles.sectionTitle}>Review Your Selection</Text>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryService}>{selectedService.name}</Text>
              <Text style={styles.summaryTime}>
                📅 {selectedDate} @ {selectedTime}
              </Text>
              <Text style={styles.summaryPrice}>
                Total Cost: ₹{selectedService.price}
              </Text>
              {selectedService.advance_percent > 0 && (
                <Text style={styles.summaryAdvance}>
                  Advance Required (Pay Now): ₹{(selectedService.price * selectedService.advance_percent) / 100}
                </Text>
              )}
            </View>

            <Text style={styles.sectionTitle}>Enter Client Details</Text>
            <View style={styles.formCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Your Full Name*</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Ayan Mukhopadhyay"
                  value={clientName}
                  onChangeText={setClientName}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>WhatsApp Mobile Number*</Text>
                <Text style={styles.inputSublabel}>For instant automated reminders & alerts.</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. +919876543210"
                  keyboardType="phone-pad"
                  value={clientPhone}
                  onChangeText={setClientPhone}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Notes for Dr. Priya (Optional)</Text>
                <TextInput
                  style={[styles.textInput, { height: 80, textAlignVertical: "top" }]}
                  placeholder="Tell us about your health history, goals, etc..."
                  value={clientNotes}
                  onChangeText={setClientNotes}
                  multiline
                />
              </View>
            </View>

            <View style={styles.formActions}>
              <TouchableOpacity style={[styles.backStepBtn]} onPress={() => setStep(1)}>
                <Text style={styles.backStepBtnText}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitBookingBtn} onPress={handleNextStep2}>
                <Text style={styles.submitBookingBtnText}>
                  {selectedService.advance_percent > 0 ? "Proceed to Payment" : "Confirm Booking"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* STEP 3: Razorpay Payment Simulator */}
        {step === 3 && selectedService && (
          <View style={styles.stepContainer}>
            <View style={styles.razorpayCard}>
              <View style={styles.rpHeader}>
                <Text style={styles.rpLogo}>razorpay</Text>
                <View style={styles.rpBadge}><Text style={styles.rpBadgeText}>SANDBOX</Text></View>
              </View>
              
              <Text style={styles.rpMerchant}>Paying Dr. Priya Sen</Text>
              <Text style={styles.rpAmount}>
                ₹{(selectedService.price * selectedService.advance_percent) / 100}
              </Text>

              {isProcessingPayment ? (
                <View style={styles.rpLoader}>
                  <ActivityIndicator size="large" color="#3399ff" />
                  <Text style={styles.rpLoaderText}>Verifying with bank UPI gateway...</Text>
                </View>
              ) : (
                <>
                  <Text style={styles.rpPayMethodLabel}>CHOOSE PAYMENT METHOD</Text>
                  
                  <View style={styles.rpOptionGrid}>
                    <TouchableOpacity
                      style={[styles.rpOption, paymentMethod === "upi" && styles.rpOptionSelected]}
                      onPress={() => setPaymentMethod("upi")}
                    >
                      <Feather name="smartphone" size={16} color={paymentMethod === "upi" ? "#3399ff" : Theme.colors.textSecondary} />
                      <Text style={[styles.rpOptionText, paymentMethod === "upi" && styles.rpOptionTextSelected]}>UPI (Google Pay / PhonePe)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.rpOption, paymentMethod === "card" && styles.rpOptionSelected]}
                      onPress={() => setPaymentMethod("card")}
                    >
                      <Feather name="credit-card" size={16} color={paymentMethod === "card" ? "#3399ff" : Theme.colors.textSecondary} />
                      <Text style={[styles.rpOptionText, paymentMethod === "card" && styles.rpOptionTextSelected]}>Credit / Debit Card</Text>
                    </TouchableOpacity>
                  </View>

                  {paymentMethod === "upi" && (
                    <View style={styles.upiForm}>
                      <Text style={styles.upiLabel}>Enter UPI ID / VPA</Text>
                      <TextInput
                        style={styles.upiInput}
                        placeholder="e.g. client@okhdfcbank"
                        value={upiVpa}
                        onChangeText={setUpiVpa}
                        autoCapitalize="none"
                      />
                    </View>
                  )}

                  <TouchableOpacity style={styles.payNowBtn} onPress={simulatePayment}>
                    <Text style={styles.payNowBtnText}>Simulate Successful Payment</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        )}

        {/* STEP 4: Confirmation & WhatsApp Alert */}
        {step === 4 && completedBooking && selectedService && (
          <View style={styles.stepContainer}>
            <View style={styles.successHeader}>
              <View style={styles.successCheck}>
                <Feather name="check" size={32} color="#ffffff" />
              </View>
              <Text style={styles.successTitle}>Booking Confirmed!</Text>
              <Text style={styles.successSubtitle}>Your slot is secured. No app downloads required.</Text>
            </View>

            {/* Ticket Card */}
            <View style={styles.ticketCard}>
              <View style={styles.ticketSection}>
                <Text style={styles.ticketLabel}>APPOINTMENT WITH</Text>
                <Text style={styles.ticketValue}>{profile.name}</Text>
              </View>
              <View style={styles.ticketSection}>
                <Text style={styles.ticketLabel}>SERVICE</Text>
                <Text style={styles.ticketValue}>{selectedService.name}</Text>
              </View>
              <View style={styles.ticketSection}>
                <Text style={styles.ticketLabel}>DATE & TIME</Text>
                <Text style={styles.ticketValue}>
                  {completedBooking.appointment_date} @ {completedBooking.appointment_time}
                </Text>
              </View>
              <View style={styles.ticketSection}>
                <Text style={styles.ticketLabel}>PAYMENT RECEIVED</Text>
                <Text style={[styles.ticketValue, { color: Theme.colors.success }]}>
                  ₹{completedBooking.amount_paid} / ₹{completedBooking.amount_total}
                </Text>
              </View>
            </View>

            {/* WhatsApp Sandbox Notification */}
            <Text style={styles.sectionTitle}>Simulated WhatsApp Notifications</Text>
            <View style={styles.whatsappSimCard}>
              <View style={styles.waHeader}>
                <Feather name="message-square" size={16} color="#ffffff" />
                <Text style={styles.waTitle}>Kolkata Local Server Notification</Text>
              </View>
              
              <View style={styles.waContent}>
                <Text style={styles.waMessageHeader}>💬 Sent to client ({clientPhone}):</Text>
                <Text style={styles.waMessageText}>
                  "Hi {clientName}! Your slot with *{profile.name}* for *{selectedService.name}* is confirmed on *{selectedDate}* at *{selectedTime}*. Pay balance at clinic. Clinic: {profile.location}."
                </Text>
                
                <View style={styles.divider} />
                
                <Text style={styles.waMessageHeader}>💬 Sent to doctor ({profile.whatsapp_number}):</Text>
                <Text style={styles.waMessageText}>
                  "New booking received! *{clientName}* ({clientPhone}) booked *{selectedService.name}* on *{selectedDate}* at *{selectedTime}*. Advance of ₹{completedBooking.amount_paid} collected."
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.restartBtn} onPress={handleRestart}>
              <Text style={styles.restartBtnText}>Book Another Appointment</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Theme.spacing.md,
    height: 56,
    backgroundColor: Theme.colors.cardBackground,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 90,
  },
  backBtnText: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  headerTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  scrollContent: {
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.xl,
  },
  progressDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  progressDotActive: {
    backgroundColor: Theme.colors.primary,
  },
  dotText: {
    color: "#ffffff",
    fontSize: 10,
    fontWeight: "bold",
  },
  progressBar: {
    flex: 1,
    height: 3,
    backgroundColor: Theme.colors.border,
    marginHorizontal: 4,
  },
  stepContainer: {
    gap: Theme.spacing.md,
  },
  profileHeaderCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Theme.colors.border,
    gap: 4,
  },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: Theme.colors.primaryLight,
  },
  profileName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  profileTagline: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    fontWeight: "bold",
  },
  profileLocation: {
    fontSize: 10,
    color: Theme.colors.textMuted,
  },
  profileBio: {
    fontSize: 11,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    fontStyle: "italic",
    marginTop: Theme.spacing.xs,
  },
  sectionTitle: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    marginTop: Theme.spacing.xs,
  },
  servicesList: {
    gap: Theme.spacing.sm,
  },
  serviceOption: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
  },
  serviceOptionSelected: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  serviceOptionName: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  serviceOptionDesc: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  advanceBadge: {
    backgroundColor: Theme.colors.accentLight,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.sm,
  },
  advanceBadgeText: {
    color: Theme.colors.accent,
    fontSize: 9,
    fontWeight: "bold",
  },
  datesScroll: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
    marginVertical: Theme.spacing.xs,
  },
  dateBtn: {
    width: 50,
    height: 60,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Theme.colors.cardBackground,
    marginRight: Theme.spacing.sm,
  },
  dateBtnSelected: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  dateBtnDisabled: {
    backgroundColor: Theme.colors.borderLight,
    opacity: 0.4,
  },
  dateDayText: {
    fontSize: 10,
    color: Theme.colors.textSecondary,
  },
  dateNumText: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  slotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Theme.spacing.sm,
  },
  slotBadge: {
    width: "22%",
    paddingVertical: Theme.spacing.sm,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    backgroundColor: Theme.colors.cardBackground,
  },
  slotBadgeSelected: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
  },
  slotText: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  noSlotsCard: {
    backgroundColor: Theme.colors.borderLight,
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
  },
  noSlotsText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textMuted,
  },
  continueBtn: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    marginTop: Theme.spacing.md,
  },
  continueBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: Theme.typography.sizes.md,
  },

  // Step 2 styles
  summaryCard: {
    backgroundColor: "#fff7ed",
    borderWidth: 1,
    borderColor: Theme.colors.primaryLight,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.md,
    gap: Theme.spacing.xs,
  },
  summaryService: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  summaryTime: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.primary,
    fontWeight: "bold",
  },
  summaryPrice: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
  },
  summaryAdvance: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.success,
    fontWeight: "bold",
    marginTop: 4,
  },
  formCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    paddingHorizontal: Theme.spacing.sm,
    height: 45,
    backgroundColor: Theme.colors.background,
    fontSize: Theme.typography.sizes.md,
    color: Theme.colors.textPrimary,
  },
  inputSublabel: {
    fontSize: 9,
    color: Theme.colors.textMuted,
    marginTop: -2,
    marginBottom: 2,
  },
  formActions: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.md,
  },
  backStepBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Theme.colors.cardBackground,
  },
  backStepBtnText: {
    color: Theme.colors.textSecondary,
    fontWeight: "bold",
  },
  submitBookingBtn: {
    flex: 2,
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBookingBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
  },

  // Step 3 styles (Razorpay)
  razorpayCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  rpHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#f1f5f9",
    paddingBottom: Theme.spacing.sm,
  },
  rpLogo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#3399ff",
  },
  rpBadge: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  rpBadgeText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#d97706",
  },
  rpMerchant: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },
  rpAmount: {
    fontSize: Theme.typography.sizes.jumbo,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    textAlign: "center",
    marginVertical: Theme.spacing.xs,
  },
  rpPayMethodLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: Theme.colors.textMuted,
    letterSpacing: 1,
  },
  rpOptionGrid: {
    gap: Theme.spacing.sm,
  },
  rpOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.md,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
  },
  rpOptionSelected: {
    borderColor: "#3399ff",
    backgroundColor: "#f0f9ff",
  },
  rpOptionText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textPrimary,
    fontWeight: "bold",
  },
  rpOptionTextSelected: {
    color: "#0369a1",
  },
  upiForm: {
    gap: Theme.spacing.xs,
    marginTop: Theme.spacing.xs,
  },
  upiLabel: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "bold",
    color: Theme.colors.textSecondary,
  },
  upiInput: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.sm,
    fontSize: Theme.typography.sizes.sm,
  },
  payNowBtn: {
    backgroundColor: "#3399ff",
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    marginTop: Theme.spacing.md,
  },
  payNowBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  rpLoader: {
    alignItems: "center",
    paddingVertical: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  rpLoaderText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
  },

  // Step 4 styles
  successHeader: {
    alignItems: "center",
    marginVertical: Theme.spacing.md,
    gap: Theme.spacing.xs,
  },
  successCheck: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Theme.colors.success,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  successTitle: {
    fontSize: Theme.typography.sizes.xl,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  successSubtitle: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },
  ticketCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  ticketSection: {
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
    paddingBottom: Theme.spacing.sm,
    gap: 2,
  },
  ticketLabel: {
    fontSize: 9,
    color: Theme.colors.textMuted,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  ticketValue: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  whatsappSimCard: {
    backgroundColor: "#075e54", // WhatsApp Teal
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: "#128c7e",
    overflow: "hidden",
  },
  waHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#128c7e",
    padding: Theme.spacing.sm,
  },
  waTitle: {
    color: "#ffffff",
    fontSize: 11,
    fontWeight: "bold",
  },
  waContent: {
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  waMessageHeader: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#dcf8c6",
  },
  waMessageText: {
    fontSize: Theme.typography.sizes.xs,
    color: "#ffffff",
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    marginVertical: Theme.spacing.xs,
  },
  restartBtn: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    marginTop: Theme.spacing.md,
  },
  restartBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
  textWhite: {
    color: "#ffffff",
  },
  textMuted: {
    color: Theme.colors.textMuted,
  },
});
export default ClientBookingScreen;
