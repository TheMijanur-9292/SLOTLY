import React from "react";
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, SafeAreaView, Image } from "react-native";
import { Theme } from "../theme/Theme";
import { Feather } from "@expo/vector-icons";

interface LandingScreenProps {
  onEnterClient: () => void;
  onEnterProfessional: () => void;
}

export const LandingScreen: React.FC<LandingScreenProps> = ({
  onEnterClient,
  onEnterProfessional,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Navigation Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <View style={styles.logoBadge}>
              <Text style={styles.logoText}>S</Text>
            </View>
            <Text style={styles.headerTitle}>SLOTLY</Text>
          </View>
          <View style={styles.indiaTag}>
            <Text style={styles.indiaTagText}>🇮🇳 INDIA</Text>
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTag}>DESIGNED FOR LOCAL INDIAN PROFESSIONALS</Text>
          <Text style={styles.heroTitle}>
            Book me like you book a <Text style={styles.highlightText}>restaurant.</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            Give your clients a custom booking link. No app downloads. No client logins. 
            Real-time WhatsApp confirmations.
          </Text>
        </View>

        {/* Choice Portal Cards */}
        <View style={styles.portalContainer}>
          <TouchableOpacity style={[styles.portalCard, styles.clientCard]} activeOpacity={0.9} onPress={onEnterClient}>
            <View style={[styles.portalIconWrapper, { backgroundColor: Theme.colors.primaryLight }]}>
              <Feather name="search" size={24} color={Theme.colors.primary} />
            </View>
            <View style={styles.portalTextContent}>
              <Text style={styles.portalTitle}>Find & Book Providers</Text>
              <Text style={styles.portalDesc}>Consult dietitians, physiotherapists, accountants, and designers.</Text>
              <View style={styles.actionRow}>
                <Text style={styles.clientActionLink}>Search Directory</Text>
                <Feather name="arrow-right" size={14} color={Theme.colors.primary} />
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.portalCard, styles.professionalCard]} activeOpacity={0.9} onPress={onEnterProfessional}>
            <View style={[styles.portalIconWrapper, { backgroundColor: "#e0f2fe" }]}>
              <Feather name="briefcase" size={24} color="#0284c7" />
            </View>
            <View style={styles.portalTextContent}>
              <Text style={styles.portalTitle}>Are You a Professional?</Text>
              <Text style={styles.portalDesc}>Create your booking page, configure advance payments & manage schedule.</Text>
              <View style={styles.actionRow}>
                <Text style={[styles.clientActionLink, { color: "#0284c7" }]}>Provider Portal</Text>
                <Feather name="arrow-right" size={14} color="#0284c7" />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Features list */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>Why professionals choose Slotly</Text>
          
          <View style={styles.featureItem}>
            <View style={[styles.featureIconBg, { backgroundColor: "#d1fae5" }]}>
              <Feather name="message-square" size={18} color="#10b981" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Automatic WhatsApp Alerts</Text>
              <Text style={styles.featureDesc}>Reminders are sent automatically to clients before sessions to prevent no-shows.</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIconBg, { backgroundColor: "#ffedd5" }]}>
              <Feather name="zap" size={18} color={Theme.colors.primary} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Zero Client Friction</Text>
              <Text style={styles.featureDesc}>Clients secure slots in 4 taps using their name & WhatsApp. No account sign-ups needed.</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIconBg, { backgroundColor: "#f3e8ff" }]}>
              <Feather name="credit-card" size={18} color="#a855f7" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>UPI Advance Payments</Text>
              <Text style={styles.featureDesc}>Collect 25%, 50% or 100% deposit before confirmation to guarantee attendance.</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Slotly Sandbox Client v2.0 • Made in Kolkata</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollContent: {
    paddingBottom: Theme.spacing.xxl,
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
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Theme.spacing.xs,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: Theme.borderRadius.md,
    backgroundColor: Theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "900",
  },
  headerTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "900",
    color: Theme.colors.textPrimary,
    letterSpacing: 0.5,
  },
  indiaTag: {
    backgroundColor: Theme.colors.borderLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Theme.borderRadius.sm,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  indiaTagText: {
    fontSize: 9,
    fontWeight: "bold",
    color: Theme.colors.textSecondary,
  },
  heroSection: {
    alignItems: "center",
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.xl,
    backgroundColor: "#fff7ed",
    borderBottomWidth: 1,
    borderColor: Theme.colors.primaryLight,
  },
  heroTag: {
    fontSize: 9,
    fontWeight: "bold",
    color: Theme.colors.primary,
    letterSpacing: 1,
    marginBottom: Theme.spacing.sm,
  },
  heroTitle: {
    fontSize: Theme.typography.sizes.xxl,
    fontWeight: "900",
    color: Theme.colors.textPrimary,
    textAlign: "center",
    lineHeight: 34,
  },
  highlightText: {
    color: Theme.colors.primary,
  },
  heroSubtitle: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginTop: Theme.spacing.md,
    paddingHorizontal: Theme.spacing.sm,
  },
  portalContainer: {
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  portalCard: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    flexDirection: "row",
    gap: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    shadowColor: Theme.colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  clientCard: {
    borderLeftWidth: 4,
    borderLeftColor: Theme.colors.primary,
  },
  professionalCard: {
    borderLeftWidth: 4,
    borderLeftColor: "#0284c7",
  },
  portalIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  portalTextContent: {
    flex: 1,
    justifyContent: "space-between",
    gap: 4,
  },
  portalTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  portalDesc: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: Theme.spacing.xs,
  },
  clientActionLink: {
    fontSize: Theme.typography.sizes.xs,
    fontWeight: "bold",
    color: Theme.colors.primary,
  },
  featuresSection: {
    paddingHorizontal: Theme.spacing.lg,
    marginTop: Theme.spacing.sm,
    gap: Theme.spacing.md,
  },
  sectionTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    marginBottom: Theme.spacing.xs,
  },
  featureItem: {
    flexDirection: "row",
    gap: Theme.spacing.md,
  },
  featureIconBg: {
    width: 36,
    height: 36,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
    gap: 2,
  },
  featureTitle: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  featureDesc: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    lineHeight: 16,
  },
  footer: {
    alignItems: "center",
    marginTop: Theme.spacing.xxl,
    paddingVertical: Theme.spacing.md,
  },
  footerText: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textMuted,
  },
});
export default LandingScreen;
