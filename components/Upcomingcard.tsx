import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CalendarDays, Trash2 } from 'lucide-react-native';
import { Task } from './Taskcard';

interface Props {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const getDayLabel = (dateStr: string): string => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const taskDate = new Date(dateStr);
  taskDate.setHours(0, 0, 0, 0);

  if (taskDate.getTime() === tomorrow.getTime()) return 'TOMORROW';

  return taskDate
    .toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
    .toUpperCase();
};

const UpcomingCard: React.FC<Props> = ({ task, onEdit, onDelete }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onEdit(task)} activeOpacity={0.75}>
      <View style={styles.header}>
        <Text style={styles.dayLabel}>{getDayLabel(task.date)}</Text>
        <View style={styles.headerRight}>
          <CalendarDays size={16} color="#6C63FF" />
          <TouchableOpacity onPress={() => onDelete(task.id)} style={{ marginLeft: 10 }}>
            <Trash2
              size={18}
              color="red"
              style={{ backgroundColor: '#fee2e2', padding: 8, borderRadius: 10 }}
            />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.title}>{task.title}</Text>

      {task.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {task.description}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
};

export default UpcomingCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
  },
});