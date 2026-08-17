import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Linking,
  Modal,
  TextInput,
  SafeAreaView,
  Alert,
} from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData, Booking, Service } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

export const BookingsScreen: React.FC = () => {
  const { bookings, services, updateBookingStatus, rescheduleBooking, availability } = useMockData();
  const [activeTab, setActiveTab] = useState<"today" | "upcoming" | "history">("today");

  // State for modals
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");

  const todayStr = new Date().toISOString().split("T")[0];

  // Filtering bookings
  const filteredBookings = bookings.filter((b) => {
    if (activeTab === "today") {
      return b.appointment_date === todayStr && b.status !== "cancelled";
    } else if (activeTab === "upcoming") {
      return b.appointment_date > todayStr && b.status !== "cancelled" && b.status !== "completed";
    } else {
      // History: cancelled, completed, no-show, or past confirmed
      return (
        b.status === "cancelled" ||
        b.status === "completed" ||
        b.status === "no_show" ||
        b.appointment_date < todayStr
      );
    }
  });

  // Sort bookings
  const sortedBookings = [...filteredBookings].sort((a, b) => {
    const timeA = `${a.appointment_date}T${a.appointment_time}`;
    const timeB = `${b.appointment_date}T${b.appointment_time}`;
    if (activeTab === "history") {
      return timeB.localeCompare(timeA); // reverse chronological for history
    }
    return timeA.localeCompare(timeB); // chronological for upcoming/today
  });

  const handleWhatsApp = (phone: string, clientName: string, bookingDate: string, bookingTime: string) => {
    const cleanPhone = phone.replace(/[^0-9+]/g, "");
    const message = `Hello ${clientName}, this is Dr. Priya Sen's assistant confirming your appointment on ${bookingDate} at ${bookingTime}.`;
    const url = `whatsapp://send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;
    
    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          // Fallback to web link
          Linking.openURL(`https://wa.me/${cleanPhone.replace("+", "")}?text=${encodeURIComponent(message)}`);
        }
      })
      .catch(() => {
        Alert.alert("Error", "Could not open WhatsApp.");
      });
  };

  const handleConfirmPayment = (id: string) => {
    Alert.alert("Confirm Payment", "Mark this booking as paid & confirmed?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Yes, Confirm",
        onPress: () => {
          updateBookingStatus(id, "confirmed");
        },
      },
    ]);
  };

  const openCancelModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setCancelReason("");
    setCancelModalVisible(true);
  };

  const handleCancelBooking = () => {
    if (!selectedBooking) return;
    if (!cancelReason.trim()) {
      Alert.alert("Required", "Please provide a reason for cancellation.");
      return;
    }
    updateBookingStatus(selectedBooking.id, "cancelled", cancelReason, "professional");
    setCancelModalVisible(false);
    setSelectedBooking(null);
    Alert.alert("Success", "Booking has been cancelled.");
  };

  const openRescheduleModal = (booking: Booking) => {
    setSelectedBooking(booking);
    setNewDate(booking.appointment_date);
    setNewTime(booking.appointment_time);
    setRescheduleModalVisible(true);
  };

  const handleRescheduleBooking = () => {
    if (!selectedBooking || !newDate || !newTime) return;

    // Calculate end time
    const service = services.find((s) => s.id === selectedBooking.service_id);
    const duration = service ? service.duration_minutes : 30;

    const [hours, minutes] = newTime.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes + duration;
    const endHours = Math.floor(totalMinutes / 60) % 24;
    const endMins = totalMinutes % 60;
    const endTimeStr = `${endHours.toString().padStart(2, "0")}:${endMins.toString().padStart(2, "0")}`;

    rescheduleBooking(selectedBooking.id, newDate, newTime, endTimeStr);
    setRescheduleModalVisible(false);
    setSelectedBooking(null);
    Alert.alert("Success", "Booking rescheduled successfully.");
  };

  const handleCompleteBooking = (id: string) => {
    updateBookingStatus(id, "completed");
    Alert.alert("Success", "Booking marked as completed.");
  };

  const handleNoShowBooking = (id: string) => {
    updateBookingStatus(id, "no_show");
    Alert.alert("No-Show", "Booking marked as Client No-Show.");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "today" && styles.tabButtonActive]}
          onPress={() => setActiveTab("today")}
        >
          <Text style={[styles.tabText, activeTab === "today" && styles.tabTextActive]}>Today</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "upcoming" && styles.tabButtonActive]}
          onPress={() => setActiveTab("upcoming")}
        >
          <Text style={[styles.tabText, activeTab === "upcoming" && styles.tabTextActive]}>Upcoming</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === "history" && styles.tabButtonActive]}
          onPress={() => setActiveTab("history")}
        >
          <Text style={[styles.tabText, activeTab === "history" && styles.tabTextActive]}>History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {sortedBookings.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="calendar" size={48} color={Theme.colors.textMuted} />
            <Text style={styles.emptyTitle}>No bookings found</Text>
            <Text style={styles.emptySubtitle}>
              {activeTab === "today"
                ? "You have no appointments scheduled for today."
                : activeTab === "upcoming"
                ? "No upcoming bookings scheduled for future dates."
                : "No past or cancelled bookings in your archive."}
            </Text>
          </View>
        ) : (
          sortedBookings.map((booking) => {
            const service = services.find((s) => s.id === booking.service_id);
            return (
              <View key={booking.id} style={styles.bookingCard}>
                {/* Status Bar */}
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.dateLabel}>
                      {booking.appointment_date} @ {booking.appointment_time} - {booking.end_time}
                    </Text>
                    <Text style={styles.serviceName}>{service?.name || "Deleted Service"}</Text>
                  </View>
                  <View style={[styles.statusBadge, styles[booking.status]]}>
                    <Text style={[styles.statusText, styles[`${booking.status}Text`]]}>
                      {booking.status.replace("_", " ")}
                    </Text>
                  </View>
                </View>

                {/* Client Info */}
                <View style={styles.clientDetails}>
                  <Text style={styles.clientLabel}>CLIENT DETAILS</Text>
                  <Text style={styles.clientName}>{booking.client_name}</Text>
                  <Text style={styles.clientPhone}>{booking.client_phone}</Text>
                  {booking.client_notes ? (
                    <Text style={styles.clientNotes}>“{booking.client_notes}”</Text>
                  ) : null}
                </View>

                {/* Financial Summary */}
                <View style={styles.priceRow}>
                  <View>
                    <Text style={styles.priceLabel}>TOTAL AMOUNT</Text>
                    <Text style={styles.priceValue}>₹{booking.amount_total}</Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={styles.priceLabel}>ADVANCE PAID</Text>
                    <Text style={styles.paidValue}>₹{booking.amount_paid}</Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.actionsContainer}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.whatsappButton]}
                    onPress={() =>
                      handleWhatsApp(
                        booking.client_phone,
                        booking.client_name,
                        booking.appointment_date,
                        booking.appointment_time
                      )
                    }
                  >
                    <Feather name="message-square" size={14} color="#ffffff" />
                    <Text style={styles.whatsappButtonText}>WhatsApp</Text>
                  </TouchableOpacity>

                  {booking.status === "pending_payment" && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.confirmBtn]}
                      onPress={() => handleConfirmPayment(booking.id)}
                    >
                      <Text style={styles.confirmBtnText}>Confirm Paid</Text>
                    </TouchableOpacity>
                  )}

                  {booking.status === "confirmed" && (
                    <>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.outlineBtn]}
                        onPress={() => openRescheduleModal(booking)}
                      >
                        <Text style={styles.outlineBtnText}>Reschedule</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.cancelBtn]}
                        onPress={() => openCancelModal(booking)}
                      >
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    </>
                  )}

                  {booking.status === "confirmed" && booking.appointment_date <= todayStr && (
                    <View style={styles.completedActions}>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.completeBtn]}
                        onPress={() => handleCompleteBooking(booking.id)}
                      >
                        <Text style={styles.completeBtnText}>Complete</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.actionButton, styles.noShowBtn]}
                        onPress={() => handleNoShowBooking(booking.id)}
                      >
                        <Text style={styles.noShowBtnText}>No-Show</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Cancellation Modal */}
      <Modal animationType="slide" transparent={true} visible={cancelModalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cancel Appointment</Text>
            <Text style={styles.modalSubtitle}>Please enter a reason for cancelling this booking.</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Schedule conflict, Doctor unavailable..."
              value={cancelReason}
              onChangeText={setCancelReason}
              multiline
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelBtn]}
                onPress={() => setCancelModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Go Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmBtn]}
                onPress={handleCancelBooking}
              >
                <Text style={styles.modalConfirmBtnText}>Confirm Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Reschedule Modal */}
      <Modal animationType="slide" transparent={true} visible={rescheduleModalVisible}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Reschedule Appointment</Text>
            <Text style={styles.modalSubtitle}>Modify the appointment date and time.</Text>

            <Text style={styles.inputLabel}>Date (YYYY-MM-DD)</Text>
            <TextInput
              style={[styles.modalInput, { height: 45 }]}
              value={newDate}
              onChangeText={setNewDate}
              placeholder="YYYY-MM-DD"
            />

            <Text style={styles.inputLabel}>Time (HH:MM - 24h format)</Text>
            <TextInput
              style={[styles.modalInput, { height: 45 }]}
              value={newTime}
              onChangeText={setNewTime}
              placeholder="HH:MM"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancelBtn]}
                onPress={() => setRescheduleModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Go Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalConfirmBtn, { backgroundColor: Theme.colors.primary }]}
                onPress={handleRescheduleBooking}
              >
                <Text style={styles.modalConfirmBtnText}>Reschedule</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Theme.colors.cardBackground,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: Theme.spacing.md,
    alignItems: "center",
    borderBottomWidth: 2,
    borderColor: "transparent",
  },
  tabButtonActive: {
    borderColor: Theme.colors.primary,
  },
  tabText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    fontWeight: "600",
  },
  tabTextActive: {
    color: Theme.colors.primary,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  emptyCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Theme.colors.border,
    marginTop: Theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: Theme.typography.sizes.lg,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    marginTop: Theme.spacing.md,
  },
  emptySubtitle: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginTop: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
  },
  bookingCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderColor: Theme.colors.borderLight,
    paddingBottom: Theme.spacing.sm,
  },
  dateLabel: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.primary,
    fontWeight: "bold",
  },
  serviceName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: Theme.borderRadius.sm,
  },
  statusText: {
    fontSize: 9,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  confirmed: { backgroundColor: Theme.colors.successLight },
  confirmedText: { color: Theme.colors.success },
  pending_payment: { backgroundColor: Theme.colors.accentLight },
  pending_paymentText: { color: Theme.colors.accent },
  completed: { backgroundColor: "#e0f2fe" },
  completedText: { color: "#0284c7" },
  cancelled: { backgroundColor: Theme.colors.dangerLight },
  cancelledText: { color: Theme.colors.danger },
  no_show: { backgroundColor: "#f1f5f9" },
  no_showText: { color: "#64748b" },

  clientDetails: {
    backgroundColor: Theme.colors.borderLight,
    padding: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
  },
  clientLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: Theme.colors.textMuted,
    letterSpacing: 1,
  },
  clientName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  clientPhone: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    marginTop: 1,
  },
  clientNotes: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    fontStyle: "italic",
    marginTop: Theme.spacing.xs,
  },

  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: Theme.spacing.xs,
  },
  priceLabel: {
    fontSize: 9,
    color: Theme.colors.textMuted,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  priceValue: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  paidValue: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.success,
  },

  actionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.xs,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    gap: 4,
    minWidth: 90,
  },
  whatsappButton: {
    backgroundColor: "#25d366", // WhatsApp Green
  },
  whatsappButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  confirmBtn: {
    backgroundColor: Theme.colors.success,
  },
  confirmBtnText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "bold",
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: Theme.colors.border,
    backgroundColor: Theme.colors.cardBackground,
  },
  outlineBtnText: {
    color: Theme.colors.textSecondary,
    fontSize: 12,
    fontWeight: "bold",
  },
  cancelBtn: {
    backgroundColor: Theme.colors.dangerLight,
  },
  cancelBtnText: {
    color: Theme.colors.danger,
    fontSize: 12,
    fontWeight: "bold",
  },
  completedActions: {
    flexDirection: "row",
    gap: Theme.spacing.sm,
    width: "100%",
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
    paddingTop: Theme.spacing.sm,
    marginTop: Theme.spacing.xs,
  },
  completeBtn: {
    flex: 1,
    backgroundColor: "#e0f2fe",
  },
  completeBtnText: {
    color: "#0284c7",
    fontSize: 12,
    fontWeight: "bold",
  },
  noShowBtn: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  noShowBtnText: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "bold",
  },

  // Modals styling
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "center",
    alignItems: "center",
    padding: Theme.spacing.lg,
  },
  modalContent: {
    backgroundColor: Theme.colors.cardBackground,
    width: "100%",
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.sm,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: Theme.typography.sizes.lg,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  modalSubtitle: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    marginBottom: Theme.spacing.sm,
  },
  inputLabel: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "bold",
    color: Theme.colors.textSecondary,
    marginTop: Theme.spacing.xs,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.sm,
    height: 80,
    textAlignVertical: "top",
    backgroundColor: Theme.colors.background,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: Theme.spacing.sm,
    marginTop: Theme.spacing.md,
  },
  modalButton: {
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.lg,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelBtn: {
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  modalCancelBtnText: {
    color: Theme.colors.textSecondary,
    fontWeight: "bold",
  },
  modalConfirmBtn: {
    backgroundColor: Theme.colors.danger,
  },
  modalConfirmBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
