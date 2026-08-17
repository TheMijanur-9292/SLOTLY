import React from "react";
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Image, SafeAreaView } from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

interface DashboardScreenProps {
  onNavigateToTab: (tabName: string) => void;
  onLogout: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  onNavigateToTab,
  onLogout,
}) => {
  const { profile, bookings, services } = useMockData();

  // Calculations
  const todayStr = new Date().toISOString().split("T")[0];
  const activeServices = services.filter((s) => s.is_active).length;
  
  const todayBookings = bookings.filter(
    (b) => b.appointment_date === todayStr && b.status !== "cancelled"
  );
  
  const upcomingBookings = bookings.filter(
    (b) => b.appointment_date >= todayStr && b.status === "confirmed"
  );
  
  const pendingPayments = bookings.filter(
    (b) => b.status === "pending_payment"
  ).length;

  const totalRevenue = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((acc, curr) => acc + curr.amount_paid, 0);

  // Take the next 3 bookings chronologically
  const sortedUpcoming = [...bookings]
    .filter((b) => b.appointment_date >= todayStr && b.status !== "cancelled")
    .sort((a, b) => {
      const dateA = `${a.appointment_date}T${a.appointment_time}`;
      const dateB = `${b.appointment_date}T${b.appointment_time}`;
      return dateA.localeCompare(dateB);
    })
    .slice(0, 3);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.profileRow}>
          <Image source={{ uri: profile.photo_url }} style={styles.avatar} />
          <View style={styles.profileText}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{profile.name}</Text>
              <View style={[styles.planBadge, profile.plan === "pro" ? styles.proBadge : styles.freeBadge]}>
                <Text style={styles.planText}>{profile.plan.toUpperCase()}</Text>
              </View>
            </View>
            <Text style={styles.subtext}>{profile.profession}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
          <Feather name="log-out" size={20} color={Theme.colors.danger} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.iconWrapper, { backgroundColor: Theme.colors.primaryLight }]}>
              <Feather name="calendar" size={18} color={Theme.colors.primary} />
            </View>
            <Text style={styles.statNumber}>{todayBookings.length}</Text>
            <Text style={styles.statLabel}>Today's Bookings</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.iconWrapper, { backgroundColor: Theme.colors.successLight }]}>
              <Feather name="dollar-sign" size={18} color={Theme.colors.success} />
            </View>
            <Text style={styles.statNumber}>₹{totalRevenue}</Text>
            <Text style={styles.statLabel}>Earnings Collected</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.iconWrapper, { backgroundColor: Theme.colors.accentLight }]}>
              <Feather name="clock" size={18} color={Theme.colors.accent} />
            </View>
            <Text style={styles.statNumber}>{pendingPayments}</Text>
            <Text style={styles.statLabel}>Pending Payments</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.iconWrapper, { backgroundColor: "#e0f2fe" }]}>
              <Feather name="briefcase" size={18} color="#0284c7" />
            </View>
            <Text style={styles.statNumber}>{activeServices}</Text>
            <Text style={styles.statLabel}>Active Services</Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
        </View>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => onNavigateToTab("Services")}>
            <View style={[styles.actionIconBg, { backgroundColor: "#ede9fe" }]}>
              <Feather name="plus" size={20} color="#7c3aed" />
            </View>
            <Text style={styles.actionLabel}>Add Service</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => onNavigateToTab("Availability")}>
            <View style={[styles.actionIconBg, { backgroundColor: "#e0f2fe" }]}>
              <Feather name="sliders" size={20} color="#0284c7" />
            </View>
            <Text style={styles.actionLabel}>Edit Hours</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => onNavigateToTab("Availability")}>
            <View style={[styles.actionIconBg, { backgroundColor: "#fee2e2" }]}>
              <Feather name="slash" size={20} color="#dc2626" />
            </View>
            <Text style={styles.actionLabel}>Block Dates</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionCard} onPress={() => onNavigateToTab("Settings")}>
            <View style={[styles.actionIconBg, { backgroundColor: "#f3f4f6" }]}>
              <Feather name="settings" size={20} color="#4b5563" />
            </View>
            <Text style={styles.actionLabel}>Profile Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Upcoming Bookings Preview */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Next Appointments</Text>
          <TouchableOpacity onPress={() => onNavigateToTab("Bookings")}>
            <Text style={styles.seeAllText}>View All ({bookings.length})</Text>
          </TouchableOpacity>
        </View>

        {sortedUpcoming.length === 0 ? (
          <View style={styles.emptyCard}>
            <Feather name="calendar" size={32} color={Theme.colors.textMuted} />
            <Text style={styles.emptyText}>No upcoming appointments scheduled.</Text>
          </View>
        ) : (
          <View style={styles.bookingsContainer}>
            {sortedUpcoming.map((booking) => {
              const service = services.find((s) => s.id === booking.service_id);
              const isToday = booking.appointment_date === todayStr;
              return (
                <View key={booking.id} style={styles.bookingRowCard}>
                  <View style={styles.bookingCardHeader}>
                    <View style={styles.clientInfo}>
                      <Text style={styles.clientName}>{booking.client_name}</Text>
                      <Text style={styles.serviceName}>{service?.name || "Service"}</Text>
                    </View>
                    <View style={[styles.statusBadge, styles[booking.status]]}>
                      <Text style={[styles.statusText, styles[`${booking.status}Text`]]}>
                        {booking.status.replace("_", " ")}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.bookingCardFooter}>
                    <View style={styles.timeInfo}>
                      <Feather name="clock" size={12} color={Theme.colors.textSecondary} />
                      <Text style={styles.timeText}>
                        {booking.appointment_time} - {booking.end_time}
                      </Text>
                      {isToday && (
                        <View style={styles.todayIndicator}>
                          <Text style={styles.todayIndicatorText}>TODAY</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.dateText}>{booking.appointment_date}</Text>
                  </View>
                </View>
              );
            })}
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
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Theme.colors.cardBackground,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: Theme.borderRadius.round,
    marginRight: Theme.spacing.md,
  },
  profileText: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  name: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  planBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Theme.borderRadius.sm,
    marginLeft: Theme.spacing.sm,
  },
  proBadge: {
    backgroundColor: Theme.colors.primaryLight,
  },
  freeBadge: {
    backgroundColor: Theme.colors.border,
  },
  planText: {
    fontSize: 9,
    fontWeight: "bold",
    color: Theme.colors.primaryDark,
  },
  subtext: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  logoutButton: {
    padding: Theme.spacing.sm,
  },
  scrollContent: {
    padding: Theme.spacing.lg,
    gap: Theme.spacing.lg,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Theme.spacing.md,
  },
  statCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    flex: 1,
    minWidth: "45%",
    borderWidth: 1,
    borderColor: Theme.colors.border,
    shadowColor: Theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.sm,
  },
  statNumber: {
    fontSize: Theme.typography.sizes.xl,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  statLabel: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  seeAllText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.primary,
    fontWeight: "600",
  },
  actionsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Theme.spacing.md,
  },
  actionCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.sm,
    alignItems: "center",
    flex: 1,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  actionIconBg: {
    width: 40,
    height: 40,
    borderRadius: Theme.borderRadius.round,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Theme.spacing.xs,
  },
  actionLabel: {
    fontSize: 10,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    textAlign: "center",
  },
  bookingsContainer: {
    gap: Theme.spacing.md,
  },
  bookingRowCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    gap: Theme.spacing.sm,
  },
  bookingCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  serviceName: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: Theme.spacing.xs,
    borderRadius: Theme.borderRadius.sm,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
    textTransform: "uppercase",
  },
  confirmed: {
    backgroundColor: Theme.colors.successLight,
  },
  confirmedText: {
    color: Theme.colors.success,
  },
  pending_payment: {
    backgroundColor: Theme.colors.accentLight,
  },
  pending_paymentText: {
    color: Theme.colors.accent,
  },
  completed: {
    backgroundColor: "#e0f2fe",
  },
  completedText: {
    color: "#0284c7",
  },
  cancelled: {
    backgroundColor: Theme.colors.dangerLight,
  },
  cancelledText: {
    color: Theme.colors.danger,
  },
  no_show: {
    backgroundColor: "#f1f5f9",
  },
  no_showText: {
    color: "#64748b",
  },
  bookingCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderColor: Theme.colors.borderLight,
    paddingTop: Theme.spacing.sm,
  },
  timeInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
  },
  todayIndicator: {
    backgroundColor: Theme.colors.primaryLight,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
  },
  todayIndicatorText: {
    fontSize: 8,
    fontWeight: "bold",
    color: Theme.colors.primary,
  },
  dateText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textMuted,
  },
  emptyCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.xl,
    alignItems: "center",
    gap: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  emptyText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
  },
});
