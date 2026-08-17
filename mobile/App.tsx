import React, { useState } from "react";
import { StyleSheet, Text, View, ActivityIndicator, TouchableOpacity, SafeAreaView, Platform } from "react-native";
import { StatusBar } from "expo-status-bar";
import { MockDataProvider, useMockData } from "./src/context/MockDataContext";
import { Theme } from "./src/theme/Theme";
import { LandingScreen } from "./src/screens/LandingScreen";
import { ClientDirectoryScreen } from "./src/screens/ClientDirectoryScreen";
import { ClientBookingScreen } from "./src/screens/ClientBookingScreen";
import { ProfessionalPortalScreen } from "./src/screens/ProfessionalPortalScreen";
import { DashboardScreen } from "./src/screens/DashboardScreen";
import { BookingsScreen } from "./src/screens/BookingsScreen";
import { ServicesScreen } from "./src/screens/ServicesScreen";
import { AvailabilityScreen } from "./src/screens/AvailabilityScreen";
import { SettingsScreen } from "./src/screens/SettingsScreen";
import { Feather } from "@expo/vector-icons";

// App Inner Controller
function AppContent() {
  const { loaded } = useMockData();
  const [persona, setPersona] = useState<"landing" | "client_directory" | "client_book" | "professional_portal" | "professional_dashboard">("landing");
  const [selectedProfessionalId, setSelectedProfessionalId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"Home" | "Bookings" | "Services" | "Availability" | "Settings">("Home");

  // Show loading indicator while AsyncStorage loads
  if (!loaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
        <Text style={styles.loadingText}>Initializing Slotly Sandbox...</Text>
      </View>
    );
  }

  // Render Marketing Landing Page
  if (persona === "landing") {
    return (
      <LandingScreen
        onEnterClient={() => setPersona("client_directory")}
        onEnterProfessional={() => setPersona("professional_portal")}
      />
    );
  }

  // Render Client Search Directory
  if (persona === "client_directory") {
    return (
      <ClientDirectoryScreen
        onBackToLanding={() => setPersona("landing")}
        onSelectProfessional={(id) => {
          setSelectedProfessionalId(id);
          setPersona("client_book");
        }}
      />
    );
  }

  // Render Client Booking Flow
  if (persona === "client_book") {
    return (
      <ClientBookingScreen
        professionalId={selectedProfessionalId}
        onBackToDirectory={() => setPersona("client_directory")}
      />
    );
  }

  // Render Professional Login & Registration Portal
  if (persona === "professional_portal") {
    return (
      <ProfessionalPortalScreen
        onBackToLanding={() => setPersona("landing")}
        onLoginSuccess={() => {
          setActiveTab("Home");
          setPersona("professional_dashboard");
        }}
      />
    );
  }

  // Render Active Tab Component for Professional
  const renderTabContent = () => {
    switch (activeTab) {
      case "Home":
        return (
          <DashboardScreen
            onNavigateToTab={(tab) => {
              if (tab === "Bookings" || tab === "Services" || tab === "Availability" || tab === "Settings") {
                setActiveTab(tab);
              } else {
                setActiveTab("Home");
              }
            }}
            onLogout={() => setPersona("professional_portal")}
          />
        );
      case "Bookings":
        return <BookingsScreen />;
      case "Services":
        return <ServicesScreen />;
      case "Availability":
        return <AvailabilityScreen />;
      case "Settings":
        return <SettingsScreen />;
    }
  };

  return (
    <SafeAreaView style={styles.proContainer}>
      <StatusBar style="dark" />
      
      {/* Header Title Bar */}
      <View style={styles.titleBar}>
        <Text style={styles.titleBarText}>
          {activeTab === "Home" ? "SLOTLY" : activeTab}
        </Text>
        <Text style={styles.titleBarMode}>PROFESSIONAL MODE</Text>
      </View>

      {/* Main Screen View */}
      <View style={styles.screenWrapper}>
        {renderTabContent()}
      </View>

      {/* Premium Bottom Navigation Tab Bar */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === "Home" && styles.tabItemActive]}
          onPress={() => setActiveTab("Home")}
        >
          <Feather name="home" size={20} color={activeTab === "Home" ? Theme.colors.primary : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "Home" && styles.tabLabelActive]}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === "Bookings" && styles.tabItemActive]}
          onPress={() => setActiveTab("Bookings")}
        >
          <Feather name="calendar" size={20} color={activeTab === "Bookings" ? Theme.colors.primary : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "Bookings" && styles.tabLabelActive]}>Bookings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === "Services" && styles.tabItemActive]}
          onPress={() => setActiveTab("Services")}
        >
          <Feather name="briefcase" size={20} color={activeTab === "Services" ? Theme.colors.primary : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "Services" && styles.tabLabelActive]}>Services</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === "Availability" && styles.tabItemActive]}
          onPress={() => setActiveTab("Availability")}
        >
          <Feather name="sliders" size={20} color={activeTab === "Availability" ? Theme.colors.primary : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "Availability" && styles.tabLabelActive]}>Hours</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabItem, activeTab === "Settings" && styles.tabItemActive]}
          onPress={() => setActiveTab("Settings")}
        >
          <Feather name="user" size={20} color={activeTab === "Settings" ? Theme.colors.primary : Theme.colors.textSecondary} />
          <Text style={[styles.tabLabel, activeTab === "Settings" && styles.tabLabelActive]}>Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

// Root App Entry Wrapping Mock Data Provider
export default function App() {
  return (
    <MockDataProvider>
      <AppContent />
    </MockDataProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: Theme.spacing.md,
  },
  loadingText: {
    fontSize: Theme.typography.sizes.sm,
    color: Theme.colors.textSecondary,
    fontWeight: "600",
  },
  proContainer: {
    flex: 1,
    backgroundColor: Theme.colors.cardBackground,
    paddingTop: Platform.OS === "android" ? 30 : 0,
  },
  titleBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.sm,
    backgroundColor: Theme.colors.cardBackground,
    borderBottomWidth: 1,
    borderColor: Theme.colors.border,
  },
  titleBarText: {
    fontSize: Theme.typography.sizes.lg,
    fontWeight: "900",
    color: Theme.colors.textPrimary,
    letterSpacing: 0.5,
  },
  titleBarMode: {
    fontSize: 8,
    fontWeight: "bold",
    color: Theme.colors.primary,
    backgroundColor: Theme.colors.primaryLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Theme.borderRadius.sm,
  },
  screenWrapper: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  tabBar: {
    flexDirection: "row",
    height: 60,
    backgroundColor: Theme.colors.cardBackground,
    borderTopWidth: 1,
    borderColor: Theme.colors.border,
    paddingBottom: Platform.OS === "ios" ? 10 : 0,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 8,
  },
  tabItemActive: {
    // optional background accent or highlight
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: Theme.colors.textSecondary,
    marginTop: 4,
  },
  tabLabelActive: {
    color: Theme.colors.primary,
  },
});
