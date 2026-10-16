import { getUnits } from '@/db/settings';
import { useEffect, useState } from 'react';

const KG_PER_LB = 0.45359237;

export default function useWeightUnits() {
  const [units, setUnits] = useState('metric'); // matches the DB fallback

  useEffect(() => {
    async function loadUnit() {
      const u = await getUnits();
      setUnits(u ?? 'metric');
    }
    loadUnit();
  }, []);

  const unit = units === 'imperial' ? 'lbs' : 'kg';

  // kg (stored) -> display value, nearest tenth
  const fromKg = (kg: number) =>
    units === 'imperial'
      ? Math.round((kg / KG_PER_LB) * 10) / 10
      : Math.round(kg * 10) / 10;

  // display value -> kg (for saving)
  const toKg = (value: number) =>
    units === 'imperial' ? value * KG_PER_LB : value;

  return { units, unit, fromKg, toKg };
}