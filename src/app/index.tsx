import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";

export default function Index() {
  const [initialRoute, setInitialRoute] = useState<
    "/assessment" | "/home" | null
  >(null);

  useEffect(() => {
    const checkAssessment = async () => {
      try {
        const completed = await AsyncStorage.getItem(
          "assessmentCompleted"
        );

        setInitialRoute(
          completed === "true" ? "/home" : "/assessment"
        );
      } catch (error) {
        console.error("Error checking assessment status:", error);
        setInitialRoute("/assessment");
      }
    };

    checkAssessment();
  }, []);

  // Wait until the saved status has been checked.
  if (initialRoute === null) {
    return null;
  }

  return <Redirect href={initialRoute} />;
}