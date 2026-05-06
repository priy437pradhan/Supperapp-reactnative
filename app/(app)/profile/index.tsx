import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, User, Mail, Phone, Shield, LogOut } from 'lucide-react-native';
import useAuth from '@/hooks/useAuth';
import { showConfirmation } from '@/utils/alert';

export default function Profile() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    showConfirmation('Logout', 'Are you sure?', async () => {
      await logout();
      router.replace('/(auth)/login');
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={22} color="#374151" />
        </TouchableOpacity>
        <Text className="ml-3 text-lg font-semibold text-gray-900">Profile</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
        {/* Avatar block */}
        <View className="bg-orange-500 rounded-2xl p-6 items-center mb-4">
          <View className="w-20 h-20 rounded-full bg-white/30 items-center justify-center mb-3">
            <Text className="text-white text-3xl font-bold">
              {(user?.name ?? 'U').charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text className="text-white text-xl font-bold">
            {user?.name || 'Stringer'}
          </Text>
          <Text className="text-orange-100 text-sm mt-1">
            {user?.role_name?.replace('ROLE_', '') ?? 'STRINGER'}
          </Text>
        </View>

        {/* Info rows */}
        <View className="bg-white rounded-2xl mb-4">
          <Row Icon={User} label="User ID" value={String(user?.user_id ?? '')} />
          <Row Icon={Mail} label="Email" value={user?.email || '—'} />
          <Row Icon={Phone} label="Phone" value={user?.phone || '—'} />
          <Row Icon={Shield} label="Role" value={user?.role_name || '—'} last />
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          className="bg-red-500 rounded-2xl py-4 flex-row items-center justify-center"
        >
          <LogOut size={18} color="#fff" />
          <Text className="text-white font-semibold ml-2">Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({
  Icon,
  label,
  value,
  last,
}: {
  Icon: any;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View
      className={`flex-row items-center px-4 py-4 ${
        last ? '' : 'border-b border-gray-100'
      }`}
    >
      <Icon size={18} color="#6b7280" />
      <View className="ml-3 flex-1">
        <Text className="text-xs text-gray-500">{label}</Text>
        <Text className="text-sm text-gray-900 mt-0.5">{value}</Text>
      </View>
    </View>
  );
}