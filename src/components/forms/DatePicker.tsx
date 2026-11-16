import { useTheme } from "@/components/theme/GetTheme";
import DateTimePicker, { type DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { useMemo, useState } from "react";
import {
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

interface DatePickerProps {
    value: Date | null;
    onDateChange: (date: Date) => void;
}

export default function DatePicker({
    value,
    onDateChange,
}: DatePickerProps) {
    const { colors: Colors } = useTheme();
    const styles = useMemo(() => createStyles(Colors), [Colors]);
    const [showPicker, setShowPicker] = useState(false);

    // uses parent to store states
    const pickerDate = value ?? new Date();

    const handleDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
        if (selectedDate) {
            onDateChange(selectedDate);
        }

        // Close picker after selecting a date on Android.
        if (Platform.OS === "android") {
            setShowPicker(false);
        }
    };

    return (
        <View>
            {/* Button that opens the date picker */}
            <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowPicker(true)}
            >
                <Text style={styles.dateText}>
                    {value
                        ? value.toLocaleDateString()
                        : "Select birthdate"}
                </Text>
            </TouchableOpacity>

            {/* Android */}
            {showPicker && Platform.OS === "android" && (
                <DateTimePicker
                    value={pickerDate}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                />
            )}

            {/* iOS */}
            {Platform.OS === "ios" && (
                <Modal
                    visible={showPicker}
                    transparent={true}
                    animationType="fade"
                    onRequestClose={() => setShowPicker(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <DateTimePicker
                                value={pickerDate}
                                mode="date"
                                display="spinner"
                                onChange={handleDateChange}
                            />

                            <TouchableOpacity
                                style={styles.doneButton}
                                onPress={() => setShowPicker(false)}
                            >
                                <Text style={styles.doneText}>
                                    Done
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            )}
        </View>
    );
}

const createStyles = (Colors: any) =>
  StyleSheet.create({
    dateButton: {
      borderColor: Colors.border,
      borderWidth: 1,
      borderRadius: 8,
      padding: 15,
    },

    dateText: {
      color: Colors.primaryText,
      fontSize: 16,
    },

    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },

    modalContainer: {
      backgroundColor: Colors.surface,
      borderRadius: 10,
      padding: 20,
    },

    doneButton: {
      padding: 12,
      alignItems: "center",
    },

    doneText: {
      fontSize: 16,
      fontWeight: "600",
      color: Colors.primaryText, 
    },
  });
