import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  Modal,
  PanResponder,
  Animated,
  TouchableOpacity,
} from "react-native";
import { useRouter, useLocalSearchParams, Color } from "expo-router";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { getAllExercises, ExerciseResponse } from "../api/exercise";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Colors } from "@/constants/Colors";
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from "react-native-responsive-screen";

import WorkoutDropdown, {
  DropdownOption,
} from "../components/forms/workoutDropdown";

export default function SelectExercisesScreen() {
  const styles = useWorkoutStyles();
  const router = useRouter();
  const params = useLocalSearchParams<{ initialSelected?: string }>();

  // State for fetched exercises and UI loading status
  const [exercises, setExercises] = useState<ExerciseResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  //   go back to the previous screen without saving any changes
  const handleBacktrack = () => {
    router.back();
  };

  //   variable to track the current page and total pages for pagination
  const [page, setPage] = useState<number>(0);
  //
  const [pageData, setPageData] = useState<{
    totalPages: number;
    totalElements: number;
  }>({
    totalPages: 0,
    totalElements: 0,
  });
  //   keep track if on last or first page
  const isFirstPage = page === 0;
  const isLastPage =
    pageData.totalPages === 0 || page >= pageData.totalPages - 1;

  //   function to toggle the selected state of an exercise
  const [selectedMap, setSelectedMap] = useState<
    Record<number, ExerciseResponse>
  >(() => {
    if (params.initialSelected) {
      try {
        const parsed: ExerciseResponse[] = JSON.parse(params.initialSelected);
        return parsed.reduce(
          (acc, ex) => {
            acc[ex.exerciseId] = ex;
            return acc;
          },
          {} as Record<number, ExerciseResponse>,
        );
      } catch (e) {
        console.error("Failed to parse initialSelected exercises", e);
      }
    }
    return {};
  });

  //   function to toggle the expanded state of an exercise card
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  // toggle selection state for an exercise
  const toggleSelect = (exercise: ExerciseResponse) => {
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (next[exercise.exerciseId]) {
        delete next[exercise.exerciseId];
      } else {
        next[exercise.exerciseId] = exercise;
      }
      return next;
    });
  };

  //   function to toggle the expanded state of an exercise card
  const toggleExpand = (exerciseId: number) => {
    setExpandedIds((prev) => ({
      ...prev,
      [exerciseId]: !prev[exerciseId],
    }));
  };

  const fetchExercises = async () => {
    setLoading(true);
    try {
      const data = await getAllExercises({
        search: searchQuery.trim() || undefined,
        category: categories.find((c) => c.value === selectedCategoryId)?.label,
        level: selectedLevel || undefined,
        force: selectedForce || undefined,
        mechanic: selectedMechanic || undefined,
        direction: selectedSortOrder === "Descending" ? "desc" : "asc",
        page,
        size: 20,
        sortBy: "name",
      });

      setExercises(data.content);
      setPageData({
        totalPages: data.totalPages,
        totalElements: data.totalElements,
      });
    } catch (error) {
      console.error("Failed to load exercises from backend:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch exercises whenever searchQuery or page changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchExercises();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, page]);

  const handleSelectExercises = (): ExerciseResponse[] => {
    const selectedList = Object.values(selectedMap);

    // Navigate back using dismissTo to pass params directly to the existing instance
    router.dismissTo({
      pathname: "/workouts_create",
      params: {
        selectedExercises: JSON.stringify(selectedList),
      },
    });

    return selectedList;
  };

  //   help captilize the first letter of a string
  const capitalize = (str?: string) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  // keep track filter modal visibility
  const [isFilterVisible, setIsFilterVisible] = useState(false);

  const handleCloseFilterModal = () => {
    setIsFilterVisible(false);
    setOpenDropdown(null);
    fetchExercises();
  };

  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // var tk keep track of filter val
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const levelOptions = ["Beginner", "Intermediate", "Expert"];

  const [selectedForce, setSelectedForce] = useState<string | null>(null);
  const forceOptions = ["Pull", "Static", "Push"];

  const [selectedMechanic, setSelectedMechanic] = useState<string | null>(null);
  const mechanicOptions = ["Compound", "Isolation"];

  const [selectedSortOrder, setSelectedSortOrder] = useState<string | null>(
    null,
  );
  const sortOrderOptions = ["Ascending", "Descending"];

  const categories: DropdownOption[] = [
    { value: 1, label: "Strength" },
    { value: 2, label: "Stretching" },
    { value: 3, label: "Plyometrics" },
    { value: 4, label: "Strongman" },
    { value: 5, label: "Powerlifting" },
    { value: 6, label: "Cardio" },
    { value: 7, label: "Olympic Weightlifting" },
  ];

  // reset filter val
  const handleResetFilters = () => {
    setSelectedLevel(null);
    setSelectedForce(null);
    setSelectedMechanic(null);
    setSelectedSortOrder(null);
    setSelectedCategoryId(null);
  };
  // for modal slide animation and dismissal
  const translateY = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // Dismiss if dragged down more than 100px
        if (gestureState.dy > 100) {
          handleCloseFilterModal();
          translateY.setValue(0);
        } else {
          // reset postion
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    }),
  ).current;

  return (
    <View style={styles.screen}>
      {/* back button to return */}
      <View style={styles.exercisesBackButtonContainer}>
        <Pressable onPress={handleBacktrack}>
          <View style={styles.exercisesBackButton}>
            <FontAwesomeIcon
              icon={faCircleArrowLeft}
              style={styles.exercisesBackIcon}
              size={30}
            />
            <Text style={styles.exercisesBackText}>Go Back</Text>
          </View>
        </Pressable>
      </View>

      {/* Search Header */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="#888" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            setPage(0);
          }}
          autoCapitalize="none"
        />
      </View>

      <View style={styles.header}>
        <Text style={styles.headerText}>Select Exercises</Text>

        <View>
          <Pressable
            style={styles.filterBox}
            onPress={() => setIsFilterVisible(true)}
          >
            <Text style={styles.filterText}>Filter</Text>
            <Ionicons
              name="chevron-down"
              color={Colors.textSecondary}
              size={22}
            />
          </Pressable>
        </View>
      </View>
      {/* Page Controls */}
      <View style={styles.pageControlContainer}>
        <Pressable
          style={[
            styles.pageControlButton,
            isFirstPage && styles.pageControlButtonDisabled,
          ]}
          disabled={isFirstPage}
          onPress={() => setPage((prev) => Math.max(0, prev - 1))}
        >
          <Ionicons
            name="chevron-back"
            size={18}
            color={isFirstPage ? Colors.textSecondary : Colors.primary}
          />
          <Text
            style={[
              styles.pageControlButtonText,
              isFirstPage && styles.pageControlButtonTextDisabled,
            ]}
          >
            Prev
          </Text>
        </Pressable>

        {/* Page Info Indicator */}
        <Text style={styles.pageText}>
          Page {pageData.totalPages === 0 ? 0 : page + 1} of{" "}
          {pageData.totalPages}
        </Text>

        {/* Next Button */}
        <Pressable
          style={[
            styles.pageControlButton,
            isLastPage && styles.pageControlButtonDisabled,
          ]}
          disabled={isLastPage}
          onPress={() =>
            setPage((prev) => Math.min(pageData.totalPages - 1, prev + 1))
          }
        >
          <Text
            style={[
              styles.pageControlButtonText,
              isLastPage && styles.pageControlButtonTextDisabled,
            ]}
          >
            Next
          </Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={isLastPage ? Colors.textSecondary : Colors.primary}
          />
        </Pressable>
      </View>

      {/* Exercise List */}
      {loading ? (
        //  loading circular indicator
        <ActivityIndicator
          size="large"
          color={Colors.primary}
          style={{ flex: 1, marginTop: 40 }}
        />
      ) : (
        // turn list of exercises into a flatlist
        <FlatList
          data={exercises}
          keyExtractor={(item) => item.exerciseId.toString()}
          //   for empty list, show a message
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No exercises found</Text>
            </View>
          }
          style={styles.list}
          renderItem={({ item }) => {
            // determine if the exercise is selected or expanded
            const isSelected = !!selectedMap[item.exerciseId];
            const isExpanded = !!expandedIds[item.exerciseId];

            return (
              <View style={styles.exerciseItem}>
                <View style={styles.cardHeader}>
                  {/* select exercise btn */}
                  <Pressable
                    style={styles.selectArea}
                    onPress={() => toggleSelect(item)}
                  >
                    <Ionicons
                      name={isSelected ? "checkbox" : "square-outline"}
                      size={24}
                      color={isSelected ? Colors.primary : "#888"}
                      style={styles.checkboxIcon}
                    />
                    <Text style={styles.exerciseName}>{item.name}</Text>
                  </Pressable>

                  {/* dropdown btn */}
                  <Pressable
                    style={styles.expandButton}
                    onPress={() => toggleExpand(item.exerciseId)}
                    hitSlop={10}
                  >
                    <Ionicons
                      name={isExpanded ? "chevron-up" : "chevron-down"}
                      size={22}
                      color="#666"
                    />
                  </Pressable>
                </View>

                {/* exercise details */}
                <Text style={styles.exerciseDetails}>
                  {[
                    capitalize(item.level ?? undefined),
                    capitalize(item.category ?? undefined),
                  ]
                    .filter(Boolean)
                    .join(" • ")}
                </Text>

                <View style={styles.muscleContainer}>
                  {item.primaryMuscles?.map((muscle, id) => (
                    <View key={id} style={styles.muscleBadge}>
                      <Text style={styles.muscleText}>
                        {capitalize(muscle)}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* if exercise is expanded show instructions */}
                {isExpanded && (
                  <View style={{ marginTop: 10 }}>
                    {item.instructions?.map((instruction, id) => (
                      <Text key={id} style={styles.exerciseDetails}>
                        {id + 1}. {instruction}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            );
          }}
        />
      )}

      {/* Confirm Selection Footer */}
      <Pressable style={styles.confirmButton} onPress={handleSelectExercises}>
        <Text style={styles.confirmButtonText}>Add Selected Exercises</Text>
      </Pressable>

      {/* filter modal */}
      <Modal visible={isFilterVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <Animated.View
            style={[styles.modalContent, { transform: [{ translateY }] }]}
          >
            {/* Drag Handle Bar */}
            <View
              style={styles.dragHandleContainer}
              {...panResponder.panHandlers}
            >
              <View style={styles.dragHandle} />
            </View>

                        <TouchableOpacity
              onPress={handleResetFilters}
              style={styles.resetBtnContainer}
            >
              <Text style={styles.resetButtonText}>Reset All</Text>
            </TouchableOpacity>

            {/* level select options */}
            <Text style={styles.sectionLabel}>Level</Text>
            <View style={styles.itemSelectRow}>
              {levelOptions.map((level) => {
                const isActive = selectedLevel === level;
                return (
                  <Pressable
                    key={level}
                    style={[
                      styles.itemSelectButton,
                      isActive && styles.itemSelectButtonActive,
                    ]}
                    onPress={() => setSelectedLevel(isActive ? null : level)}
                  >
                    <Text
                      style={[
                        styles.itemSelectButtonText,
                        isActive && styles.itemSelectButtonActive,
                      ]}
                    >
                      {level}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* force select options */}
            <Text style={styles.sectionLabel}>Force</Text>
            <View style={styles.itemSelectRow}>
              {forceOptions.map((force) => {
                const isActive = selectedForce === force;
                return (
                  <Pressable
                    key={force}
                    style={[
                      styles.itemSelectButton,
                      isActive && styles.itemSelectButtonActive,
                    ]}
                    onPress={() => setSelectedForce(isActive ? null : force)}
                  >
                    <Text
                      style={[
                        styles.itemSelectButtonText,
                        isActive && styles.itemSelectButtonActive,
                      ]}
                    >
                      {force}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* level select options */}
            <Text style={styles.sectionLabel}>Mechanic</Text>
            <View style={styles.itemSelectRow}>
              {mechanicOptions.map((mechanic) => {
                const isActive = selectedMechanic === mechanic;
                return (
                  <Pressable
                    key={mechanic}
                    style={[
                      styles.itemSelectButton,
                      isActive && styles.itemSelectButtonActive,
                    ]}
                    onPress={() =>
                      setSelectedMechanic(isActive ? null : mechanic)
                    }
                  >
                    <Text
                      style={[
                        styles.itemSelectButtonText,
                        isActive && styles.itemSelectButtonActive,
                      ]}
                    >
                      {mechanic}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* sort order select options */}
            <Text style={styles.sectionLabel}>Sort Order</Text>
            <View style={styles.itemSelectRow}>
              {sortOrderOptions.map((sortOrder) => {
                const isActive = selectedSortOrder === sortOrder;
                return (
                  <Pressable
                    key={sortOrder}
                    style={[
                      styles.itemSelectButton,
                      isActive && styles.itemSelectButtonActive,
                    ]}
                    onPress={() =>
                      setSelectedSortOrder(isActive ? null : sortOrder)
                    }
                  >
                    <Text
                      style={[
                        styles.itemSelectButtonText,
                        isActive && styles.itemSelectButtonActive,
                      ]}
                    >
                      {sortOrder}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.sectionLabel}>Category</Text>
            <WorkoutDropdown
              placeholder="Select"
              options={categories}
              value={selectedCategoryId}
              isOpen={openDropdown === "category"}
              onToggle={() =>
                setOpenDropdown(openDropdown === "category" ? null : "category")
              }
              onSelect={(value) => {
                setSelectedCategoryId(value);
                setOpenDropdown(null);
              }}
            />


            <View style={styles.modalButtonContainer}>
              <Pressable
                style={styles.modalButton}
                onPress={handleCloseFilterModal}
              >
                <Text style={styles.modalText}>Close</Text>
              </Pressable>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 16, backgroundColor: "#fff" },

  //   back button styles
  backButtonContainer: {
    marginBottom: 20,
    marginTop: 25,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
  },

  backText: {
    fontSize: 16,
    color: Colors.primary,
  },
  // styles for header text
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerText: {
    fontSize: 22,
    fontWeight: "black",
    color: Colors.textPrimary,
  },

  // search bar styles
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 16,
    marginTop: 16,
  },

  searchInput: { flex: 1, height: 44, marginLeft: 8, fontSize: 16 },

  emptyContainer: {
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },

  list: {
    flex: 1,
    marginBottom: 80,
  },

  //   page control

  pageControlContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  pageControlButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: Colors.primaryLight,
  },
  pageControlButtonDisabled: {
    backgroundColor: Colors.border,
  },
  pageControlButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.primary,
    marginHorizontal: 4,
  },
  pageControlButtonTextDisabled: {
    color: Colors.textSecondary,
  },
  pageText: {
    fontSize: 14,
    fontWeight: "500",
    color: Colors.textSecondary,
  },

  //   exercise list styles
  exerciseItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e1e8ed",

    // shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,

    elevation: 2,
  },

  exerciseName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectArea: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  checkboxIcon: {
    marginRight: 12,
  },
  expandButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
  },
  exerciseDetails: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  //   muscle badge styles
  muscleContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  muscleBadge: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  muscleText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: "500",
  },
  //   add exercuse button styles
  confirmButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    position: "absolute",
    bottom: 26,
    left: 16,
    right: 16,
  },
  confirmButtonText: {
    color: Colors.primaryLight,
    fontSize: 16,
    fontWeight: "bold",
  },

  // style for modal

  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: wp("2%"),
  },
  modalContent: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: wp("3%"),
    paddingTop: hp("2%"),
    paddingBottom: wp("5%"),

    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 10,
  },
    resetBtnContainer: {
    alignSelf: "flex-end", 
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#EF4444",
  },
  modalButtonContainer: {
    width: "100%",
    marginTop: hp("3%"),
  },
  modalButton: {
    borderRadius: 20,
    padding: 10,
    backgroundColor: Colors.primary,
  },
  modalText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },

  // filter input box
  filterBox: {
    minHeight: 35,
    height: hp("4%"),
    width: wp("23%"),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingHorizontal: 17,
  },
  filterText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  dragHandleContainer: {
    alignItems: "center",
    paddingVertical: hp("1%"),
  },
  dragHandle: {
    width: wp("10%"),
    height: 5,
    borderRadius: 3,
    backgroundColor: "#D1D5DB",
  },

  sectionLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: Colors.textPrimary,
    marginTop: hp("3%"),
    marginBottom: hp("1%"),
  },
  itemSelectRow: {
    flexDirection: "row",
    gap: 20,
    flexWrap: "wrap",
  },
  itemSelectButton: {
    height: 36,
    // width: 90,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    alignSelf: "flex-start",
    justifyContent: "center",
  },
  itemSelectButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  itemSelectButtonText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.textPrimary,
    textTransform: "capitalize",
  },
  itemSelectTextActive: {
    color: "#FFFFFF",
  },
  categorySelection: {
    paddingBottom: 10,
  },
});
