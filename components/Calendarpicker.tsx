import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react-native';

interface Props {
  selectedDate: string; // YYYY-MM-DD
  onChange: (date: string) => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const toYMD = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const CalendarPicker: React.FC<Props> = ({ selectedDate, onChange }) => {
  const [viewDate, setViewDate] = useState(() =>
    selectedDate ? new Date(selectedDate) : new Date()
  );

  const year  = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthLabel = viewDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const firstDay    = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday-based
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const today = toYMD(new Date());

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.titleRow}>
        <View style={styles.iconWrap}>
          <CalendarDays size={18} color="#6C63FF" />
        </View>
        <Text style={styles.sectionTitle}>TIMELINE</Text>
      </View>

      {/* Navigasi bulan */}
      <View style={styles.nav}>
        <TouchableOpacity
          onPress={() => setViewDate(new Date(year, month - 1, 1))}
          style={styles.navBtn}
        >
          <ChevronLeft size={18} color="#6B7280" />
        </TouchableOpacity>
        <Text style={styles.monthLabel}>{monthLabel}</Text>
        <TouchableOpacity
          onPress={() => setViewDate(new Date(year, month + 1, 1))}
          style={styles.navBtn}
        >
          <ChevronRight size={18} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {/* Label hari */}
      <View style={styles.weekRow}>
        {DAY_LABELS.map((d, i) => (
          <Text key={i} style={styles.dayLabel}>{d}</Text>
        ))}
      </View>

      {/* Grid tanggal */}
      <View style={styles.grid}>
        {cells.map((day, i) => {
          if (!day) return <View key={i} style={styles.cell} />;

          const dateStr    = toYMD(new Date(year, month, day));
          const isSelected = dateStr === selectedDate;
          const isToday    = dateStr === today;

          return (
            <TouchableOpacity
              key={i}
              style={styles.cell}
              onPress={() => onChange(dateStr)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.dayCircle,
                isSelected && styles.selectedCircle,
                !isSelected && isToday && styles.todayCircle,
              ]}>
                <Text style={[
                  styles.dayText,
                  isSelected && styles.selectedText,
                  !isSelected && isToday && styles.todayText,
                ]}>
                  {day}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default CalendarPicker;

const CELL = 38;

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
    marginBottom: 12,
  },
  iconWrap: {
    backgroundColor: '#EDE9FF',
    padding: 6,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 1,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  navBtn: { padding: 4 },
  monthLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 4,
  },
  dayLabel: {
    width: CELL,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    alignItems: 'center',
    marginBottom: 4,
  },
  dayCircle: {
    width: CELL,
    height: CELL,
    borderRadius: CELL / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCircle: { backgroundColor: '#6C63FF' },
  todayCircle: { borderWidth: 1.5, borderColor: '#6C63FF' },
  dayText: {
    fontSize: 13,
    color: '#374151',
    fontWeight: '500',
  },
  selectedText: { color: '#FFFFFF', fontWeight: '700' },
  todayText:    { color: '#6C63FF', fontWeight: '700' },
});