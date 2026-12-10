import { useTheme } from "@/components/theme/GetTheme";
import { useWorkoutStyles } from "@/components/theme/globalStyles";
import {
    getLocalExercises,
    type ExerciseSelection,
} from "@/db/workouts_create";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    FlatList,
    Modal,
    PanResponder,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";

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
  const screenStyles = useMemo(() => StyleSheet.create({
    screen: {
      paddingHorizontal: 20,
      paddingTop: 12,
    },
    topBar: {
      minHeight: 40,
      justifyContent: "center",
      marginBottom: 8,
    },
    backButton: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 8,
      paddingVertical: 8,
    },
    backText: {
      color: Colors.primary,
      fontSize: 15,
      fontWeight: "600",
    },
    title: {
      color: Colors.primaryText,
      fontSize: 30,
      fontWeight: "800",
      letterSpacing: -0.7,
      marginBottom: 16,
    },
    searchToolbar: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginBottom: 12,
    },
    searchBox: {
      flex: 1,
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: 16,
      paddingHorizontal: 14,
    },
    searchInput: {
      flex: 1,
      height: 50,
      marginLeft: 9,
      color: Colors.primaryText,
      fontSize: 15,
    },
    filterButton: {
      minHeight: 52,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 7,
      paddingHorizontal: 14,
      borderRadius: 16,
      backgroundColor: Colors.primaryContainer,
    },
    filterText: {
      color: Colors.primary,
      fontSize: 15,
      fontWeight: "700",
    },
    filterCount: {
      minWidth: 21,
      height: 21,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 5,
      borderRadius: 11,
      backgroundColor: Colors.primary,
    },
    filterCountText: {
      color: Colors.surface,
      fontSize: 12,
      fontWeight: "700",
    },
    resultSummary: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    summaryText: {
      color: Colors.secondaryText,
      fontSize: 13,
      fontWeight: "500",
    },
    pageControls: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingVertical: 10,
      marginBottom: 4,
    },
    pageButton: {
      minHeight: 40,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      paddingHorizontal: 12,
      borderRadius: 13,
      backgroundColor: Colors.surface,
      borderWidth: 1,
      borderColor: Colors.border,
    },
    pageButtonDisabled: {
      opacity: 0.5,
    },
    pageButtonText: {
      color: Colors.primary,
      fontSize: 14,
      fontWeight: "600",
    },
    pageIndicator: {
      color: Colors.secondaryText,
      fontSize: 13,
      fontWeight: "600",
    },
    exerciseCard: {
      backgroundColor: Colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: Colors.border,
      padding: 16,
      marginBottom: 12,
    },
    exerciseCardSelected: {
      backgroundColor: Colors.primaryContainer,
      borderColor: Colors.primary,
    },
    cardTitle: {
      flex: 1,
      color: Colors.primaryText,
      fontSize: 16,
      fontWeight: "700",
    },
    cardDetails: {
      color: Colors.secondaryText,
      fontSize: 13,
      marginTop: 5,
    },
    exerciseList: {
      flex: 1,
      marginBottom: 86,
    },
    exerciseListContent: {
      paddingTop: 4,
      paddingBottom: 12,
    },
    expandedInstructions: {
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: Colors.border,
    },
    confirmButton: {
      position: "absolute",
      left: 20,
      right: 20,
      bottom: 18,
      minHeight: 54,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 17,
      backgroundColor: Colors.primary,
      shadowColor: Colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 5,
    },
    confirmText: {
      color: Colors.surface,
      fontSize: 16,
      fontWeight: "700",
    },
    modalBackdrop: {
      flex: 1,
      justifyContent: "flex-end",
      paddingHorizontal: 10,
    },
    modalScrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: Colors.shadow,
      opacity: 0.45,
    },
    modalContent: {
      backgroundColor: Colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      borderWidth: 1,
      borderColor: Colors.border,
      paddingHorizontal: 18,
      paddingTop: 10,
      paddingBottom: 24,
      shadowColor: Colors.shadow,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
      elevation: 10,
    },
    filterSectionLabel: {
      color: Colors.primaryText,
      fontSize: 15,
      fontWeight: "700",
      marginTop: 16,
      marginBottom: 7,
    },
    filterSelect: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border,
      backgroundColor: Colors.background,
    },
    filterSelectText: {
      color: Colors.primaryText,
      fontSize: 15,
    },
    filterSelectPlaceholder: {
      color: Colors.secondaryText,
    },
    optionsList: {
      maxHeight: 220,
      marginTop: 6,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border,
      backgroundColor: Colors.surface,
      overflow: "hidden",
    },
    filterOption: {
      minHeight: 46,
      justifyContent: "center",
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },
    filterOptionSelected: {
      backgroundColor: Colors.primaryContainer,
    },
    resetText: {
      color: Colors.error,
      fontSize: 14,
      fontWeight: "600",
      paddingVertical: 8,
    },
    resetButton: {
      alignSelf: "flex-end",
    },
    modalAction: {
      minHeight: 50,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 15,
      backgroundColor: Colors.primary,
    },
    modalActionText: {
      color: Colors.surface,
      fontSize: 15,
      fontWeight: "700",
    },
  }), [Colors]);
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

  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [selectedForce, setSelectedForce] = useState<string | null>(null);
  const [selectedPrimaryMuscle, setSelectedPrimaryMuscle] = useState<
    string | null
  >(null);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(
    null,
  );
  const [filterOptions, setFilterOptions] = useState({
    force: [] as string[],
    primaryMuscles: [] as string[],
    equipment: [] as string[],
  });

  //   keep track if on last or first page
  const isFirstPage = page === 0;
  const isLastPage =
    pageData.totalPages === 0 || page >= pageData.totalPages - 1;
  const activeFilterCount = [
    selectedForce,
    selectedPrimaryMuscle,
    selectedEquipment,
  ].filter(Boolean).length;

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

      const getOptions = (values: (string | null)[]) =>
        [
          ...new Set(
            values.filter(
              (value): value is string =>
                value !== null && value.trim().length > 0,
            ),
          ),
        ]
          .sort((a, b) => a.localeCompare(b));

      setFilterOptions({
        force: getOptions(allExercises.map((exercise) => exercise.force)),
        primaryMuscles: getOptions(
          allExercises.flatMap((exercise) => exercise.primaryMuscles),
        ),
        equipment: getOptions(
          allExercises.map((exercise) => exercise.equipment),
        ),
      });

      // Search by exercise name
      let filteredExercises = allExercises.filter((exercise) =>
        exercise.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
      );

      // Filter by force
      if (selectedForce) {
        filteredExercises = filteredExercises.filter(
          (ex) => ex.force?.toLowerCase() === selectedForce.toLowerCase()
        );
      }

      // Filter by primary muscle
      if (selectedPrimaryMuscle) {
        filteredExercises = filteredExercises.filter(
          (ex) =>
            ex.primaryMuscles.some(
              (muscle) =>
                muscle.toLowerCase() === selectedPrimaryMuscle.toLowerCase(),
            ),
        );
      }

      // Filter by equipment
      if (selectedEquipment) {
        filteredExercises = filteredExercises.filter(
          (ex) =>
            ex.equipment?.toLowerCase() === selectedEquipment.toLowerCase(),
        );
      }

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

  // Go back to page 1 whenever a filter changes
  useEffect(() => {
    setPage(0);
  }, [
    selectedForce,
    selectedPrimaryMuscle,
    selectedEquipment,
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
    selectedForce,
    selectedPrimaryMuscle,
    selectedEquipment,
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
    setSelectedForce(null);
    setSelectedPrimaryMuscle(null);
    setSelectedEquipment(null);
    setOpenDropdown(null);
  };

  const renderFilterDropdown = (
    label: string,
    key: string,
    selected: string | null,
    options: string[],
    onSelect: (value: string | null) => void,
  ) => (
    <View>
      <Text style={screenStyles.filterSectionLabel}>{label}</Text>
      <Pressable
        style={screenStyles.filterSelect}
        onPress={() => setOpenDropdown(openDropdown === key ? null : key)}
      >
        <Text
          style={[
            screenStyles.filterSelectText,
            !selected && screenStyles.filterSelectPlaceholder,
          ]}
        >
          {selected ?? "All"}
        </Text>
        <Ionicons
          name={openDropdown === key ? "chevron-up" : "chevron-down"}
          color={Colors.secondaryText}
          size={22}
        />
      </Pressable>
      {openDropdown === key && (
        <ScrollView
          style={screenStyles.optionsList}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            style={[
              screenStyles.filterOption,
              selected === null && screenStyles.filterOptionSelected,
            ]}
            onPress={() => {
              onSelect(null);
              setOpenDropdown(null);
            }}
          >
            <Text style={screenStyles.filterSelectText}>All</Text>
          </Pressable>
          {options.map((option) => (
            <Pressable
              key={option}
              style={[
                screenStyles.filterOption,
                selected === option && screenStyles.filterOptionSelected,
              ]}
              onPress={() => {
                onSelect(option);
                setOpenDropdown(null);
              }}
            >
              <Text style={screenStyles.filterSelectText}>{option}</Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
    </View>
  );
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
    <View style={[styles.screen, screenStyles.screen]}>
      <View style={screenStyles.topBar}>
      </View>
      <Text style={screenStyles.title}>Choose Exercises</Text>

      <View style={screenStyles.searchToolbar}>
        <View style={screenStyles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={Colors.secondaryText}
          />
          <TextInput
            style={screenStyles.searchInput}
            placeholder="Search exercises"
            placeholderTextColor={Colors.secondaryText}
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              setPage(0);
            }}
            autoCapitalize="none"
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery("")}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={19}
                color={Colors.secondaryText}
              />
            </Pressable>
          )}
        </View>
        <Pressable
          style={screenStyles.filterButton}
          onPress={() => setIsFilterVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Filter exercises${
            activeFilterCount ? `, ${activeFilterCount} active` : ""
          }`}
        >
          <Ionicons
            name="options-outline"
            color={Colors.primary}
            size={19}
          />
          <Text style={screenStyles.filterText}>Filter</Text>
          {activeFilterCount > 0 && (
            <View style={screenStyles.filterCount}>
              <Text style={screenStyles.filterCountText}>
                {activeFilterCount}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      <View style={screenStyles.resultSummary}>
        <Text style={screenStyles.summaryText}>
          {pageData.totalElements}{" "}
          {pageData.totalElements === 1 ? "exercise" : "exercises"}
        </Text>
        <Text style={screenStyles.summaryText}>
          {Object.keys(selectedMap).length} selected
        </Text>
      </View>

      <View style={screenStyles.pageControls}>
        <Pressable
          style={[
            screenStyles.pageButton,
            isFirstPage && screenStyles.pageButtonDisabled,
          ]}
          disabled={isFirstPage}
          onPress={() => setPage((prev) => Math.max(0, prev - 1))}
        >
          <Ionicons
            name="chevron-back"
            size={18}
            color={Colors.primary}
          />
          <Text style={screenStyles.pageButtonText}>Previous</Text>
        </Pressable>

        <Text style={screenStyles.pageIndicator}>
          Page {pageData.totalPages === 0 ? 0 : page + 1} of{" "}
          {pageData.totalPages}
        </Text>

        <Pressable
          style={[
            screenStyles.pageButton,
            isLastPage && screenStyles.pageButtonDisabled,
          ]}
          disabled={isLastPage}
          onPress={() =>
            setPage((prev) => Math.min(pageData.totalPages - 1, prev + 1))
          }
        >
          <Text style={screenStyles.pageButtonText}>Next</Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={Colors.primary}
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
          style={screenStyles.exerciseList}
          contentContainerStyle={screenStyles.exerciseListContent}
          renderItem={({ item }) => {
            // determine if the exercise is selected or expanded
            const isSelected = !!selectedMap[item.exerciseId];
            const isExpanded = !!expandedIds[item.exerciseId];

            return (
              <View
                style={[
                  screenStyles.exerciseCard,
                  isSelected && screenStyles.exerciseCardSelected,
                ]}
              >
                <View style={styles.cardHeader}>
                  {/* select exercise btn */}
                  <Pressable
                    style={styles.selectArea}
                    onPress={() => toggleSelect(item)}
                  >
                    <Ionicons
                      name={isSelected ? "checkbox" : "square-outline"}
                      size={24}
                      color={
                        isSelected ? Colors.primary : Colors.secondaryText
                      }
                      style={styles.checkboxIcon}
                    />
                    <Text style={screenStyles.cardTitle}>{item.name}</Text>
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
                      color={Colors.secondaryText}
                    />
                  </Pressable>
                </View>

                {/* exercise details */}
                <Text style={screenStyles.cardDetails}>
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
                  <View style={screenStyles.expandedInstructions}>
                    {item.instructions?.map((instruction, id) => (
                      <Text key={id} style={screenStyles.cardDetails}>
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
      <Pressable
        style={screenStyles.confirmButton}
        onPress={handleSelectExercises}
      >
        <Text style={screenStyles.confirmText}>
          Add {Object.keys(selectedMap).length}{" "}
          {Object.keys(selectedMap).length === 1 ? "Exercise" : "Exercises"}
        </Text>
      </Pressable>

      {/* filter modal */}
      <Modal visible={isFilterVisible} transparent animationType="slide">
        <View style={screenStyles.modalBackdrop}>
          <Pressable
            style={screenStyles.modalScrim}
            onPress={handleCloseFilterModal}
            accessibilityRole="button"
            accessibilityLabel="Close filters"
          />
          <Animated.View
            style={[
              screenStyles.modalContent,
              { maxHeight: "85%", transform: [{ translateY }] },
            ]}
          >
            {/* Drag Handle Bar */}
            <View
              style={styles.dragHandleContainer}
              {...panResponder.panHandlers}
            >
              <View style={styles.dragHandle} />
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Pressable
                onPress={handleResetFilters}
                style={screenStyles.resetButton}
              >
                <Text style={screenStyles.resetText}>Reset filters</Text>
              </Pressable>

              {renderFilterDropdown(
                "Force",
                "force",
                selectedForce,
                filterOptions.force,
                setSelectedForce,
              )}
              {renderFilterDropdown(
                "Primary Muscles",
                "primaryMuscles",
                selectedPrimaryMuscle,
                filterOptions.primaryMuscles,
                setSelectedPrimaryMuscle,
              )}
              {renderFilterDropdown(
                "Equipment",
                "equipment",
                selectedEquipment,
                filterOptions.equipment,
                setSelectedEquipment,
              )}

              <View style={styles.modalButtonContainer}>
                <Pressable
                  style={screenStyles.modalAction}
                  onPress={handleCloseFilterModal}
                >
                  <Text style={screenStyles.modalActionText}>Show results</Text>
                </Pressable>
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}
