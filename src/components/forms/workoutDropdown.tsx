import { useTheme } from "@/components/theme/GetTheme";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Pressable, Text, View } from "react-native";
import { useWorkoutStyles } from "../theme/workoutThemes";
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
  const styles = useWorkoutStyles();
  const { colors: Colors } = useTheme();

  return (
    <View>
      <Pressable style={styles.fieldBox} onPress={onToggle}>
        <Text style={selected ? styles.fieldText : styles.fieldPlaceholder}>
          {selected ? selected.label : placeholder}
        </Text>
        <Ionicons
          name={isOpen ? "chevron-up" : "chevron-down"}
          color={Colors.secondaryText}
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

