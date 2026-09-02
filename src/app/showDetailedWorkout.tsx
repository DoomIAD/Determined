import { View, Text, StyleSheet, FlatList } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function ShowDetailedWorkoutScreen() {
    // get workoutId from the query params
  const { workoutId } = useLocalSearchParams<{
    workoutId?: string;
  }>();

//   future implementation to get exercises from the workoutId
  const getExercisesFromWorkoutId = (workoutId: string) => {
    // make an api call in the future to get list of exercises from the workoutId
  }
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Workout Details</Text>
      <Text>Workout ID: {workoutId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#FFF", marginTop: 50 },
  title: { fontSize: 22, fontWeight: "700", color: "#1F2937" },
});
