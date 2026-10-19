import { getUnits } from '@/db/settings';
import { useEffect, useState } from 'react';

const KG_PER_LB = 0.45359237;

export default function useWeightUnits() {
  const [units, setUnits] = useState('metric');

  // gets current unit 
  useEffect(() => {
    async function loadUnit() {
      const u = await getUnits();
      setUnits(u ?? 'metric');
    }
    loadUnit();
  }, []);

  //Disply text based on weight (useful for the weights screen or display text)
  const unit = units === 'imperial' ? 'lbs' : 'kg';

  // kg to display value (round to tens)
  const fromKg = (kg: number) =>
    units === 'imperial'
      ? Math.round((kg / KG_PER_LB) * 10) / 10
      : Math.round(kg * 10) / 10;

  // turns whatever the value is back to kg for DB
  const toKg = (value: number) =>
    units === 'imperial' ? value * KG_PER_LB : value;

  return { units, unit, fromKg, toKg };
}