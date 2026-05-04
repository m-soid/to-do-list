import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  UserCircle2,
  ShieldCheck,
  Bell,
  Moon,
  LogOut,
  ChevronRight,
  Pencil,
} from 'lucide-react-native';
import { useFocusEffect, useRouter } from 'expo-router';

const PROFILE_KEY = 'kinetic_profile';

export interface Profile {
  nama: string;
  email: string;
  bio: string;
  lokasi: string;
  tema: string;
  member: string;
}

const DEFAULT_PROFILE: Profile = {
  nama:   'Alex Rivera',
  email:  'alex.rivera@smartnote.ai',
  bio:    '',
  lokasi: '',
  tema:   'Azure Light',
  member: '2023',
};

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [darkMode, setDarkMode] = useState(false);

  const getProfile = async () => {
    try {
      const data = await AsyncStorage.getItem(PROFILE_KEY);
      if (data !== null) setProfile(JSON.parse(data));
    } catch (error) {
      console.error('Gagal mengambil profil:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getProfile();
    }, [])
  );

  const handleKeluar = () => {
    Alert.alert('Keluar', 'Apakah kamu yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem(PROFILE_KEY);
          setProfile(DEFAULT_PROFILE);
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar */}
        <View style={styles.avatarWrap}>
          <Image
            source={require('./../../assets/images/d2cec36f008e4b76b7e463818cb70a4b39c590aa.jpg')}
            style={styles.avatar}
          />
          <TouchableOpacity
            style={styles.editAvatarBtn}
            onPress={() => router.push('/editprofile')}
            activeOpacity={0.8}
          >
            <Pencil size={12} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Nama & Email */}
        <Text style={styles.nama}>{profile.nama}</Text>
        <Text style={styles.email}>{profile.email}</Text>
        <View style={styles.memberBadge}>
          <Text style={styles.memberText}>PREMIUM MEMBER</Text>
        </View>

        {/* Akun & Preferensi */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>AKUN & PREFERENSI</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/editprofile')}
            activeOpacity={0.7}
          >
            <View style={styles.menuIconWrap}>
              <UserCircle2 size={18} color="#3B82F6" />
            </View>
            <Text style={styles.menuText}>Edit Profil</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/keamanan')} activeOpacity={0.7}>
            <View style={styles.menuIconWrap}>
              <ShieldCheck size={18} color="#3B82F6" />
            </View>
            <Text style={styles.menuText}>Keamanan</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.separator} />

          <TouchableOpacity style={styles.menuItem} activeOpacity={0.7}>
            <View style={styles.menuIconWrap}>
              <Bell size={18} color="#3B82F6" />
            </View>
            <Text style={styles.menuText}>Notifikasi</Text>
            <ChevronRight size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Tema */}
        <View style={[styles.card, { marginTop: 12 }]}>
          <View style={styles.menuItem}>
            <View style={styles.menuIconWrap}>
              <Moon size={18} color="#3B82F6" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.menuText}>Tema (Gelap/Terang)</Text>
              <Text style={styles.menuSub}>
                {darkMode ? 'Mode Gelap Aktif' : 'Mode Terang Aktif'}
              </Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: '#E5E7EB', true: '#6C63FF' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Tombol Keluar */}
        <TouchableOpacity style={styles.keluarBtn} onPress={handleKeluar} activeOpacity={0.8}>
          <LogOut size={18} color="#EF4444" />
          <Text style={styles.keluarText}>Keluar</Text>
        </TouchableOpacity>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerApp}>To Do List</Text>
          <Text style={styles.footerVersion}>VERSION 2.4.0 (2024)</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  scrollContent: {
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 14,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  editAvatarBtn: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  nama: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 10,
  },
  memberBadge: {
    backgroundColor: '#EDE9FF',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 28,
  },
  memberText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5B4FCF',
    letterSpacing: 1,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1,
    marginBottom: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 6,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  menuSub: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 1,
  },
  separator: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 8,
  },
  keluarBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    paddingVertical: 16,
    marginTop: 20,
  },
  keluarText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#EF4444',
  },
  footer: {
    marginTop: 32,
    alignItems: 'center',
  },
  footerApp: {
    fontSize: 15,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  footerVersion: {
    fontSize: 11,
    color: '#D1D5DB',
    letterSpacing: 0.5,
    marginTop: 2,
  },
});