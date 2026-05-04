import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Camera, Globe, Palette } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Profile } from './(tabs)/profile';

const PROFILE_KEY = 'kinetic_profile';

const DEFAULT_PROFILE: Profile = {
  nama:   'Alex Rivera',
  email:  'alex.rivera@smartnote.ai',
  bio:    '',
  lokasi: '',
  tema:   'Azure Light',
  member: '2023',
};

export default function EditProfileScreen() {
  const router = useRouter();

  const [nama,   setNama]   = useState('');
  const [email,  setEmail]  = useState('');
  const [bio,    setBio]    = useState('');
  const [lokasi, setLokasi] = useState('');
  const [tema,   setTema]   = useState('Azure Light');

  // Load profil dari AsyncStorage
  const getProfile = async () => {
    try {
      const data = await AsyncStorage.getItem(PROFILE_KEY);
      const profil: Profile = data ? JSON.parse(data) : DEFAULT_PROFILE;
      setNama(profil.nama);
      setEmail(profil.email);
      setBio(profil.bio);
      setLokasi(profil.lokasi);
      setTema(profil.tema);
    } catch (error) {
      console.error('Gagal mengambil profil:', error);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  // Simpan profil ke AsyncStorage
  const handleSimpan = async () => {
    if (nama.trim() === '') {
      Alert.alert('Oops!', 'Nama tidak boleh kosong.');
      return;
    }

    try {
      const profilBaru: Profile = {
        nama:   nama.trim(),
        email:  email.trim(),
        bio:    bio.trim(),
        lokasi: lokasi.trim(),
        tema,
        member: DEFAULT_PROFILE.member,
      };
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profilBaru));
      router.back();
    } catch (error) {
      console.error('Gagal menyimpan profil:', error);
    }
  };

  // Reset profil ke default
  const handleDiscard = () => {
    Alert.alert('Discard Changes', 'Batalkan semua perubahan?', [
      { text: 'Tidak', style: 'cancel' },
      { text: 'Ya, batalkan', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Edit Profile</Text>
          <Image
            source={require('./../assets/images/icon.png')}
            style={styles.topAvatar}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Image
                source={require('./../assets/images/d2cec36f008e4b76b7e463818cb70a4b39c590aa.jpg')}
                style={styles.avatar}
              />
              <TouchableOpacity style={styles.cameraBtn} activeOpacity={0.8}>
                <Camera size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.memberSince}>MEMBER SINCE {DEFAULT_PROFILE.member}</Text>
            <Text style={styles.avatarHint}>Recommended: 1000 × 1000px</Text>
          </View>

          {/* Form Fields */}
          <Text style={styles.fieldLabel}>NAMA LENGKAP</Text>
          <TextInput
            style={[styles.input, styles.inputActive]}
            value={nama}
            onChangeText={setNama}
            placeholder="Nama lengkap kamu"
            placeholderTextColor="#C4C9D4"
          />

          <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            placeholderTextColor="#C4C9D4"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.fieldLabel}>BIO</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={bio}
            onChangeText={setBio}
            placeholder="Ceritakan sedikit tentang dirimu..."
            placeholderTextColor="#C4C9D4"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          {/* Location & Theme */}
          <View style={styles.row2}>
            <View style={styles.halfCard}>
              <Text style={styles.halfLabel}>LOCATION</Text>
              <View style={styles.halfRow}>
                <TextInput
                  style={styles.halfInput}
                  value={lokasi}
                  onChangeText={setLokasi}
                  placeholder="Kota, Negara"
                  placeholderTextColor="#C4C9D4"
                />
                <Globe size={18} color="#9CA3AF" />
              </View>
            </View>

            <View style={styles.halfCard}>
              <Text style={styles.halfLabel}>THEME</Text>
              <View style={styles.halfRow}>
                <Text style={styles.halfValue}>{tema}</Text>
                <Palette size={18} color="#9CA3AF" />
              </View>
            </View>
          </View>

          <View style={{ height: 32 }} />
        </ScrollView>

        {/* Bottom Buttons */}
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.discardBtn} onPress={() => router.push("/(tabs)/profile")} activeOpacity={0.7}>
            <Text style={styles.discardText}>Discard</Text>
            <Text style={styles.discardText}>Changes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSimpan} activeOpacity={0.85}>
            <Text style={styles.saveText}>Save</Text>
            <Text style={styles.saveText}>Changes</Text>
          </TouchableOpacity>
        </View>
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
  backBtn: { padding: 4 },
  topTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  topAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 28,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 10,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 22,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: -6,
    right: -6,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#F3F4F6',
  },
  memberSince: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    letterSpacing: 1,
    marginTop: 4,
  },
  avatarHint: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 2,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3B82F6',
    letterSpacing: 1,
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  inputActive: {
    borderColor: '#3B82F6',
  },
  textArea: {
    height: 120,
    paddingTop: 14,
  },
  row2: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  halfCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  halfLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 1,
    marginBottom: 6,
  },
  halfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  halfInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    padding: 0,
  },
  halfValue: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 14,
    backgroundColor: '#F3F4F6',
  },
  discardBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center"
  },
  discardText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  saveBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 50,
    paddingHorizontal: 40,
    paddingVertical: 10,
    shadowColor: '#3B82F6',
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center"
  },
  saveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 20,
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center"
  },
});