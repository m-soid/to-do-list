import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string;        // format YYYY-MM-DD
  intensity: 'high' | 'steady' | 'low';
  completed: boolean;
}

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const INTENSITY_COLORS: Record<string, { bg: string; text: string }> = {
  high:   { bg: '#FFD6E7', text: '#D6006E' },
  steady: { bg: '#E8E4FF', text: '#5B4FCF' },
  low:    { bg: '#D6F5E3', text: '#1A7A4A' },
};

const INTENSITY_LABELS: Record<string, string> = {
  high:   'HIGH PRIORITY',
  steady: 'STEADY PACE',
  low:    'LOW FOCUS',
};

const TaskCard: React.FC<Props> = ({ task, onToggle, onDelete }) => {
  const router = useRouter();
  const color = INTENSITY_COLORS[task.intensity] ?? INTENSITY_COLORS.steady;

  const handleCardPress = () => {
    router.push({
      pathname: '/edittask',
      params: { task: JSON.stringify(task) },
    });
  };

  return (
    <View style={styles.card}>
      {/* Badge intensity */}
      <View style={[styles.badge, { backgroundColor: color.bg }]}>
        <Text style={[styles.badgeText, { color: color.text }]}>
          {INTENSITY_LABELS[task.intensity]}
        </Text>
      </View>

      <View style={styles.row}>
        {/* Tombol complete — stopPropagation via separate onPress */}
        <TouchableOpacity
          style={[styles.checkbox, task.completed && styles.checkboxDone]}
          onPress={() => onToggle(task.id)}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        />

        {/* Card content — tap ke detail */}
        <TouchableOpacity style={styles.content} onPress={handleCardPress} activeOpacity={0.75}>
          <Text style={[styles.title, task.completed && styles.titleDone]}>
            {task.title}
          </Text>
          {task.description ? (
            <Text style={styles.description} numberOfLines={1}>
              {task.description}
            </Text>
          ) : null}
        </TouchableOpacity>

        {/* Tombol hapus */}
        <TouchableOpacity onPress={() => onDelete(task.id)} activeOpacity={0.7}>
          <Trash2
            size={18}
            color="red"
            style={{ backgroundColor: '#fee2e2', padding: 8, borderRadius: 10 }}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default TaskCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
    marginBottom: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#D1D5DB',
  },
  checkboxDone: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  content: { flex: 1 },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  description: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 3,
  },
});