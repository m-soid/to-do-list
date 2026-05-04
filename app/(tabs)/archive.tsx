import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, CheckCircle2 } from 'lucide-react-native';
import { router, useFocusEffect } from 'expo-router';
import { Task } from '@/components/Taskcard';

const STORAGE_KEY = 'kinetic_tasks';

const toYMD = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDateLabel = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const INTENSITY_LABELS: Record<string, string> = {
  high:   'HIGH PRIORITY',
  steady: 'STEADY PACE',
  low:    'LOW FOCUS',
};

const INTENSITY_COLORS: Record<string, { bg: string; text: string }> = {
  high:   { bg: '#FFD6E7', text: '#D6006E' },
  steady: { bg: '#E8E4FF', text: '#5B4FCF' },
  low:    { bg: '#D6F5E3', text: '#1A7A4A' },
};

export default function ArchiveScreen() {
  const [completedTasks, setCompletedTasks] = useState<Task[]>([]);

  const today     = toYMD(new Date());
  const yesterday = toYMD(new Date(Date.now() - 86400000));

  const getDataTask = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data !== null) {
        const all: Task[] = JSON.parse(data);
        const done = all
          .filter((t) => t.completed)
          .sort((a, b) => b.date.localeCompare(a.date));
        setCompletedTasks(done);
      }
    } catch (error) {
      console.error('Gagal mengambil data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getDataTask();
    }, [])
  );

  // Kelompokkan berdasarkan tanggal
  const grouped: Record<string, Task[]> = {};
  completedTasks.forEach((t) => {
    if (!grouped[t.date]) grouped[t.date] = [];
    grouped[t.date].push(t);
  });
  const groupedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const getDayTitle = (dateStr: string) => {
    if (dateStr === today)     return 'Today';
    if (dateStr === yesterday) return 'Yesterday';
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });
  };

  const streak   = Math.min(groupedDates.length, 30);
  const velocity = completedTasks.length > 0
    ? (completedTasks.length / Math.max(groupedDates.length, 1)).toFixed(1)
    : '0.0';

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Image
            source={require('./../../assets/images/d2cec36f008e4b76b7e463818cb70a4b39c590aa.jpg')}
            style={styles.avatar}
          />
          <Text style={styles.appName}>Kinetic Flow</Text>
        </View>
        <TouchableOpacity onPress={() => router.push("/settings")}>
          <Settings size={22} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Text style={styles.heroSub}>TASK HISTORY</Text>
        <Text style={styles.heroTitle}>Completed</Text>
        <View style={styles.heroRow}>
          <View style={styles.divider} />
          <Text style={styles.heroCount}>{completedTasks.length} Tasks Finished</Text>
        </View>

        {/* List grouped */}
        {completedTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No completed tasks yet</Text>
          </View>
        ) : (
          groupedDates.map((dateStr) => (
            <View key={dateStr} style={styles.group}>
              <View style={styles.groupHeader}>
                <Text style={styles.groupTitle}>{getDayTitle(dateStr)}</Text>
                <Text style={styles.groupDate}>{formatDateLabel(dateStr)}</Text>
              </View>

              {grouped[dateStr].map((task) => {
                const color = INTENSITY_COLORS[task.intensity] ?? INTENSITY_COLORS.steady;
                return (
                  <View key={task.id} style={styles.taskCard}>
                    <CheckCircle2 size={24} color="#6C63FF" style={{ marginRight: 12 }} />
                    <View style={styles.taskContent}>
                      <Text style={styles.taskTitle}>{task.title}</Text>
                      {task.description ? (
                        <Text style={styles.taskDesc} numberOfLines={1}>
                          {task.description}
                        </Text>
                      ) : null}
                      <View style={[styles.intensityBadge, { backgroundColor: color.bg }]}>
                        <Text style={[styles.intensityText, { color: color.text }]}>
                          {INTENSITY_LABELS[task.intensity]}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          ))
        )}

        {/* Efficiency Report */}
        {completedTasks.length > 0 && (
          <View style={styles.reportCard}>
            <Text style={styles.reportSub}>EFFICIENCY REPORT</Text>
            <Text style={styles.reportTitle}>
              You're doing great,{'\n'}keep it up!
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>STREAK</Text>
                <Text style={styles.statValue}>{streak}</Text>
                <Text style={styles.statUnit}>Days</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>VELOCITY</Text>
                <Text style={styles.statValue}>{velocity}</Text>
                <Text style={styles.statUnit}>Tasks/Day</Text>
              </View>
            </View>
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  heroSub: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6C63FF',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  heroTitle: {
    fontSize: 40,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 8,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
    gap: 10,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#E5E7EB',
  },
  heroCount: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  group: {
    marginBottom: 24,
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  groupTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  groupDate: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  taskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  taskContent: { flex: 1 },
  taskTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
    textDecorationLine: 'line-through',
    marginBottom: 2,
  },
  taskDesc: {
    fontSize: 11,
    color: '#9CA3AF',
    letterSpacing: 0.3,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  intensityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
  },
  intensityText: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  reportCard: {
    backgroundColor: '#5B4FCF',
    borderRadius: 20,
    padding: 22,
    marginTop: 8,
  },
  reportSub: {
    fontSize: 11,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  reportTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 34,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    padding: 14,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 1,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 32,
  },
  statUnit: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});