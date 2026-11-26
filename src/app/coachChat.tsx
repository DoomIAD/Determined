import { router } from "expo-router";

import { useState } from "react";
import {
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from "react-native";

import { useTheme } from "@/components/theme/GetTheme";

import { useCoachStyles } from "@/components/theme/coachThemes";
import {
  faCircleArrowLeft,
  faCircleArrowUp,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { ChatHistoryEntry, sendCoachChatMessage } from "../api/ai";
export default function coachChat() {
  const { colors: Colors } = useTheme();
  const styles = useCoachStyles(); // shared styles from GlobalStyles.ts

  const [msgBoxInput, setMsgBoxInput] = useState<string>("");
  // state of coach reply
  const [isLoading, setIsLoading] = useState<boolean>(false);

  interface MessageItem {
    text: string;
    label: "user" | "coach";
  }
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      text: `Hello, ask me anything.`,
      label: "coach",
    },
  ]);

  const sendMsg = async () => {
    // clean text
    const cleanedInput = msgBoxInput.trim();
    if (!cleanedInput) return;

    setMsgBoxInput("");
    // turn msg strinf into suitable object
    const newMessage: MessageItem = {
      text: msgBoxInput.trim(),
      label: "user",
    };

    const priorHistory: ChatHistoryEntry[] = messages.map((item) => ({
      role: item.label,
      text: item.text,
    }));

    // append to list
    setMessages((prevMessages) => [...prevMessages, newMessage]);
    setMsgBoxInput("");
    setIsLoading(true);
    try {
      const coachReply = await sendCoachChatMessage(cleanedInput, priorHistory);
      const replyMessage: MessageItem = {
        text: coachReply || "No response received.",
        label: "coach",
      };
      setMessages((prevMessages) => [...prevMessages, replyMessage]);
    } catch (error) {
      console.error("Error getting coach reply:", error);
      setMessages((prevMessages) => [
        ...prevMessages,
        {
          text: "Sorry, something went wrong reaching the coach.",
          label: "coach",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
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

      <FlatList
        data={messages}
        renderItem={({ item }) => (
          <Text
            style={[
              styles.messages,
              item.label === "user"
                ? styles.userMessages
                : styles.coachMessages,
            ]}
          >
            {item.text}
          </Text>
        )}
        contentContainerStyle={styles.messageContainer}
        ListFooterComponent={
          isLoading ? (
            <View style={[styles.messages, styles.coachMessages]}>
              <ActivityIndicator size="small" color={Colors.primary} />
            </View>
          ) : null
        }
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
          onKeyPress={(event) => {
            if (event.nativeEvent.key === "Enter") {
              sendMsg();
              setMsgBoxInput("");
            }
          }}
          multiline
        />
        <Pressable
          style={styles.sendButton}
          onPress={sendMsg}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <FontAwesomeIcon
              icon={faCircleArrowUp}
              size={30}
              color={Colors.primary}
            />
          )}
        </Pressable>
      </View>
    </View>
  );
}
