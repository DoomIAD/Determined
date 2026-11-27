// Expo Router is used to move between screens in the app.
import { useTheme } from "@/components/theme/GetTheme";
import { router } from "expo-router";

// React Native components used to build this screen.
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

// Shared design constants used throughout the app.
import { syncWorkoutReminders } from "@/components/notis/workoutReminder";
import { useWorkoutStyles } from "@/components/theme/workoutThemes";
import {
  createSchedule,
  deleteSchedule,
  getSchedules,
  offlineDeleteSchedule,
  updateActiveSchedule,
  logUsersTable
} from "@/db/workouts_schedules";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import * as Network from "expo-network";
import { useUser } from "@/context/UserContext";
import { createScheduleOnline, deleteScheduleOnline } from "../api/schedule";
// --------------------------------------------------------------------------
// WorkoutsScreen is the main landing page for workout management.
export default function WorkoutsScreen() {
  const { colors: Colors } = useTheme();
  const styles = useWorkoutStyles();
  const { user } = useUser();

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
  const [schedules, setSchedules] = useState<
    Array<{
      schedule_id: number;
      user_id: number;
      name: string;
      recurrence_type: number;
      is_active: number;
    }>
  >([]);

  // For the modals
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newRecurrenceType, setNewRecurrenceType] = useState<0 | 1 | null>(
    null,
  );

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
      return updated.sort(
        (a, b) => b.is_active - a.is_active || a.schedule_id - b.schedule_id,
      );
    });

    // Update the database
    await updateActiveSchedule(scheduleID);
    await syncWorkoutReminders();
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
    const networkState = await Network.getNetworkStateAsync();
    const isOnline =
      networkState.isConnected && networkState.isInternetReachable;

    const userId = user?.userId || null;
    if (!userId) {
      console.error("User ID is not available.");
      return;
    }
    console.log(userId);

    try {
      if (isOnline) {
        // post data to backend db
        const newSchedule = await createScheduleOnline({
          userId: userId,
          name: newTitle.trim(),
          recurrenceType: newRecurrenceType,
          isActive: false,
        });
        // save local change as synced
        await logUsersTable();
        await createSchedule(
          userId,
          newTitle.trim(),
          newRecurrenceType,
          1,
          newSchedule.scheduleId,
        );
      } else {
        // save local change as not synced
        await createSchedule(userId,newTitle.trim(), newRecurrenceType, 0);
      }
    } catch (error) {
      // save local change as not synced
      await createSchedule(userId,newTitle.trim(), newRecurrenceType, 0);
    }

    // Reload so the list keeps the order getSchedules() returns
    setSchedules(await getSchedules());
    setIsModalVisible(false);
  };

  // Deletes a schedule
  const handleDeletePress = async (scheduleID: number) => {
    try {
      const networkState = await Network.getNetworkStateAsync();
      const isOnline =
        networkState.isConnected && networkState.isInternetReachable;

      if (isOnline) {
        // delete from server first, then delete locally if successful
        await deleteScheduleOnline(scheduleID);
        await deleteSchedule(scheduleID);
      } else {
        // delete locally and mark for sync later
        await offlineDeleteSchedule(scheduleID);
      }
    } catch (error) {
      console.log("Error:", error);
      await offlineDeleteSchedule(scheduleID);
    }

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
      {!schedules || schedules.length === 0 ? (
        <View style={styles.noSchedulesContainer}>
          <Ionicons
            name="calendar-outline"
            size={44}
            color={Colors.secondaryText}
          />
          <Text style={styles.noSchedulesTitle}>No schedules yet</Text>
          <Text style={styles.noSchedulesSubtitle}>
            Tap "+ New Schedule" below to create your first workout schedule.
          </Text>
        </View>
      ) : null}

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
              onPress={() => handleSchedulePress(item.schedule_id)}
            >
              {/* Workout details */}
              <View style={styles.workoutDetails}>
                <Text style={styles.workoutName} numberOfLines={2}>
                  {item.name}
                </Text>

                <View style={styles.durationRow}>
                  <Ionicons name="time-outline" color="#71819A" size={23} />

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
                <Ionicons name="trash-outline" color="#fc5656" size={23} />
              </Pressable>
            </Pressable>
          );
        }}
      />

      {/* Create new Schedules */}
      <Pressable style={styles.newWorkoutButton} onPress={handleCreateSchedule}>
        <Ionicons name="add" color={Colors.primaryContainer} size={39} />

        <Text style={styles.newWorkoutText}>New Schedule</Text>
      </Pressable>

      {/* -------------------------------------------------------------- */}
      {/* Bottom Navigation */}

      <View style={styles.bottomNavigation}>
        {/* Home is the currently active screen. */}

        <Pressable style={styles.navItem} onPress={handleHome}>
          <Image
            source={require("@/assets/images/house.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>Home</Text>
        </Pressable>

        <Pressable style={styles.navItem}>
          <Image
            source={require("@/assets/images/dumbbell.png")}
            style={styles.activeNavIcon}
            resizeMode="contain"
          />
          <Text style={styles.activeNavText}>Workouts</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleCoach}>
          <Image
            source={require("@/assets/images/sparkles.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>Coach</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleHistory}>
          <Image
            source={require("@/assets/images/chart.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
          <Text style={styles.navText}>History</Text>
        </Pressable>

        <Pressable style={styles.navItem} onPress={handleProfile}>
          <Image
            source={require("@/assets/images/user.png")}
            style={styles.navIcon}
            resizeMode="contain"
          />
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
              placeholderTextColor={Colors.secondaryText}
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
                    newRecurrenceType === option.value &&
                      styles.modalOptionSelected,
                  ]}
                  onPress={() => setNewRecurrenceType(option.value)}
                >
                  <Text style={styles.modalOptionText}>{option.label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.modalButtonRow}>
              <Pressable
                style={styles.modalButton}
                onPress={handleCancelCreate}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[
                  styles.modalButton,
                  styles.modalSaveButton,
                  (!newTitle.trim() || newRecurrenceType === null) && {
                    opacity: 0.4,
                  },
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
