// Expo Router is used to move between screens in the app.
import { router } from "expo-router";
// React Native components used to build this screen.
import {
    FlatList,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View
} from "react-native";

// Shared design constants used throughout the app.
import { createSchedule, deleteSchedule, getSchedules, updateActiveSchedule } from "@/db/workouts_schedules";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

// --------------------------------------------------------------------------
// WorkoutsScreen is the main landing page for workout management.
export default function WorkoutsScreen() {
  // Navigation bar functions
  // Navigate to the home page.
  const handleHome = () => {
    router.push("/home");
  };
  // Navigate to the workout section.
  const handleWorkouts = () => {
    router.push("/workouts");
  };

  // Navigate to workout history and progress.
  const handleHistory = () => {
    router.push("/history");
  };

  // Navigate to the user profile screen.
  const handleProfile = () => {
    router.push("/profile");
  };

    // Navigate to the AI Coach screen
  const handleCoach = () => {
    router.push("/coach");
  };
  //------------------------------------------------------------  
  /* 
  CREATE TABLE IF NOT EXISTS schedules (
    schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,

    name TEXT NOT NULL,
    recurrence_type INTEGER,
    is_active INTEGER NOT NULL DEFAULT 1,
  );

  */
  // Schedule and workout state management
  const [schedules, setSchedules] = useState<Array<{
    schedule_id: number;
    user_id: number;
    name: string;
    recurrence_type: number;
    is_active: number;
  }>>([]);

  // For the modals
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newRecurrenceType, setNewRecurrenceType] = useState<0 | 1 | null>(null);

  //------------------------------------------------------------------------

  // Takes the 0 | 1 value to tell if fixed or cycling workout days
  function formatRecurrenceType(recurrenceType: number): string {
    switch (recurrenceType) {
      case 0:
        return "Day of Week";
      case 1:
        return "Sequential";
      default:
        return "Unknown";
    }
  }

  // Lets us see which one is the active one
  function formatIsActive(isActive: number): string {
    return isActive ? "Active" : "Inactive";
  }

  //--------------------------------------------------------------------------------------
  // Pulls values from DB and places into above variables
  useEffect(() => {
    async function loadSchedules() {

      // If there is an active schedule, load it in
      const schedules = await getSchedules();
      setSchedules(schedules);
    }

    loadSchedules();
  }, []);

  //-------------------------------------------------------------
  // Handlers

  const handleSchedulePress = async (scheduleID: number) => {
    // Update the UI
    setSchedules((currentSchedules) => {
      const updated = currentSchedules.map((schedule) => ({
        ...schedule,
        is_active: schedule.schedule_id === scheduleID ? 1 : 0,
      }));

      // Keep the active schedule first
      return updated.sort((a, b) => b.is_active - a.is_active || a.schedule_id - b.schedule_id);
    });

    // Update the database
    await updateActiveSchedule(scheduleID);
  };

  // Schedule creation handlers
  const handleCreateSchedule = () => {
    setNewTitle("");
    setNewRecurrenceType(null);
    setIsModalVisible(true);
  };

  const handleCancelCreate = () => {
    setIsModalVisible(false);
  };

  const handleSaveSchedule = async () => {
    if (!newTitle.trim() || newRecurrenceType === null) return;

    // Update the database
    await createSchedule(newTitle.trim(), newRecurrenceType);

    // Reload so the list keeps the order getSchedules() returns
    setSchedules(await getSchedules());
    setIsModalVisible(false);
  };

  // Deletes a schedule
  const handleDeletePress = async (scheduleID: number) => {
    await deleteSchedule(scheduleID);
    setSchedules(await getSchedules());
  };
  //------------------------------------------------------------

