import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colors } from "../../constants/Colors";

export type DropdownOption = {
  value: number;
  label: string;
  icon?: { name: any; color: string; backgroundColor: string };
};

export default function WorkoutDropdown({
  placeholder,
  options,
  value,
  isOpen,
  onToggle,
  onSelect,
}: {
  placeholder: string;
  options: DropdownOption[];
  value: number | null;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (value: number) => void;
}) {
  const selected = options.find((option) => option.value === value);

  return (
    <View>
      <Pressable style={styles.fieldBox} onPress={onToggle}>
        <Text style={selected ? styles.fieldText : styles.fieldPlaceholder}>
          {selected ? selected.label : placeholder}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          color={Colors.textSecondary}
          size={22}
        />
      </Pressable>

      {isOpen && (
        <View style={styles.dropdownList}>
          {options.map((option) => (
            <Pressable
              key={option.value}
              style={[
                styles.dropdownItem,
                option.value === value && styles.dropdownItemSelected,
              ]}
              onPress={() => onSelect(option.value)}
            >
              {option.icon && (
                <View
                  style={[
                    styles.optionIcon,
                    { backgroundColor: option.icon.backgroundColor },
                  ]}
                >
                  <Ionicons
                    name={option.icon.name}
                    color={option.icon.color}
                    size={20}
                  />
                </View>
              )}
              <Text style={styles.fieldText}>{option.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldBox: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    paddingHorizontal: 17,
  },

  fieldText: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: "400",
  },

  fieldPlaceholder: {
    color: Colors.textSecondary,
    fontSize: 17,
    fontWeight: "400",
  },

  dropdownList: {
    marginTop: 8,
    backgroundColor: Colors.background,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#EAF0F7",
    overflow: "hidden",

    shadowColor: "#243B59",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 9,
    elevation: 2,
  },

  dropdownItem: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 17,
    gap: 12,
  },

  dropdownItemSelected: {
    backgroundColor: Colors.primaryLight,
  },

  optionIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});