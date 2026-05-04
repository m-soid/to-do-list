import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useState } from 'react';
import {
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, Plus } from 'lucide-react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import TaskCard, { Task } from '@/components/Taskcard';
import UpcomingCard from '@/components/Upcomingcard';

const STORAGE_KEY = 'kinetic_tasks';

const toYMD = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function HomeScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);

  const today = toYMD(new Date());

  const todayTasks    = tasks.filter((t) => t.date === today);
  const upcomingTasks = tasks
    .filter((t) => t.date > today)
    .sort((a, b) => a.date.localeCompare(b.date));

  const completedCount = todayTasks.filter((t) => t.completed).length;
  const totalCount     = todayTasks.length;
  const momentum       = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getDataTask = async () => {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (data !== null) setTasks(JSON.parse(data));
    } catch (error) {
      console.error('Gagal mengambil data:', error);
    }
  };

  const simpanDataTask = async (dataBaru: Task[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataBaru));
      setTasks(dataBaru);
    } catch (error) {
      console.error('Gagal menyimpan data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getDataTask();
    }, [])
  );

  const handleToggle = async (id: string) => {
    const dataBaru = tasks.map((t) =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    await simpanDataTask(dataBaru);
  };

  const handleDelete = async (id: string) => {
    const dataBaru = tasks.filter((t) => t.id !== id);
    await simpanDataTask(dataBaru);
  };

  const handleEdit = (task: Task) => {
    router.push({ pathname: '/addtask', params: { task: JSON.stringify(task) } });
  };

  const handleAdd = () => {
    router.push('/addtask');
  };

  const getMomentumLabel = () => {
    if (momentum >= 80) return 'Focusing';
    if (momentum >= 50) return 'On Track';
    if (momentum >= 20) return 'Getting Started';
    return 'Just Warming Up';
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push("/(tabs)/profile")} style={styles.headerLeft}>
          <Image
            source={require('./../../assets/images/d2cec36f008e4b76b7e463818cb70a4b39c590aa.jpg')}
            style={styles.avatar}
          />
          <Text style={styles.appName}>Kinetic Flow</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.push("/settings")}>
          <Settings size={22} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Daily Momentum */}
        <View style={styles.momentumSection}>
          <Text style={styles.momentumLabel}>DAILY MOMENTUM</Text>
          <View style={styles.momentumRow}>
            <Text style={styles.momentumPercent}>{momentum}%</Text>
            <View>
              <Text style={styles.momentumStatus}>{getMomentumLabel()}</Text>
              <Text style={styles.momentumSub}>
                {completedCount} of {totalCount} tasks done
              </Text>
            </View>
          </View>
        </View>

        {/* Today */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today</Text>
          <View style={styles.taskCountBadge}>
            <Text style={styles.taskCountText}>{todayTasks.length} TASKS</Text>
          </View>
        </View>

        {todayTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No tasks for today</Text>
          </View>
        ) : (
          todayTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))
        )}

        {/* Upcoming */}
        <View style={[styles.sectionHeader, { marginTop: 20 }]}>
          <Text style={styles.sectionTitle}>Upcoming</Text>
          <Text style={styles.seeAll}>See all</Text>
        </View>

        {upcomingTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No upcoming tasks</Text>
          </View>
        ) : (
          upcomingTasks.map((task) => (
            <UpcomingCard
              key={task.id}
              task={task}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handleAdd} activeOpacity={0.85}>
        <Plus size={26} color="#FFFFFF" />
      </TouchableOpacity>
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
  momentumSection: { marginBottom: 28 },
  momentumLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1,
    marginBottom: 4,
  },
  momentumRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  momentumPercent: {
    fontSize: 52,
    fontWeight: '800',
    color: '#111827',
  },
  momentumStatus: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6C63FF',
  },
  momentumSub: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  taskCountBadge: {
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  taskCountText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6C63FF',
  },
  emptyState: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6C63FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#6C63FF',
    shadowOpacity: 0.4,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});