return (
  <View style={styles.screen}>
    {/* Back button and title */}
    <View style={styles.header}>
        <Pressable
        style={styles.backButton}
        onPress={() => router.push("/workouts")}
        >
        <FontAwesomeIcon
            icon={faCircleArrowLeft}
            style={styles.backIcon}
            size={30}
        />
        </Pressable>
        <Text style={styles.title}>Workout Schedules</Text>
    </View>

    {/* Workout cards */}
    <FlatList
      data={schedules}
      keyExtractor={(item) => item.schedule_id.toString()}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      renderItem={({ item }) => {
        return (
          <Pressable
            style={
              item.is_active ? styles.activeWorkoutCard : styles.workoutCard
            }
            onPress={() =>
              handleSchedulePress(item.schedule_id)
            }
          >

            {/* Workout details */}
            <View style={styles.workoutDetails}>
              <Text
                style={styles.workoutName}
                numberOfLines={2}
              >
                {item.name}
              </Text>

              <View style={styles.durationRow}>
                <Ionicons
                  name="time-outline"
                  color="#71819A"
                  size={23}
                />

                <Text style={styles.durationText}>
                  {formatRecurrenceType(item.recurrence_type)}
                </Text>
              </View>
            </View>
            {/* More options */}
            <Pressable
              style={styles.trashButton}
              onPress={() => handleDeletePress(item.schedule_id)}
              hitSlop={10}
            >
              <Ionicons
                name="trash-outline"
                color="#fc5656"
                size={23}
              />
            </Pressable>
          </Pressable>
        );
      }}
    />

    {/* Create new Schedules */}
    <Pressable
      style={styles.newWorkoutButton}
      onPress={handleCreateSchedule}
    >
      <Ionicons
        name="add"
        color="#FFFFFF"
        size={39}
      />

      <Text style={styles.newWorkoutText}>
        New Schedule
      </Text>
    </Pressable>

      
      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        {/* Home is the currently active screen. */}

        <Pressable style={styles.navItem} onPress={handleHome}>
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Text style={styles.activeNavIcon}>🏋️</Text>
          <Text style={styles.activeNavText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Text style={styles.navIcon}>✨</Text>
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Text style={styles.navIcon}>📊</Text>
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Text style={styles.navIcon}>👤</Text>
          <Text style={styles.navText}>Profile</Text>
        </Pressable>
      </View>

      {/* -------------------------------------------------------------- */}
      {/* Modals */}
        
      <Modal
        visible={isModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancelCreate}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Schedule</Text>

            <TextInput
              style={styles.modalInput}
              placeholder="Title"
              placeholderTextColor={Colors.textSecondary}
              value={newTitle}
              onChangeText={setNewTitle}
              maxLength={50}
            />

            <View style={styles.modalOptionRow}>
              {[
                { value: 0 as const, label: "Day of Week" },
                { value: 1 as const, label: "Sequential" },
              ].map((option) => (
                <Pressable
                  key={option.value}
                  style={[
                    styles.modalOption,
                    newRecurrenceType === option.value && styles.modalOptionSelected,
                  ]}
                  onPress={() => setNewRecurrenceType(option.value)}
                >
                  <Text style={styles.modalOptionText}>{option.label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.modalButtonRow}>
              <Pressable style={styles.modalButton} onPress={handleCancelCreate}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalButton,
                  styles.modalSaveButton,
                  (!newTitle.trim() || newRecurrenceType === null) && { opacity: 0.4 },
                ]}
                disabled={!newTitle.trim() || newRecurrenceType === null}
                onPress={handleSaveSchedule}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

// Screen-specific styles.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Layout.spacingLg,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginHorizontal: Layout.screenPadding,
    marginTop: Layout.spacingXl,
    marginBottom: Layout.spacingXl,
    paddingTop: 20,
  },

  title: {
    color: Colors.textPrimary,
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1.2,
    marginBottom: Layout.spacingSm,
    left: -20,
  },

  scrollContent: {
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Layout.spacingSm,
    paddingBottom: 140,
  },

  activeWorkoutCard: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primaryLight,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingVertical: 22,
    paddingHorizontal: 17,
    marginBottom: 50,
    shadowColor: "#243B59",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  workoutCard: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingVertical: 22,
    paddingHorizontal: 17,
    marginBottom: 20,
    shadowColor: "#243B59",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  workoutDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    paddingRight: 24,
  },

  workoutName: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: "700",
    letterSpacing: -0.4,
    lineHeight: 26,
  },

  durationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 9,
  },

  durationText: {
    color: Colors.textSecondary,
    fontSize: 17,
    fontWeight: "400",
  },

  newWorkoutButton: {
    position: "absolute",
    right: Layout.screenPadding,
    bottom: 100,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.primary,
    borderRadius: 28,
    paddingHorizontal: 18,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  newWorkoutText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    marginLeft: 13,
  },

  // Back Button Styles

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
    alignSelf: "center",
  },

  backButton: {
    left: 5,
  },

  // Trash button
  trashButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  // Bottom Navigation Styles

  bottomNavigation: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 10,
    paddingBottom: 18,
  },

  navItem: {
    alignItems: "center",
    minWidth: 55,
  },

  navIcon: {
    fontSize: 20,
    marginBottom: 4,
  },

  navText: {
    color: Colors.textSecondary,
    fontSize: 11,
  },

  activeNavIcon: {
    color: Colors.primary,
    fontSize: 24,
    marginBottom: 2,
  },

  activeNavText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(36, 59, 89, 0.45)", // tinted with your shadow color
    justifyContent: "center",
    paddingHorizontal: Layout.screenPadding,
  },

  modalCard: {
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    padding: 22,
    shadowColor: "#243B59",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  modalTitle: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginBottom: Layout.spacingLg,
  },

  modalInput: {
    minHeight: 56,
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: "400",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingHorizontal: 17,
    marginBottom: Layout.spacingLg,
  },

  modalOptionRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: Layout.spacingXl,
  },

  modalOption: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingHorizontal: 12,
  },

  modalOptionSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },

  modalOptionText: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: "600",
  },

  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },

  modalButton: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    paddingHorizontal: 22,
  },

  modalCancelText: {
    color: Colors.textSecondary,
    fontSize: 17,
    fontWeight: "600",
  },

  modalSaveButton: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },

  modalSaveText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
  },
});