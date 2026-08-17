import React from "react";
import { StyleSheet, Text, View, TouchableOpacity, Image, SafeAreaView, StatusBar } from "react-native";
import { Theme } from "../theme/Theme";

interface LoginScreenProps {
  onLoginProfessional: () => void;
  onLoginClient: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginProfessional,
  onLoginClient,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        {/* Logo and Header */}
        <View style={styles.headerContainer}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>S</Text>
          </View>
          <Text style={styles.title}>SLOTLY</Text>
          <Text style={styles.tagline}>Appointment Booking for Indian Professionals</Text>
        </View>

        {/* Feature Preview Card */}
        <View style={styles.previewCard}>
          <Text style={styles.cardTitle}>Pre-seeded Sandbox Profile</Text>
          <View style={styles.profileRow}>
            <Image
              source={{ uri: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=150&h=150&fit=crop" }}
              style={styles.avatar}
            />
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>Dr. Priya Sen</Text>
              <Text style={styles.profileProfession}>Clinical Dietitian & Nutritionist</Text>
              <Text style={styles.profileLocation}>Salt Lake, Sector V, Kolkata</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionContainer}>
          <Text style={styles.sectionTitle}>Select Sandbox Persona</Text>
          
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            activeOpacity={0.8}
            onPress={onLoginProfessional}
          >
            <Text style={styles.primaryButtonText}>Sign In as Dr. Priya Sen</Text>
            <Text style={styles.buttonSubtext}>Manage schedule, bookings & services</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            activeOpacity={0.8}
            onPress={onLoginClient}
          >
            <Text style={styles.secondaryButtonText}>Open Client Booking Simulator</Text>
            <Text style={styles.secondaryButtonSubtext}>Simulate client booking & payments</Text>
          </TouchableOpacity>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Powered by Slotly • Kolkata, India</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: Theme.spacing.lg,
    justifyContent: "space-between",
    paddingVertical: Theme.spacing.xl,
  },
  headerContainer: {
    alignItems: "center",
    marginTop: Theme.spacing.xl,
  },
  logoBadge: {
    height: 64,
    width: 64,
    borderRadius: Theme.borderRadius.xl,
    backgroundColor: Theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
  },
  logoText: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "900",
  },
  title: {
    fontSize: Theme.typography.sizes.jumbo,
    fontWeight: "900",
    color: Theme.colors.textPrimary,
    letterSpacing: 1,
    marginTop: Theme.spacing.sm,
  },
  tagline: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    marginTop: Theme.spacing.xs,
    paddingHorizontal: Theme.spacing.md,
  },
  previewCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    shadowColor: Theme.colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    marginVertical: Theme.spacing.lg,
  },
  cardTitle: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "700",
    color: Theme.colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: Theme.spacing.sm,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: Theme.borderRadius.round,
    marginRight: Theme.spacing.md,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  profileProfession: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    marginTop: 2,
  },
  profileLocation: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textMuted,
    marginTop: 4,
  },
  actionContainer: {
    gap: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
  },
  sectionTitle: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "700",
    color: Theme.colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
    textAlign: "center",
    marginBottom: Theme.spacing.xs,
  },
  button: {
    borderRadius: Theme.borderRadius.lg,
    paddingVertical: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  primaryButton: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
    shadowColor: Theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
  },
  buttonSubtext: {
    color: "#ffedd5",
    fontSize: Theme.typography.sizes.xs,
    marginTop: 2,
  },
  secondaryButton: {
    backgroundColor: Theme.colors.cardBackground,
    borderColor: Theme.colors.border,
  },
  secondaryButtonText: {
    color: Theme.colors.primary,
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
  },
  secondaryButtonSubtext: {
    color: Theme.colors.textSecondary,
    fontSize: Theme.typography.sizes.xs,
    marginTop: 2,
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textMuted,
  },
});
