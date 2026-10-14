import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import FormInput from './FormInput';

export default function WeightInput({ height, setHeight, units }) {
    const [feet, setFeet] = useState('');
    const [inches, setInches] = useState('');

    useEffect(() => {
        if (units === 'imperial') {
            const ft = parseFloat(feet) || 0;
            const inch = parseFloat(inches) || 0;

            // Converts imperial height to metric
            const convertedHeight = (ft + inch / 12) * 0.3048;

            setHeight(convertedHeight);
        }
    }, [feet, inches, units, setHeight]);

    // Imperial is 2 fields, metric is 1 field
    if (units === 'imperial') {
        return (
            <View style={styles.nameField}>
                <FormInput
                    label=""
                    placeholder="Ft"
                    value={feet}
                    onChangeText={setFeet}
                    keyboardType="decimal-pad"
                />

                <FormInput
                    label=""
                    placeholder="In"
                    value={inches}
                    onChangeText={setInches}
                    keyboardType="decimal-pad"
                />
            </View>
        );
    }else {
        return (
            <View style={styles.nameField}>
                <FormInput
                    label=""
                    placeholder="Height (m)"
                    value={height === '' ? '' : String(height)}
                    onChangeText={setHeight}
                    keyboardType="decimal-pad"
                />
            </View>
        );
    }
}

// makes it all one line
const styles = StyleSheet.create({
    nameField: {
        flexDirection: 'row',
        gap: 8,
    },
});