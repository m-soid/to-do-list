import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TrendingUp, Minus, AlarmMinus } from 'lucide-react-native';
import { Task } from './Taskcard';

type Intensity = Task['intensity'];

interface Props {
  selected: Intensity;
  onChange: (value: Intensity) => void;
}

const OPTIONS: { value: Intensity; label: string; icon: React.ReactNode }[] = [
  { value: 'high',   label: 'High Priority', icon: <AlarmMinus size={18} color="#D6006E" /> },
  { value: 'steady', label: 'Steady Pace',   icon: <TrendingUp  size={18} color="#6C63FF" /> },
  { value: 'low',    label: 'Low Focus',     icon: <Minus       size={18} color="#1A7A4A" /> },
];

const IntensitySelector: React.FC<Props> = ({ selected, onChange }) => {
  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <View style={styles.iconWrap}>
          <AlarmMinus size={18} color="#D6006E" />
        </View>
        <Text style={styles.sectionTitle}>INTENSITY</Text>
      </View>

      {OPTIONS.map((opt) => {
        const isSelected = selected === opt.value;
        return (
          <TouchableOpacity
            key={opt.value}
            style={[styles.option, isSelected && styles.optionSelected]}
            onPress={() => onChange(opt.value)}
            activeOpacity={0.75}
          >
            <View style={[styles.radio, isSelected && styles.radioSelected]} />
            <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
              {opt.label}
            </Text>
            {isSelected && <View>{opt.icon}</View>}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default IntensitySelector;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  iconWrap: {
    backgroundColor: '#FFE4F0',
    padding: 6,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    marginBottom: 8,
    gap: 12,
  },
  optionSelected: {
    backgroundColor: '#EDE9FF',
    borderWidth: 1.5,
    borderColor: '#6C63FF',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D1D5DB',
  },
  radioSelected: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  optionLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  optionLabelSelected: {
    fontWeight: '700',
    color: '#111827',
  },
});