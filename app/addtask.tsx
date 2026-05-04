import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import CalendarPicker from '@/components/Calendarpicker';
import IntensitySelector from '@/components/Intensityselector';
import { Task } from '@/components/Taskcard';

const STORAGE_KEY = 'kinetic_tasks';

const toYMD = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export default function AddTaskModal() {
  const router = useRouter();
  const params = useLocalSearchParams<{ task?: string }>();

  const editingTask: Task | null = params.task ? JSON.parse(params.task) : null;

  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [date,        setDate]        = useState(toYMD(new Date()));
  const [intensity,   setIntensity]   = useState<Task['intensity']>('steady');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDate(editingTask.date);
      setIntensity(editingTask.intensity);
    }
  }, []);

  const handleSimpan = async () => {
    if (title.trim() === '') {
      Alert.alert('Oops!', 'Judul task tidak boleh kosong.');
      return;
    }

    try {
      const dataLama = await AsyncStorage.getItem(STORAGE_KEY);
      const tasks: Task[] = dataLama ? JSON.parse(dataLama) : [];

      let dataBaru: Task[];

      if (editingTask) {
        dataBaru = tasks.map((t) =>
          t.id === editingTask.id
            ? { ...t, title: title.trim(), description: description.trim(), date, intensity }
            : t
        );
      } else {
        const taskBaru: Task = {
          id:          Date.now().toString(),
          title:       title.trim(),
          description: description.trim(),
          date,
          intensity,
          completed:   false,
        };
        dataBaru = [...tasks, taskBaru];
      }

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataBaru));
      router.back();
    } catch (error) {
      console.error('Gagal menyimpan task:', error);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.topBtn}>
            <X size={20} color="#6B7280" />
          </TouchableOpacity>
          <Text style={styles.topTitle}>
            {editingTask ? 'Edit Task' : 'New Task'}
          </Text>
          <TouchableOpacity onPress={handleSimpan} style={styles.topBtn}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero */}
          <Text style={styles.heroSub}>TASK CREATION</Text>
          <Text style={styles.heroTitle}>Define your{'\n'}next move.</Text>

          {/* The Objective */}
          <Text style={styles.fieldLabel}>THE OBJECTIVE</Text>
          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            placeholderTextColor="#C4C9D4"
            value={title}
            onChangeText={setTitle}
          />

          {/* Context & Details */}
          <Text style={styles.fieldLabel}>CONTEXT & DETAILS</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Add any specific requirements or links..."
            placeholderTextColor="#C4C9D4"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Timeline */}
          <View style={{ marginTop: 16 }}>
            <CalendarPicker selectedDate={date} onChange={setDate} />
          </View>

          {/* Intensity */}
          <View style={{ marginTop: 16 }}>
            <IntensitySelector selected={intensity} onChange={setIntensity} />
          </View>

          {/* Save Task Button */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSimpan} activeOpacity={0.85}>
            <Text style={styles.saveBtnText}>
              {editingTask ? 'Update Task' : 'Save Task'}
            </Text>
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  topBtn: { minWidth: 50 },
  topTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  saveText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#6C63FF',
    textAlign: 'right',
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
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 34,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 42,
    marginBottom: 28,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1,
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#ECECF0',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    color: '#111827',
  },
  textArea: {
    height: 100,
    paddingTop: 14,
  },
  saveBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 12,
    shadowColor: '#6C63FF',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#6B7280',
  },
});