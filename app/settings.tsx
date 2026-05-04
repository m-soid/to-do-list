import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  UserCircle2,
  ShieldCheck,
  Palette,
  Globe,
  Info,
} from 'lucide-react-native';
import { useRouter } from 'expo-router';
import SettingsMenuItem from '@/components/settingmenuitem';

export default function SettingsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <Text style={styles.heroSub}>PERSONALIZE WORKSPACE</Text>
        <Text style={styles.heroTitle}>Settings</Text>
        <Text style={styles.heroDesc}>
          Refine your creative environment. Manage your identity, visual
          preferences, and localized experience within the digital atelier.
        </Text>

        {/* Akun Card */}
        <View style={styles.card}>
          <UserCircle2 size={28} color="#3B82F6" style={{ marginBottom: 8 }} />
          <Text style={styles.cardTitle}>Akun</Text>
          <Text style={styles.cardDesc}>
            Manage your profile and subscription status
          </Text>
          <View style={{ marginTop: 14 }}>
            <TouchableOpacity onPress={() => router.push("/(tabs)/profile")}>
                <SettingsMenuItem
                icon={<UserCircle2 size={16} color="#374151" />}
                label="Informasi Profil"
                onPress={() => router.push('//(tabs)/profile')}
                />
            </TouchableOpacity>
            <TouchableOpacity >
                <SettingsMenuItem
                icon={<ShieldCheck size={16} color="#374151" />}
                label="Keamanan"
                onPress={() => router.push("/keamanan")}
                />
            </TouchableOpacity>
          </View>
        </View>

        {/* Tampilan Card */}
        <View style={styles.card}>
          <Palette size={28} color="#3B82F6" style={{ marginBottom: 8 }} />
          <Text style={styles.cardTitle}>Tampilan</Text>
          <Text style={styles.cardDesc}>Customize themes and typography</Text>

          <TouchableOpacity style={styles.temaBtn} activeOpacity={0.85}>
            <Text style={styles.temaBtnText}>Buka Galeri Tema →</Text>
          </TouchableOpacity>

          {/* Preview image placeholder */}
          <View style={styles.temaPreview}>
            <Image
              source={require('./../assets/images/fe360d0f8d2833fec9c9179cff0d730712cf6f14.png')}
              style={styles.temaImage}
              resizeMode="cover"
            />
            <View style={styles.temaBar}>
              <View style={styles.temaBarInner} />
            </View>
          </View>
        </View>

        {/* Bahasa Card */}
        <View style={[styles.card, styles.rowCard]}>
          <View style={styles.bahasaIconWrap}>
            <Globe size={22} color="#3B82F6" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Bahasa</Text>
            <Text style={styles.cardDesc}>Indonesia (ID)</Text>
          </View>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.ubahText}>Ubah</Text>
          </TouchableOpacity>
        </View>

        {/* Tentang Aplikasi */}
        <SettingsMenuItem
          icon={<Info size={20} color="#3B82F6" />}
          label={'Tentang Aplikasi\nv2.4.0 • Enterprise Edition'}
        />

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerApp}>SmartNote</Text>
          <Text style={styles.footerSub}>DESIGNED FOR DIGITAL CRAFTSMEN</Text>
          <View style={styles.footerLinks}>
            <TouchableOpacity><Text style={styles.footerLink}>Privacy</Text></TouchableOpacity>
            <TouchableOpacity><Text style={styles.footerLink}>Terms</Text></TouchableOpacity>
            <TouchableOpacity><Text style={styles.footerLink}>Support</Text></TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#EEF2F5',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 40,
  },
  heroSub: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3B82F6',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 38,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },
  heroDesc: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 22,
    marginBottom: 28,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 4,
  },
  cardDesc: {
    fontSize: 13,
    color: '#9CA3AF',
    lineHeight: 18,
  },
  temaBtn: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 12,
  },
  temaBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  temaPreview: {
    borderRadius: 12,
    overflow: 'hidden',
    height: 110,
    backgroundColor: '#D1D5DB',
    justifyContent: 'flex-end',
  },
  temaImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.7,
  },
  temaBar: {
    margin: 10,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 4,
  },
  temaBarInner: {
    width: '30%',
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  bahasaIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ubahText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3B82F6',
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerApp: {
    fontSize: 16,
    fontWeight: '700',
    color: '#9CA3AF',
    marginBottom: 2,
  },
  footerSub: {
    fontSize: 10,
    fontWeight: '600',
    color: '#D1D5DB',
    letterSpacing: 1,
    marginBottom: 8,
  },
  footerLinks: {
    flexDirection: 'row',
    gap: 20,
  },
  footerLink: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
});