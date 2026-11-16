import { getUnits } from '@/db/settings';
import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { StyleSheet, View } from 'react-native';
import FormInput from '../forms/FormInput';

type HeightInputProps = {
    height: string;
    setHeight: Dispatch<SetStateAction<string>>;
    unit?: string;
};

export default function HeightInput({ height, setHeight, unit }: HeightInputProps) {
    const [units, setUnits] = useState(unit ?? 'imperial');
    const [feet, setFeet] = useState('');
    const [inches, setInches] = useState('');
    const [meters, setMeters] = useState('');

    const lastSent = useRef<string | null>(null);

    // Pulls unit type from DB (only if not passed in)
    useEffect(() => {
        if (unit) { setUnits(unit); return; }
            async function loadUnit() {
                const u = await getUnits();
                setUnits(u ?? 'metric');
        }
        loadUnit();
    }, [unit]);


    useEffect(() => { lastSent.current = null; }, [units]);

    // if the unit is imperial, convert the height from cm to feet/inches (nearest half inch)
    // If the unit is metric, convert the height from cm to meters
    useEffect(() => {
        // Skips if already updated
        if (height === lastSent.current) return;
        lastSent.current = null;
        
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
            const meters = +(height_cm / 100).toFixed(2); // rounds to 100th place
            setMeters(String(meters));
        }
    }, [units,height]);


    // Updates the height in cm based on the values entered in the input fields
    function updateHeight(next: { feet?: string; inches?: string; meters?: string } = {}) {
        const f = next.feet ?? feet;
        const i = next.inches ?? inches;
        const m = next.meters ?? meters;
        let newHeight;
        if (units === 'imperial') {
            if (f === '' && i === '') {
                newHeight = '';
            } else {
                const inches_total = (parseFloat(f) || 0) * 12 + (parseFloat(i) || 0);
                newHeight = String(Math.round(inches_total * 2.54 * 2) / 2);
            }
        } else {
            if (m === '') {
                newHeight = '';
            } else {
                newHeight = String(Math.round((parseFloat(m) || 0) * 1000) / 10);
            }
        }
        lastSent.current = newHeight;
        setHeight(newHeight);
    }


    // Imperial is 2 fields, metric is 1 field
    if (units === 'imperial') {
        return (
            <View style={styles.row}>
                <View style={styles.field}>
                    <FormInput
                    label=""
                    placeholder="Ft"
                    value={feet}
                    onChangeText={(t) => { setFeet(t); updateHeight({ feet: t }); }}
                    keyboardType="decimal-pad"
                    />
                </View>
                <View style={styles.field}>
                    <FormInput
                    label=""
                    placeholder="In"
                    value={inches}
                    onChangeText={(t) => { setInches(t); updateHeight({ inches: t }); }}
                    keyboardType="decimal-pad"
                    />
                </View>
            </View>
        );
    } else {
        return (
            <View style={styles.nameField}>
                <FormInput
                    label=""
                    placeholder="Height (m)"
                    value={meters}
                    onChangeText={(t) => { setMeters(t); updateHeight({ meters: t }); }}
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
