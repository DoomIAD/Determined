import { getUnits } from '@/db/settings';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import FormInput from './FormInput';

export default function CircumferanceInput({ circumferance, setCircumference }) {
    const [units, setUnits] = useState('imperial');
    const [inches, setInches] = useState('');
    const [cm, setCm] = useState('');

    const lastSent = useRef(null);

    // Pulls unit type from DB
    useEffect(() => {
        async function loadUnit() {
            const units = await getUnits();
            setUnits(units ?? 'metric');
        }

        loadUnit();
    }, []);

    // if the unit is imperial, convert the circumferance from cm to inches (nearest half inch)
    // If the unit is metric, save to cm
    useEffect(() => {
        // Skips if already updated
        if (circumferance === lastSent.current) return;
        lastSent.current = null;
        
        if (circumferance === '') {
            setInches('');
            setCm('');
            return;
        }
        const circumferance_cm = Number(circumferance);

        if (units === 'imperial') {
            const inches = Math.round((circumferance_cm / 2.54) * 2) / 2; // rounds to nearest half inch
            setInches(String(inches));
        }else{
            const cm = circumferance_cm; // rounds to 100th place
            setCm(String(cm));
        }
    }, [units,circumferance]);


    // Updates the circumference into cm based on unit type
    function updateCircumference(next = {}) {
        const i = next.inches ?? inches;
        const m = next.cm ?? cm;
        let newCircumferance;
        if (units === 'imperial') {
            if (i === '') {
                newCircumferance = '';
            } else {
                const inches_total = (parseFloat(f) || 0) * 12 + (parseFloat(i) || 0);
                newCircumferance = String(Math.round(inches_total * 2) / 2);
            }
        } else {
            if (m === '') {
                newCircumferance = '';
            } else {
                newCircumferance = String(Math.round((parseFloat(m) || 0) * 1000) / 10);
            }
        }
        lastSent.current = newCircumferance;
        setCircumference(newCircumferance);
    }


    // Both are a single field, but changes what os used to export the circumference
    if (units === 'imperial') {
        return (
            <View style={styles.nameField}>
                <FormInput
                    label=""
                    placeholder="Height (m)"
                    value={inches}
                    onChangeText={(t) => { setInches(t); updateCircumference({ inches: t }); }}
                    keyboardType="decimal-pad"
                />
            </View>
        );
    } else {
        return (
            <View style={styles.nameField}>
                <FormInput
                    label=""
                    placeholder="Height (m)"
                    value={cm}
                    onChangeText={(t) => { setCm(t); updateCircumference({ cm: t }); }}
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