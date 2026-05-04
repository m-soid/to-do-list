import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Pencil,
  Calendar,
  Clock,
  Paperclip,
  Plus,
  Check,
  Trash2,
} from 'lucide-react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Task } from '@/components/Taskcard';
import { TextInput } from 'react-native';

const STORAGE_KEY = 'kinetic_tasks';

// ─── Types ────────────────────────────────────────────────────────────────────
interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  hasAttachment?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatDate = (ymd: string): string => {
  const [y, m, d] = ymd.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const INTENSITY_TAG: Record<string, { label: string; color: string }> = {
  high:   { label: 'HIGH PRIORITY', color: '#F472B6' },
  steady: { label: 'STEADY PACE',   color: '#A78BFA' },
  low:    { label: 'LOW FOCUS',     color: '#34D399' },
};

// ─── SubTask Row ──────────────────────────────────────────────────────────────
function SubTaskRow({
  subtask,
  onToggle,
}: {
  subtask: SubTask;
  onToggle: (id: string) => void;
}) {
  return (
    <View style={styles.subtaskRow}>
      <TouchableOpacity
        style={[styles.subtaskCheck, subtask.completed && styles.subtaskCheckDone]}
        onPress={() => onToggle(subtask.id)}
        activeOpacity={0.7}
      >
        {subtask.completed && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
      </TouchableOpacity>
      <Text style={[styles.subtaskTitle, subtask.completed && styles.subtaskTitleDone]}>
        {subtask.title}
      </Text>
      {subtask.hasAttachment && (
        <Paperclip size={16} color="#6C63FF" style={{ marginLeft: 'auto' }} />
      )}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function EditTaskScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ task?: string }>();

  const paramTask: Task | null = params.task ? JSON.parse(params.task as string) : null;

  const [task,             setTask]             = useState<Task | null>(paramTask);
  const [newSubtask,       setNewSubtask]        = useState('');
  const [showSubtaskInput, setShowSubtaskInput] = useState(false);
  const [subtasks,         setSubtasks]         = useState<SubTask[]>([]);

  // Refresh data dari AsyncStorage tiap kali balik ke screen ini
  // (misalnya habis dari addtask/edit)
  useFocusEffect(
    useCallback(() => {
      if (!paramTask) return;
      const load = async () => {
        try {
          const raw = await AsyncStorage.getItem(STORAGE_KEY);
          const tasks: Task[] = raw ? JSON.parse(raw) : [];
          const fresh = tasks.find((t) => t.id === paramTask.id);
          if (fresh) setTask(fresh);
        } catch (e) {
          console.error('Gagal load task:', e);
        }
      };
      load();
    }, [])
  );

  if (!task) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ color: '#111827', padding: 20 }}>Task not found.</Text>
      </SafeAreaView>
    );
  }

  const tag = INTENSITY_TAG[task.intensity] ?? INTENSITY_TAG.steady;

  // ── Tap pensil → ke addtask dengan data task yang ada ──
  const handleGoEdit = () => {
    router.push({
      pathname: '/addtask',
      params: { task: JSON.stringify(task) },
    });
  };

  // ── Toggle subtask ──
  const handleSubtaskToggle = (id: string) => {
    setSubtasks((prev) =>
      prev.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  // ── Add subtask ──
  const handleAddSubtask = () => {
    if (newSubtask.trim() === '') return;
    setSubtasks((prev) => [
      ...prev,
      { id: Date.now().toString(), title: newSubtask.trim(), completed: false },
    ]);
    setNewSubtask('');
    setShowSubtaskInput(false);
  };

  // ── Mark complete / incomplete ──
  const handleMarkComplete = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const tasks: Task[] = raw ? JSON.parse(raw) : [];
      const updated = tasks.map((t) =>
        t.id === task.id ? { ...t, completed: !t.completed } : t
      );
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setTask((prev) => prev ? { ...prev, completed: !prev.completed } : prev);
    } catch (e) {
      console.error('Gagal update:', e);
    }
  };

  // ── Delete ──
  const handleDelete = () => {
    Alert.alert('Hapus Task', 'Yakin mau hapus task ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const raw = await AsyncStorage.getItem(STORAGE_KEY);
            const tasks: Task[] = raw ? JSON.parse(raw) : [];
            const filtered = tasks.filter((t) => t.id !== task.id);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
            router.back();
          } catch (e) {
            console.error('Gagal hapus:', e);
          }
        },
      },
    ]);
  };

  const subtasksDone  = subtasks.filter((s) => s.completed).length;
  const subtasksTotal = subtasks.length;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* ── Top Bar ── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.topBtn}>
            <ArrowLeft size={22} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Kinetic Flow</Text>
          {/* Tap pensil → langsung ke addtask (edit mode) */}
          <TouchableOpacity onPress={handleGoEdit} style={styles.topBtn}>
            <Pencil size={20} color="#374151" />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Tags ── */}
          <View style={styles.tagRow}>
            <View style={[styles.tag, { backgroundColor: tag.color + '28', borderColor: tag.color }]}>
              <Text style={[styles.tagText, { color: tag.color }]}>{tag.label}</Text>
            </View>
          </View>

          {/* ── Title ── */}
          <Text style={styles.titleText}>{task.title}</Text>

          {/* ── Date & Time ── */}
          <View style={styles.metaRow}>
            <Calendar size={14} color="#9CA3AF" />
            <Text style={styles.metaText}>{formatDate(task.date)}</Text>
            <Clock size={14} color="#9CA3AF" style={{ marginLeft: 16 }} />
            <Text style={styles.metaText}>4:00 PM</Text>
          </View>

          {/* ── Project Scope ── */}
          <Text style={styles.sectionLabel}>PROJECT SCOPE</Text>
          <Text style={styles.descText}>
            {task.description !== ''
              ? task.description
              : 'Belum ada deskripsi. Tap ikon pensil untuk menambahkan.'}
          </Text>

          {/* ── Execution Roadmap ── */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionLabel}>EXECUTION ROADMAP</Text>
            {subtasksTotal > 0 && (
              <Text style={styles.subtaskCount}>{subtasksDone}/{subtasksTotal}</Text>
            )}
          </View>

          {subtasks.length === 0 && (
            <Text style={styles.emptySubtask}>Belum ada subtask.</Text>
          )}

          {subtasks.map((s) => (
            <SubTaskRow key={s.id} subtask={s} onToggle={handleSubtaskToggle} />
          ))}

          {/* Inline add subtask */}
          {showSubtaskInput && (
            <View style={styles.newSubtaskRow}>
              <TextInput
                style={styles.newSubtaskInput}
                value={newSubtask}
                onChangeText={setNewSubtask}
                placeholder="Nama subtask..."
                placeholderTextColor="#C4C9D4"
                autoFocus
                onSubmitEditing={handleAddSubtask}
                returnKeyType="done"
              />
              <TouchableOpacity onPress={handleAddSubtask} style={styles.newSubtaskConfirm}>
                <Check size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={styles.addSubtask}
            onPress={() => setShowSubtaskInput(true)}
            activeOpacity={0.7}
          >
            <Plus size={16} color="#6C63FF" />
            <Text style={styles.addSubtaskText}>Add Subtask</Text>
          </TouchableOpacity>

          <View style={{ height: 120 }} />
        </ScrollView>

        {/* ── Bottom Actions ── */}
        <View style={styles.bottomBar}>
          <TouchableOpacity
            style={[styles.markCompleteBtn, task.completed && styles.markCompleteBtnDone]}
            onPress={handleMarkComplete}
            activeOpacity={0.85}
          >
            <Check size={18} color="#FFFFFF" strokeWidth={2.5} />
            <Text style={styles.markCompleteText}>
              {task.completed ? 'Mark as Incomplete' : 'Mark as Complete'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.8}>
            <Trash2 size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F3F4F6' },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  topBtn:   { minWidth: 1 },
  topTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },

  scroll:        { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },

  tagRow:   { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tag:      { borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4 },
  tagText:  { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },

  titleText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 40,
    marginBottom: 14,
  },

  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 24,
  },
  metaText: { fontSize: 13, color: '#9CA3AF', fontWeight: '500' },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 4,
  },
  subtaskCount:  { fontSize: 12, fontWeight: '700', color: '#6C63FF', marginBottom: 6 },
  emptySubtask:  { fontSize: 13, color: '#C4C9D4', marginBottom: 8 },

  descText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 22,
    marginBottom: 20,
  },

  coverImage: {
    backgroundColor: '#374151',
    borderRadius: 20,
    height: 180,
    marginBottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coverBlobOuter: {
    width: 100,
    height: 120,
    backgroundColor: '#4B5563',
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 16,
  },
  coverBlobInner: {
    width: 36,
    height: 36,
    backgroundColor: '#F9FAFB',
    borderRadius: 18,
  },

  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
    gap: 12,
  },
  subtaskCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskCheckDone:  { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  subtaskTitle:      { flex: 1, fontSize: 14, color: '#374151', fontWeight: '500' },
  subtaskTitleDone:  { color: '#9CA3AF', textDecorationLine: 'line-through' },

  newSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
    gap: 8,
  },
  newSubtaskInput:   { flex: 1, fontSize: 14, color: '#111827', paddingVertical: 8 },
  newSubtaskConfirm: { backgroundColor: '#6C63FF', borderRadius: 8, padding: 8 },

  addSubtask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
    marginBottom: 20,
  },
  addSubtaskText: { fontSize: 14, fontWeight: '600', color: '#6C63FF' },

  collaboratorsCard: {
    backgroundColor: '#E5E7EB',
    borderRadius: 20,
    padding: 20,
    marginBottom: 8,
  },
  collaboratorsLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1,
    marginBottom: 14,
  },
  avatarRow: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  avatarExtra: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6C63FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  avatarExtraText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },

  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    backgroundColor: '#F3F4F6',
  },
  markCompleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    paddingVertical: 16,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  markCompleteBtnDone: { backgroundColor: '#10B981', shadowColor: '#10B981' },
  markCompleteText:    { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  deleteBtn: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});