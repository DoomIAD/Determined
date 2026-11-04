import { useTheme } from "@/components/theme/GetTheme";
import { useMemo, useState } from "react";
import {
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";


interface ModalDropdownProps {
  data: string[];
  value: string | null; // New for autofilled DB data
  onSelect: (item: string) => void;
}

export default function ModalDropdown({
  data,
  value,
  onSelect,
}: ModalDropdownProps) {
  const { colors: Colors } = useTheme();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const [isModalVisible, setModalVisible] = useState(false);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const handleSelect = (item: string) => {
    onSelect(item);
    setModalVisible(false);
  };

  return (
    <View>
      {/* Dropdown button */}
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={toggleModal}
      >
        <Text style={styles.dropdownButtonText}>
          {value ?? "Not Selected"}
        </Text>
      </TouchableOpacity>

      {/* Dropdown modal */}
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={toggleModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dropdownContainer}>
            <FlatList
              data={data}
              keyExtractor={(item) => item.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => handleSelect(item)}
                >
                  <Text style={styles.dropdownItemText}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const createStyles = (Colors: any) =>
  StyleSheet.create({
    dropdownButton: {
      padding: 12,
      borderWidth: 1,
      borderColor: Colors.border,
      borderRadius: 8,
      backgroundColor: Colors.background,
    },

    dropdownButtonText: {
      fontSize: 16,
      color: Colors.primaryText,
    },

    modalOverlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: "rgba(0, 0, 0, 0.5)",
    },

    dropdownContainer: {
      width: "80%",
      maxHeight: 300,
      backgroundColor: Colors.surface,
      borderRadius: 8,
      overflow: "hidden",
    },

    dropdownItem: {
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border,
    },

    dropdownItemText: {
      fontSize: 16,
      color: Colors.primaryText,
    },
  });

