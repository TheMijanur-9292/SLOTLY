import React, { useState } from "react";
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
} from "react-native";
import { Theme } from "../theme/Theme";
import { useMockData } from "../context/MockDataContext";
import { Feather } from "@expo/vector-icons";

export const SettingsScreen: React.FC = () => {
  const { profile, updateProfile, resetToDefault } = useMockData();

  // Profile Form State
  const [name, setName] = useState(profile.name);
  const [profession, setProfession] = useState(profile.profession);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location);
  const [photoUrl, setPhotoUrl] = useState(profile.photo_url);
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp_number);
  const [instagram, setInstagram] = useState(profile.instagram_url);
  const [upiId, setUpiId] = useState(profile.razorpay_account_id); // UPI ID / Payment ID

  const handleSaveProfile = async () => {
    if (!name.trim() || !profession.trim() || !whatsapp.trim()) {
      Alert.alert("Required Fields", "Name, Profession, and WhatsApp number are required.");
      return;
    }

    const updates = {
      name,
      profession,
      bio,
      location,
      photo_url: photoUrl,
      whatsapp_number: whatsapp,
      instagram_url: instagram,
      razorpay_account_id: upiId,
    };

    try {
      await updateProfile(updates);
      Alert.alert("Success", "Profile settings updated successfully.");
    } catch (e) {
      Alert.alert("Error", "Failed to update profile.");
    }
  };

  const handleTogglePlan = async () => {
    const nextPlan = profile.plan === "free" ? "pro" as const : "free" as const;
    try {
      await updateProfile({ plan: nextPlan });
      Alert.alert("Plan Changed", `You are now on the Slotly ${nextPlan.toUpperCase()} plan.`);
    } catch (e) {
      Alert.alert("Error", "Failed to change plan.");
    }
  };

  const handleResetApp = () => {
    Alert.alert(
      "Reset App Sandbox",
      "This will restore all profile settings, services, and bookings to default Kolkata dietitian demo values. Continue?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Yes, Reset All",
          style: "destructive",
          onPress: async () => {
            await resetToDefault();
            setName(profile.name);
            setProfession(profile.profession);
            setBio(profile.bio);
            setLocation(profile.location);
            setPhotoUrl(profile.photo_url);
            setWhatsapp(profile.whatsapp_number);
            setInstagram(profile.instagram_url);
            setUpiId(profile.razorpay_account_id);
            Alert.alert("Reset Complete", "App state reset to defaults.");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Profile Card / Photo Preview */}
        <View style={styles.card}>
          <View style={styles.avatarSection}>
            <Image source={{ uri: photoUrl || "https://via.placeholder.com/150" }} style={styles.avatar} />
            <Text style={styles.avatarSubtext}>Profile Photo Preview</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Photo URL</Text>
            <TextInput
              style={styles.textInput}
              value={photoUrl}
              onChangeText={setPhotoUrl}
              placeholder="https://example.com/avatar.jpg"
            />
          </View>
        </View>

        {/* Profile Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Professional Information</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Full Name*</Text>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              placeholder="Dr. Priya Sen"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Profession / Specialty*</Text>
            <TextInput
              style={styles.textInput}
              value={profession}
              onChangeText={setProfession}
              placeholder="Clinical Dietitian"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Bio / Description</Text>
            <TextInput
              style={[styles.textInput, { height: 80, textAlignVertical: "top" }]}
              value={bio}
              onChangeText={setBio}
              placeholder="Brief professional summary..."
              multiline
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Clinic Location / Address</Text>
            <TextInput
              style={styles.textInput}
              value={location}
              onChangeText={setLocation}
              placeholder="Salt Lake, Sector V, Kolkata"
            />
          </View>
        </View>

        {/* Contact & Social Links */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Contact & Social Links</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>WhatsApp Contact Number*</Text>
            <TextInput
              style={styles.textInput}
              value={whatsapp}
              onChangeText={setWhatsapp}
              placeholder="+919830098300"
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Instagram Profile URL</Text>
            <TextInput
              style={styles.textInput}
              value={instagram}
              onChangeText={setInstagram}
              placeholder="https://instagram.com/handle"
            />
          </View>
        </View>

        {/* Payment UPI Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Payment Integration (India)</Text>
          <Text style={styles.cardSubtitle}>
            Configure your UPI VPA to receive booking advances directly to your bank account.
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>UPI VPA ID (for Razorpay / BHIM)</Text>
            <TextInput
              style={styles.textInput}
              value={upiId}
              onChangeText={setUpiId}
              placeholder="drpriya@okaxis"
              autoCapitalize="none"
            />
          </View>
          
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
            <Text style={styles.saveBtnText}>Save Profile & Settings</Text>
          </TouchableOpacity>
        </View>

        {/* Subscription Plan details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Subscription Plan</Text>
          
          <View style={styles.planStatusRow}>
            <View>
              <Text style={styles.planLabel}>CURRENT PLAN</Text>
              <Text style={styles.planValue}>
                Slotly {profile.plan === "pro" ? "Pro Professional" : "Basic Free"}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.planToggleBtn,
                profile.plan === "pro" ? styles.planToggleBtnPro : styles.planToggleBtnFree,
              ]}
              onPress={handleTogglePlan}
            >
              <Text style={styles.planToggleText}>
                {profile.plan === "pro" ? "Downgrade" : "Upgrade to Pro"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Pricing Grid details */}
          <View style={styles.pricingDetails}>
            <View style={styles.pricingColumn}>
              <Text style={styles.pricingTitle}>FREE</Text>
              <Text style={styles.pricingPrice}>₹0</Text>
              <Text style={styles.pricingBullet}>• Max 3 Services</Text>
              <Text style={styles.pricingBullet}>• Basic Dashboard</Text>
              <Text style={styles.pricingBullet}>• Standard client page</Text>
              <Text style={styles.pricingBullet}>• 2% transaction fee</Text>
            </View>

            <View style={[styles.pricingColumn, styles.pricingColumnActive]}>
              <Text style={styles.pricingTitleActive}>PRO</Text>
              <Text style={styles.pricingPriceActive}>₹499/mo</Text>
              <Text style={styles.pricingBullet}>• Unlimited Services</Text>
              <Text style={styles.pricingBullet}>• WhatsApp Reminders</Text>
              <Text style={styles.pricingBullet}>• Custom UPI Branding</Text>
              <Text style={styles.pricingBullet}>• 0% transaction fee</Text>
            </View>
          </View>
        </View>

        {/* Reset Sandbox */}
        <TouchableOpacity style={styles.resetBtn} onPress={handleResetApp}>
          <Feather name="refresh-cw" size={14} color={Theme.colors.danger} />
          <Text style={styles.resetBtnText}>Reset Sandbox Data</Text>
        </TouchableOpacity>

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
    padding: Theme.spacing.lg,
    gap: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxl,
  },
  card: {
    backgroundColor: Theme.colors.cardBackground,
    borderRadius: Theme.borderRadius.lg,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    shadowColor: Theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
    gap: Theme.spacing.md,
  },
  cardTitle: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: Theme.typography.sizes.xs,
    color: Theme.colors.textSecondary,
    marginTop: -Theme.spacing.xs,
    marginBottom: Theme.spacing.xs,
  },
  avatarSection: {
    alignItems: "center",
    marginVertical: Theme.spacing.xs,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: Theme.borderRadius.round,
    borderWidth: 2,
    borderColor: Theme.colors.primaryLight,
  },
  avatarSubtext: {
    fontSize: 10,
    color: Theme.colors.textMuted,
    marginTop: Theme.spacing.xs,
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
  saveBtn: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.borderRadius.md,
    alignItems: "center",
    marginTop: Theme.spacing.xs,
  },
  saveBtnText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: Theme.typography.sizes.sm,
  },
  planStatusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: Theme.colors.borderLight,
    padding: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.border,
  },
  planLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: Theme.colors.textMuted,
    letterSpacing: 1,
  },
  planValue: {
    fontSize: Theme.typography.sizes.md,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
    marginTop: 2,
  },
  planToggleBtn: {
    paddingVertical: Theme.spacing.sm,
    paddingHorizontal: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
  },
  planToggleBtnFree: {
    backgroundColor: Theme.colors.primary,
  },
  planToggleBtnPro: {
    backgroundColor: Theme.colors.dangerLight,
  },
  planToggleText: {
    color: "#ffffff",
    fontWeight: "bold",
    fontSize: Theme.typography.sizes.sm,
  },
  pricingDetails: {
    flexDirection: "row",
    gap: Theme.spacing.md,
    marginTop: Theme.spacing.sm,
  },
  pricingColumn: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    borderWidth: 1,
    borderColor: Theme.colors.border,
    borderRadius: Theme.borderRadius.md,
    padding: Theme.spacing.md,
    alignItems: "center",
    gap: 4,
  },
  pricingColumnActive: {
    borderColor: Theme.colors.primary,
    backgroundColor: "#fff7ed",
  },
  pricingTitle: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.textSecondary,
  },
  pricingTitleActive: {
    fontSize: Theme.typography.sizes.sm,
    fontWeight: "bold",
    color: Theme.colors.primary,
  },
  pricingPrice: {
    fontSize: Theme.typography.sizes.lg,
    fontWeight: "bold",
    color: Theme.colors.textPrimary,
  },
  pricingPriceActive: {
    fontSize: Theme.typography.sizes.lg,
    fontWeight: "bold",
    color: Theme.colors.primaryDark,
  },
  pricingBullet: {
    fontSize: 10,
    color: Theme.colors.textSecondary,
    textAlign: "left",
    alignSelf: "flex-start",
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: Theme.spacing.md,
    borderRadius: Theme.borderRadius.md,
    borderWidth: 1,
    borderColor: Theme.colors.dangerLight,
    backgroundColor: Theme.colors.cardBackground,
  },
  resetBtnText: {
    color: Theme.colors.danger,
    fontWeight: "bold",
    fontSize: Theme.typography.sizes.sm,
  },
});
export default SettingsScreen;
