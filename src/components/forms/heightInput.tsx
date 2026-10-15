import { getUnits } from '@/db/settings';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import FormInput from './FormInput';

export default function HeightInput({ height, setHeight }) {
    const [units, setUnits] = useState('imperial');
    const [feet, setFeet] = useState('');
    const [inches, setInches] = useState('');
    const [meters, setMeters] = useState('');

    // Pulls unit type from DB
    useEffect(() => {
        async function loadUnit() {
            const units = await getUnits();
            setUnits(units ?? 'metric');
            console.log("Units: ", units);
        }

        loadUnit();
    }, []);

    // if the unit is imperial, convert the height from cm to feet/inches (nearest half inch)
    // If the unit is metric, convert the height from cm to meters
    useEffect(() => {
        if (height === '') {
            setFeet('');
            setInches('');
            setMeters('');
            return;
        }
        const height_cm = Number(height);

        if (units === 'imperial') {
            const inches_total = Math.round((height_cm / 2.54) * 2) / 2; // rounds to nearest half inch
            const feet = Math.floor(inches_total / 12);
            const inches = (inches_total - feet * 12);

            setFeet(String(feet));
            setInches(String(inches));
        }else{
            const meters = height_cm / 100;
            setMeters(String(meters));
        }
    }, [units,height]);

    // Imperial is 2 fields, metric is 1 field
    if (units === 'imperial') {
    return (
        <View style={styles.row}>
        <View style={styles.field}>
            <FormInput
            label=""
            placeholder="Ft"
            value={feet}
            onChangeText={setFeet}
            keyboardType="decimal-pad"
            />
        </View>
        <View style={styles.field}>
            <FormInput
            label=""
            placeholder="In"
            value={inches}
            onChangeText={setInches}
            keyboardType="decimal-pad"
            />
        </View>
        </View>
    );
    } else {
        return (
            console.log("Loaded form: ", units),
            <View style={styles.nameField}>
                <FormInput
                    label=""
                    placeholder="Height (m)"
                    value={meters}
                    onChangeText={setMeters}
                    keyboardType="decimal-pad"
                />
            </View>
        );
    }
}

// makes it all one line
const styles = StyleSheet.create({
    row: { flexDirection: 'row', gap: 8 },

    field: { flex: 1 },
    
    nameField: {
        flexDirection: 'row',
        gap: 8,
    },
});