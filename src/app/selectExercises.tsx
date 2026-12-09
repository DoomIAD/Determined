import { useTheme } from "@/components/theme/GetTheme";
import { useWorkoutStyles } from "@/components/theme/workoutThemes";
import {
  getLocalExercises,
  type ExerciseSelection,
} from "@/db/workouts_create";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    FlatList,
    Modal,
    PanResponder,
    Pressable,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import WorkoutDropdown, {
  DropdownOption,
} from "../components/forms/workoutDropdown";

function isExerciseSelection(value: unknown): value is ExerciseSelection {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const exercise = value as Record<string, unknown>;
  const nullableStrings = [
    exercise.force,
    exercise.level,
    exercise.mechanic,
    exercise.equipment,
    exercise.category,
  ];
  const stringArrays = [
    exercise.primaryMuscles,
    exercise.secondaryMuscles,
    exercise.instructions,
    exercise.images,
  ];

  return (
    typeof exercise.exerciseId === "number" &&
    Number.isInteger(exercise.exerciseId) &&
    exercise.exerciseId > 0 &&
    typeof exercise.name === "string" &&
    nullableStrings.every(
      (item) => item === null || typeof item === "string",
    ) &&
    (exercise.metValue === null || typeof exercise.metValue === "number") &&
    stringArrays.every(
      (items) =>
        Array.isArray(items) &&
        items.every((item) => typeof item === "string"),
    )
  );
}

export default function SelectExercisesScreen() {
  const { colors: Colors } = useTheme();
  const styles = useWorkoutStyles();
  const router = useRouter();
  const params = useLocalSearchParams<{
    selectedExercises?: string;
    initialSelected?: string;
  }>();

  // State for fetched exercises and UI loading status
  const [exercises, setExercises] = useState<ExerciseSelection[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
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

  //   keep track if on last or first page
  const isFirstPage = page === 0;
  const isLastPage =
    pageData.totalPages === 0 || page >= pageData.totalPages - 1;

  //   function to toggle the selected state of an exercise
  const [selectedMap, setSelectedMap] = useState<
    Record<number, ExerciseSelection>
  >(() => {
    // check params and set data
    const rawData = params.selectedExercises ?? params.initialSelected;

    if (!rawData) return {};

    // parse and build map of exercises
    try {
      const parsed: unknown = JSON.parse(rawData);
      if (!Array.isArray(parsed) || !parsed.every(isExerciseSelection)) {
        throw new Error("Selected exercises have an invalid format.");
      }

      const map: Record<number, ExerciseSelection> = {};
      for (const ex of parsed) {
        map[ex.exerciseId] = ex;
      }
      return map;
    } catch (e) {
      console.error("Failed to parse incoming selected exercises", e);
      return {};
    }
  });

  //   function to toggle the expanded state of an exercise card
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  // toggle selection state for an exercise
  const toggleSelect = (exercise: ExerciseSelection) => {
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
    setLoadError(null);

    try {
      // Get all exercises from SQLite
      const allExercises = await getLocalExercises();

      // Search by exercise name
      let filteredExercises = allExercises.filter((exercise) =>
        exercise.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      );

      // Filter by category
      const selectedCategory = categories.find(
        (c) => c.value === selectedCategoryId
      )?.label;

      if (selectedCategory) {
        filteredExercises = filteredExercises.filter(
          (ex) => ex.category?.toLowerCase() === selectedCategory.toLowerCase()
        );
      }

      // Filter by level
      if (selectedLevel) {
        filteredExercises = filteredExercises.filter(
          (ex) => ex.level?.toLowerCase() === selectedLevel.toLowerCase()
        );
      }

      // Filter by force
      if (selectedForce) {
        filteredExercises = filteredExercises.filter(
          (ex) => ex.force?.toLowerCase() === selectedForce.toLowerCase()
        );
      }

      // Filter by mechanic
      if (selectedMechanic) {
        filteredExercises = filteredExercises.filter(
          (ex) => ex.mechanic?.toLowerCase() === selectedMechanic.toLowerCase()
        );
      }

      // Sort alphabetically
      filteredExercises.sort((a, b) => {
        const comparison = a.name.localeCompare(b.name);

        return selectedSortOrder === "Descending"
          ? -comparison
          : comparison;
      });

      // Local pagination
      const pageSize = 20;
      const totalElements = filteredExercises.length;
      const totalPages = Math.ceil(totalElements / pageSize);

      const startIndex = page * pageSize;
      const paginatedExercises = filteredExercises.slice(
        startIndex,
        startIndex + pageSize
      );

      setExercises(paginatedExercises);

      setPageData({
        totalPages,
        totalElements,
      });
    } catch (error) {
      console.error("Failed to load local exercises:", error);
      setExercises([]);
      setLoadError("Unable to load exercises. Please try again.");
      setPageData({
        totalPages: 0,
        totalElements: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  // Go back to page 1 whenever a filter or the sort order changes
  useEffect(() => {
    setPage(0);
  }, [
    selectedLevel,
    selectedForce,
    selectedMechanic,
    selectedSortOrder,
    selectedCategoryId,
  ]);

  // Fetch whenever the search, page, or any filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchExercises();
    }, 300);

    return () => clearTimeout(timer);
  }, [
    searchQuery,
    page,
    selectedLevel,
    selectedForce,
    selectedMechanic,
    selectedSortOrder,
    selectedCategoryId,
  ]);

  const handleSelectExercises = (): ExerciseSelection[] => {
    const selectedList = Object.values(selectedMap);
    router.back();

    setTimeout(() => {
      router.setParams({
        selectedExercises: JSON.stringify(selectedList),
      });
    }, 50);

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
  };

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
              color={Colors.secondaryText}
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
            color={isFirstPage ? Colors.secondaryText : Colors.primaryContainer}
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
            color={isLastPage ? Colors.secondaryText : Colors.primaryContainer}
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
      ) : loadError ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{loadError}</Text>
          <Pressable onPress={fetchExercises} style={{ padding: 12 }}>
            <Text style={{ color: Colors.primary }}>Retry</Text>
          </Pressable>
        </View>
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
                    .join(" - ")}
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
