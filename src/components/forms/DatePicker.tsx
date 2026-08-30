import { useState } from "react";
import {
    Modal,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
interface DatePickerProps {
    onDateChange: (date: Date) => void;
}
export default function DatePicker({ onDateChange }: DatePickerProps) {
    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);

    const handleDateChange = (event, selectedDate) => {
        if (selectedDate) {
            setDate(selectedDate);
            onDateChange(selectedDate);
        }

        setShowPicker(false);
    };

    return (
        <View>
            {/* Button that opens the date picker */}
            <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowPicker(true)}
            >
                <Text style={styles.dateText}>
                    {date.toLocaleDateString()}
                </Text>
            </TouchableOpacity>

            {/* Android */}
            {showPicker && Platform.OS === "android" && (
                <DateTimePicker
                    value={date}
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
                                value={date}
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

const styles = StyleSheet.create({
    dateButton: {
        borderWidth: 1,
        borderRadius: 8,
        padding: 15,
    },

    dateText: {
        fontSize: 16,
    },

    modalOverlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "rgba(0, 0, 0, 0.5)",
    },

    modalContainer: {
        backgroundColor: "white",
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
    },
});
