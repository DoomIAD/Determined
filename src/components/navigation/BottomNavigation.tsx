import { usePathname, useRouter } from "expo-router";
import { useHomeStyles } from "@/components/theme/globalStyles";
import { Image, Pressable, Text, View } from "react-native";

const navigationItems = [
  {
    name: "Home",
    route: "/home",
    icon: require("@/assets/images/house.png"),
  },
  {
    name: "Workouts",
    route: "/workouts",
    icon: require("@/assets/images/dumbbell.png"),
  },
  {
    name: "History",
    route: "/history",
    icon: require("@/assets/images/chart.png"),
  },
  {
    name: "Profile",
    route: "/profile",
    icon: require("@/assets/images/user.png"),
  },
] as const;

export default function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const styles = useHomeStyles();

  return (
    <View style={styles.bottomNavigation}>
      {navigationItems.map((item) => {
        const isActive = pathname === item.route;

        return (
          <Pressable
            key={item.name}
            style={styles.navItem}
            onPress={() => router.push(item.route)}
          >
            <Image
              source={item.icon}
              style={[
                styles.navIcon,
                isActive && styles.activeNavIcon,
              ]}
              resizeMode="contain"
            />

            <Text
              style={[
                styles.navText,
                isActive && styles.activeNavText,
              ]}
            >
              {item.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}