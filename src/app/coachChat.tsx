import { router } from "expo-router";

import { useState } from "react";
import {
    FlatList,
    Pressable,
    Text,
    TextInput,
    View
} from "react-native";

import { useTheme } from "@/components/theme/GetTheme";

import { useCoachStyles } from "@/components/theme/coachThemes";
import {
    faCircleArrowLeft,
    faCircleArrowUp,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
export default function coachChat() {
  const { colors: Colors } = useTheme();
  const styles = useCoachStyles(); // shared styles from GlobalStyles.ts
  
  const [msgBoxInput, setMsgBoxInput] = useState<string>("");

  interface MessageItem {
    text: string;
    label: "user" | "coach";
  }
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      text: `Lorem ipsum dolor sit amet consectetur adipisicing elit. Tenetur fugit doloremque facere eius voluptas alias dignissimos, eaque maxime labore esse architecto totam, quod inventore quos eveniet harum cupiditate animi beatae.`,
      label: "user",
    },
    {
      text: `Lorem ipsum dolor sit amet consectetur, adipisicing elit. Facere, quas? Pariatur dolores modi vitae mollitia nostrum quam quos non iste libero est repellendus rem, numquam sapiente aperiam. Sed eos molestias tempora magnam illo quaerat, provident rerum ipsa quo a eum.`,
      label: "coach",
    },
  ]);

  const sendMsg = () => {
    // clean text
    if (!msgBoxInput.trim()) return;

    // turn msg strinf into suitable object
    const newMessage: MessageItem = {
      text: msgBoxInput.trim(),
      label: "user",
    };

    // append to list
    setMessages((prevMessages) => [...prevMessages, newMessage]);
    setMsgBoxInput("");
  };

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

      {/* <ScrollView style={styles.messageContainer}> */}

        {/* {messages.map((message, index) =>
          message.label === "user" ? (
            <Text key={index} style={[styles.messages, styles.userMessages]}>
              {message.text}
            </Text>
          ) : (
            <Text key={index} style={[styles.messages, styles.coachMessages]}>
              {message.text}
            </Text>
          ),
        )} */}


      {/* </ScrollView> */}


<FlatList
  data={messages}
  renderItem={({ item }) => (
    <Text
      style={[
        styles.messages,
        item.label === "user" ? styles.userMessages : styles.coachMessages,
      ]}
    >
      {item.text}
    </Text>
  )}
  contentContainerStyle={styles.messageContainer}
/>

      <View style={styles.bottomNavigation}>
        <TextInput
          style={styles.textInput}
          placeholder="Ask Coach..."
          placeholderTextColor={Colors.textSubtitle}
          value={msgBoxInput}
          // value={"A"}
          onChangeText={(text) => {
            setMsgBoxInput(text);
          }}
          multiline
        />
        <Pressable style={styles.sendButton} onPress={sendMsg}>
          <FontAwesomeIcon
            icon={faCircleArrowUp}
            size={30}
            color={Colors.primary}
          />
        </Pressable>
      </View>
    </View>
  );
}

