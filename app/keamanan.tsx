import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  KeyRound,
  ShieldCheck,
  Monitor,
  Smartphone,
  Tablet,
  History,
  Lock,
  Mail,
  ChevronRight,
  LogOut,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import SettingsMenuItem from '@/components/settingmenuitem';

const SECURITY_KEY = 'kinetic_security';

interface SecurityData {
  twoFA: boolean;
}

const DEFAULT: SecurityData = { twoFA: true };

export default function SecurityScreen() {
  const router = useRouter();
  const [twoFA, setTwoFA] = useState(true);

  const loadData = async () => {
    try {
      const data = await AsyncStorage.getItem(SECURITY_KEY);
      if (data !== null) {
        const parsed: SecurityData = JSON.parse(data);
        setTwoFA(parsed.twoFA);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveData = async (val: SecurityData) => {
    try {
      await AsyncStorage.setItem(SECURITY_KEY, JSON.stringify(val));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggle2FA = (val: boolean) => {
    setTwoFA(val);
    saveData({ twoFA: val });
  };

  const handleKeluarSemua = () => {
    Alert.alert(
      'Keluar dari Semua Sesi',
      'Semua perangkat yang terhubung akan dikeluarkan. Lanjutkan?',
      [
        { text: 'Batal', style: 'cancel' },
        { text: 'Keluar Semua', style: 'destructive', onPress: () => {} },
      ]
    );
  };

  const handleLogoutDevice = (nama: string) => {
    Alert.alert('Keluarkan Perangkat', `Keluarkan "${nama}" dari sesi?`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluarkan', style: 'destructive', onPress: () => {} },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Back button */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
        <ChevronRight size={20} color="#374151" style={{ transform: [{ rotate: '180deg' }] }} />
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Text style={styles.heroTitle}>Pusat{'\n'}Keamanan</Text>
        <Text style={styles.heroDesc}>
          Lindungi catatan dan ide kreatif Anda dengan protokol keamanan tingkat lanjut.
        </Text>

        {/* Ubah Kata Sandi */}
        <View style={styles.card}>
          <View style={styles.cardIconWrap}>
            <KeyRound size={20} color="#3B82F6" />
          </View>
          <Text style={styles.cardTitle}>Ubah Kata Sandi</Text>
          <Text style={styles.cardDesc}>
            Terakhir diperbarui 3 bulan yang lalu. Gunakan kombinasi simbol dan angka untuk keamanan maksimal.
          </Text>
          <TouchableOpacity
            style={styles.linkBtn}
            onPress={() => Alert.alert('Perbarui Kata Sandi', 'Fitur ini akan segera tersedia.')}
            activeOpacity={0.7}
          >
            <Text style={styles.linkText}>Perbarui Sekarang</Text>
            <ChevronRight size={14} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {/* 2FA */}
        <View style={styles.card}>
          <View style={styles.cardRowTop}>
            <View style={styles.cardIconWrap}>
              <ShieldCheck size={20} color="#3B82F6" />
            </View>
            <Switch
              value={twoFA}
              onValueChange={handleToggle2FA}
              trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
              thumbColor="#FFFFFF"
            />
          </View>
          <Text style={styles.cardTitle}>Otentikasi Dua Faktor (2FA)</Text>
          <Text style={styles.cardDesc}>
            Tambahkan lapisan keamanan ekstra pada akun Anda dengan kode verifikasi dari perangkat seluler.
          </Text>
          {twoFA && (
            <View style={styles.activeBadge}>
              <ShieldCheck size={12} color="#3B82F6" />
              <Text style={styles.activeBadgeText}>AKTIF: GOOGLE AUTHENTICATOR</Text>
            </View>
          )}
        </View>

        {/* Perangkat Terhubung */}
        <View style={styles.card}>
          <View style={styles.cardRowTop}>
            <Text style={styles.cardTitle}>Perangkat{'\n'}Terhubung</Text>
            <TouchableOpacity onPress={handleKeluarSemua} activeOpacity={0.7}>
              <Text style={styles.keluarSemua}>Keluar{'\n'}dari{'\n'}Semua{'\n'}Sesi</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.cardDesc, { marginBottom: 16 }]}>
            Kelola perangkat yang memiliki akses ke akun SmartNote Anda.
          </Text>

          {/* Device list */}
          {[
            { icon: <Monitor size={18} color="#6B7280" />, nama: 'MacBook Pro 14"', info: 'Jakarta, Indonesia • Safari\ndi macOS Sonoma', sesiIni: true },
            { icon: <Smartphone size={18} color="#6B7280" />, nama: 'iPhone 15 Pro', info: 'Bandung, Indonesia •\nSmartNote App v2.4.1', sesiIni: false },
            { icon: <Tablet size={18} color="#6B7280" />, nama: 'iPad Pro 12.9"', info: 'Jakarta, Indonesia •\nSmartNote App v2.4.1', sesiIni: false },
          ].map((device, i) => (
            <View key={i} style={styles.deviceItem}>
              <View style={styles.deviceIconWrap}>{device.icon}</View>
              <View style={styles.deviceInfo}>
                <View style={styles.deviceNameRow}>
                  <Text style={styles.deviceName}>{device.nama}</Text>
                  {device.sesiIni && (
                    <View style={styles.sesiIniBadge}>
                      <Text style={styles.sesiIniText}>SESI INI</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.deviceMeta}>{device.info}</Text>
              </View>
              {!device.sesiIni && (
                <TouchableOpacity onPress={() => handleLogoutDevice(device.nama)} activeOpacity={0.7}>
                  <LogOut size={18} color="#9CA3AF" />
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Menu bawah - reusable SettingsMenuItem */}
        <View style={styles.menuGroup}>
          <SettingsMenuItem
            icon={<History size={18} color="#6B7280" />}
            label={'Log Aktivitas\nLihat riwayat login dan perubahan keamanan akun Anda.'}
            onPress={() => Alert.alert('Log Aktivitas', 'Fitur ini akan segera tersedia.')}
          />
          <SettingsMenuItem
            icon={<Lock size={18} color="#6B7280" />}
            label={'Enkripsi Data\nAktifkan enkripsi end-to-end untuk catatan sensitif Anda.'}
            onPress={() => Alert.alert('Enkripsi Data', 'Fitur ini akan segera tersedia.')}
          />
          <SettingsMenuItem
            icon={<Mail size={18} color="#6B7280" />}
            label={'Notifikasi Login\nDapatkan peringatan instan jika ada akses mencurigakan.'}
            onPress={() => Alert.alert('Notifikasi Login', 'Fitur ini akan segera tersedia.')}
          />
        </View>

        {/* Butuh Bantuan */}
        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Butuh Bantuan?</Text>
          <Text style={styles.helpDesc}>
            Hubungi tim dukungan kami jika Anda menemukan aktivitas yang tidak sah.
          </Text>
          <View style={styles.helpBtns}>
            <TouchableOpacity style={styles.helpBtnOutline} activeOpacity={0.7}>
              <Text style={styles.helpBtnOutlineText}>Pusat{'\n'}Bantuan</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.helpBtnFill} activeOpacity={0.85}>
              <Text style={styles.helpBtnFillText}>Kontak{'\n'}Support</Text>
            </TouchableOpacity>
          </View>
        </View>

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
  backBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignSelf: 'flex-start',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 44,
    marginBottom: 10,
  },
  heroDesc: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  cardIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20,
  },
  linkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 12,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B82F6',
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  activeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6B7280',
    letterSpacing: 0.5,
  },
  keluarSemua: {
    fontSize: 12,
    fontWeight: '700',
    color: '#EF4444',
    textAlign: 'right',
    lineHeight: 18,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  deviceIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceInfo: { flex: 1 },
  deviceNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 2,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  sesiIniBadge: {
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sesiIniText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#3B82F6',
    letterSpacing: 0.5,
  },
  deviceMeta: {
    fontSize: 12,
    color: '#9CA3AF',
    lineHeight: 17,
  },
  menuGroup: {
    gap: 2,
    marginBottom: 14,
  },
  helpSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 6,
  },
  helpDesc: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  helpBtns: {
    flexDirection: 'row',
    gap: 12,
  },
  helpBtnOutline: {
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    borderRadius: 16,
    paddingHorizontal: 28,
    paddingVertical: 14,
    alignItems: 'center',
  },
  helpBtnOutlineText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
    lineHeight: 20,
  },
  helpBtnFill: {
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    paddingHorizontal: 28,
    paddingVertical: 14,
    alignItems: 'center',
    shadowColor: '#3B82F6',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  helpBtnFillText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    lineHeight: 20,
  },
});