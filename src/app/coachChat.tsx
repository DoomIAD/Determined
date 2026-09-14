import { router } from "expo-router";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
} from "react-native";

import { Colors } from "../constants/Colors";
import { Layout } from "../constants/Layout";

import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import {
  faCircleArrowUp,
  faCircleArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
export default function coachChat() {
  return (
    <View style={styles.container}>
      {/* Back button and title */}
      <View style={styles.backButtonContainer}>
        <Pressable onPress={() => router.back()}>
          <FontAwesomeIcon
            icon={faCircleArrowLeft}
            style={styles.backIcon}
            size={30}
          />
          <Text style={styles.backText}> Go Back</Text>
        </Pressable>
      </View>

      <ScrollView style={styles.messageContainer}>
        <Text style={[styles.messages, styles.userMessages]}>
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Tenetur fugit doloremque facere eius voluptas alias dignissimos, eaque maxime labore esse architecto totam, quod inventore quos eveniet harum cupiditate animi beatae.
        </Text>
        <Text style={[styles.messages,styles.coachMessages]}>
            Lorem ipsum dolor sit amet consectetur, adipisicing elit. Facere, quas? Pariatur dolores modi vitae mollitia nostrum quam quos non iste libero est repellendus rem, numquam sapiente aperiam. Sed eos molestias tempora magnam illo quaerat, provident rerum ipsa quo a eum.
        </Text>
      </ScrollView>

      <View style={styles.bottomNavigation}>
        <TextInput
          style={styles.textInput}
          placeholder="Ask Coach..."
          placeholderTextColor="#9CA3AF"
          // value={"A"}
          // onChangeText={setMessage}
          multiline
        />
        <Pressable style={styles.sendButton}>
          <FontAwesomeIcon icon={faCircleArrowUp} size={30} color="#2563EB" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  //   back btn styles
  backButtonContainer: {
    flexDirection: "row",
    marginTop: 40,
    marginBottom: 20,
  },

  backIcon: {
    color: Colors.primary,
    marginRight: 8,
    alignSelf: "center",
  },
  backText: {
    fontSize: 16,
    color: Colors.primary,
    alignSelf: "center",
  },

  //   message container
  messageContainer: {
    marginLeft: 10,
    marginRight: 10,
    flexDirection: "column",
  },
  messages:{
    width:"85%",
    marginBottom:10,
    padding: 10,
  },
  userMessages:{
    alignSelf:"flex-end",
    borderRadius: Layout.borderRadiusLg,
    backgroundColor: "#91b3fe",


  },
  coachMessages:{

  },

  // Fixed msg input into bottom of screen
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
  textInput: {
    minHeight: 40,
    maxHeight: 120,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 16,
    color: "#111827",
    width: "85%",
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
});
