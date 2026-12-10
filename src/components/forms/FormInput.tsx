import { useTheme } from "@/components/theme/GetTheme";
import {
    Text,
    TextInput,
    TextInputProps,
    View
} from "react-native";
import { useFormStyles } from "../theme/globalStyles";


interface FormInputProps extends TextInputProps {
  label: string;
}

export default function FormInput({
  label,
  ...textInputProps
}: FormInputProps) {
  const { colors: Colors } = useTheme();
  const styles = useFormStyles(); 
  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TextInput
        style={styles.input}
        placeholderTextColor={Colors.secondaryText}
        {...textInputProps}
      />
    </View>
  );
}

