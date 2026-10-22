import { useGlobalStyles } from "@/components/theme/GlobalStyles";
import { Colors } from "@/constants/Colors";
import { faCircleArrowLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    Text,
    TextInput,
    View
} from "react-native";
import { ExerciseResponse, getAllExercises } from "../api/exercise";

export default function SelectExercisesScreen() {
  const styles = useGlobalStyles(); // shared styles from GlobalStyles.ts
  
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

  // Reset page to 0 whenever searchQuery changes
  useEffect(() => {
    setPage(0);
  }, [searchQuery]);

  // Fetch exercises whenever searchQuery or page changes
  useEffect(() => {
    // Use a flag to prevent state updates if the component unmounts before the fetch completes
    let isSubscribed = true;

    // Fetch exercises from the backend with search and pagination
    const fetchExercises = async () => {
      setLoading(true);
      try {
        const data = await getAllExercises({
          search: searchQuery.trim() || undefined,
          page,
          size: 20,
          sortBy: "name",
          direction: "asc",
        });
        // Only update state if the component is still mounted
        if (isSubscribed) {
          setExercises(data.content);
          setPageData({
            totalPages: data.totalPages,
            totalElements: data.totalElements,
          });
        }
      } catch (error) {
        console.error("Failed to load exercises from backend:", error);
      } finally {
        //   if the component is still mounted, set loading to false after fetch completes
        if (isSubscribed) {
          setLoading(false);
        }
      }
    };

    // set a timer before immediately searching again
    const timer = setTimeout(fetchExercises, 300);
    return () => {
      isSubscribed = false;
      clearTimeout(timer);
    };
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

  return (
    <View style={styles.screen}>
      {/* back button to return */}
      <View style={styles.backButtonContainer}>
        <Pressable onPress={handleBacktrack}>
          <View style={styles.pagesBackButton}>
            <FontAwesomeIcon
              icon={faCircleArrowLeft}
              style={styles.backIcon}
              size={30}
            />
            <Text style={styles.backText}>Go Back</Text>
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
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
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
    </View>
  );
}

