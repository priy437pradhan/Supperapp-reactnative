import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ArrowLeft,
  User as UserIcon,
  Mail,
  Phone,
  Shield,
  LogOut,
  Settings,
} from 'lucide-react-native';
import useAuth from '@/hooks/useAuth';
import { showConfirmation } from '@/utils/alert';

export default function Profile() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    showConfirmation('Logout', 'Are you sure you want to sign out?', async () => {
      await logout();
      router.replace('/(auth)/login');
    });
  };

  const HEADER_BG = '#0891b2';
  const HEADER_ACCENT = '#22d3ee';
  const initial = (user?.name ?? 'U').charAt(0).toUpperCase();

  return (
    <View className="flex-1" style={{ backgroundColor: HEADER_BG }}>
      <StatusBar barStyle="light-content" backgroundColor={HEADER_BG} />

      <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: HEADER_BG }}>
        <ScrollView
          className="flex-1"
          style={{ backgroundColor: '#fafafa' }}
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* ═══ SLIM HEADER ═══ */}
          <View
            style={{
              backgroundColor: HEADER_BG,
              paddingHorizontal: 16,
              paddingTop: 6,
              paddingBottom: 60,
              overflow: 'hidden',
              alignItems: 'center',
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: -60,
                right: -50,
                width: 220,
                height: 220,
                borderRadius: 110,
                backgroundColor: HEADER_ACCENT,
                opacity: 0.5,
              }}
            />
            <View
              style={{
                position: 'absolute',
                top: 80,
                left: -40,
                width: 150,
                height: 150,
                borderRadius: 75,
                backgroundColor: '#0e7490',
                opacity: 0.4,
              }}
            />

            {/* Compact top bar */}
            <View className="w-full flex-row items-center justify-between mb-5">
              <TouchableOpacity
                onPress={() => router.back()}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ArrowLeft size={18} color="#fff" />
              </TouchableOpacity>

              <Text className="text-white font-black text-sm">Profile</Text>

              <View style={{ width: 36 }} />
            </View>

            {/* Avatar */}
            <View
              style={{
                width: 84,
                height: 84,
                borderRadius: 42,
                backgroundColor: 'rgba(255,255,255,0.25)',
                borderWidth: 3,
                borderColor: 'rgba(255,255,255,0.4)',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <Text className="text-white font-black" style={{ fontSize: 36 }}>{initial}</Text>
            </View>

            <Text className="text-white font-black tracking-tight" style={{ fontSize: 20 }}>
              {user?.name || 'Stringer'}
            </Text>
            <View
              className="mt-1.5 px-3 py-0.5 rounded-full"
              style={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.3)',
              }}
            >
              <Text className="text-white text-[10px] font-bold tracking-widest uppercase">
                {user?.role_name?.replace('ROLE_', '') ?? 'STRINGER'}
              </Text>
            </View>
          </View>

          {/* White curved content */}
          <View
            style={{
              backgroundColor: '#fafafa',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              marginTop: -12,
              paddingTop: 14,
              paddingHorizontal: 16,
            }}
          >
            <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 px-1">
              Account Info
            </Text>

            <View
              className="bg-white mb-4 overflow-hidden"
              style={{
                borderRadius: 18,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <InfoRow Icon={UserIcon} bg="#dbeafe" iconColor="#2563eb" label="User ID" value={String(user?.user_id ?? '')} />
              <InfoRow Icon={Mail} bg="#fef3c7" iconColor="#d97706" label="Email" value={user?.email || '—'} />
              <InfoRow Icon={Phone} bg="#dcfce7" iconColor="#16a34a" label="Phone" value={user?.phone || '—'} />
              <InfoRow Icon={Shield} bg="#ede9fe" iconColor="#7c3aed" label="Role" value={user?.role_name || '—'} last />
            </View>

            <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 px-1">
              App
            </Text>

            <View
              className="bg-white mb-4"
              style={{
                borderRadius: 18,
                padding: 14,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 2,
                flexDirection: 'row',
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 11,
                  backgroundColor: '#f3f4f6',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                }}
              >
                <Settings size={16} color="#6b7280" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-black text-gray-900">Version</Text>
                <Text className="text-xs text-gray-500 mt-0.5">Stringer v1.0.0</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleLogout}
              activeOpacity={0.85}
              style={{
                borderRadius: 18,
                padding: 16,
                backgroundColor: '#dc2626',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                shadowColor: '#dc2626',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 6,
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  top: -30,
                  right: -30,
                  width: 110,
                  height: 110,
                  borderRadius: 55,
                  backgroundColor: '#ec4899',
                  opacity: 0.4,
                }}
              />
              <LogOut size={16} color="#fff" />
              <Text className="text-white font-black ml-2 text-base">Sign Out</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function InfoRow({
  Icon,
  bg,
  iconColor,
  label,
  value,
  last,
}: {
  Icon: any;
  bg: string;
  iconColor: string;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      className={`flex-row items-center px-4 py-3.5 ${last ? '' : 'border-b border-gray-50'}`}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Icon size={15} color={iconColor} />
      </View>
      <View className="flex-1">
        <Text className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">{label}</Text>
        <Text className="text-sm font-bold text-gray-900 mt-0.5">{value}</Text>
      </View>
    </View>
  );
}