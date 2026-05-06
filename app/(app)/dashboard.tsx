import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  PenTool,
  Send,
  Clock,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Plus,
  User as UserIcon,
  LogOut,
  BarChart3,
  Sparkles,
  Inbox,
} from 'lucide-react-native';
import useAuth from '@/hooks/useAuth';
import { useCount } from '@/context/CountContext';
import { showConfirmation } from '@/utils/alert';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { counts, refreshCounts } = useCount();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    refreshCounts();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshCounts();
    setRefreshing(false);
  }, [refreshCounts]);

  const handleLogout = () => {
    showConfirmation('Logout', 'Are you sure you want to log out?', async () => {
      await logout();
      router.replace('/(auth)/login');
    });
  };

  const firstName = (user?.name || 'Stringer').split(' ')[0];
  const returnedTotal = counts.inputToStringer + counts.outputToStringer;
  const inProgress = counts.draft + counts.waitList + counts.waitingInOutput;

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#f97316"
          />
        }
      >
        {/* Top bar */}
        <View className="flex-row items-center justify-between px-5 pt-3 pb-1">
          <View className="flex-row items-center">
            <View
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: '#fed7aa' }}
            >
              <Text className="text-orange-700 font-bold text-base">
                {firstName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View className="ml-2.5">
              <Text className="text-[10px] text-gray-500 uppercase tracking-wider">
                {greeting()}
              </Text>
              <Text className="text-base font-bold text-gray-900 -mt-0.5">
                {firstName}
              </Text>
            </View>
          </View>

          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={() => router.push('/profile')}
              className="w-10 h-10 rounded-full bg-white items-center justify-center border border-gray-200"
            >
              <UserIcon size={17} color="#374151" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleLogout}
              className="w-10 h-10 rounded-full bg-white items-center justify-center border border-gray-200"
            >
              <LogOut size={17} color="#dc2626" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero — featured action card */}
        <View className="px-4 mt-5">
          <TouchableOpacity
            onPress={() => router.push('/stories/create' as any)}
            activeOpacity={0.9}
            className="rounded-3xl overflow-hidden"
            style={{
              shadowColor: '#f97316',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.3,
              shadowRadius: 16,
              elevation: 10,
            }}
          >
            <View
              className="p-6"
              style={{ backgroundColor: '#f97316' }}
            >
              {/* Decorative circles */}
              <View
                style={{
                  position: 'absolute',
                  top: -50,
                  right: -50,
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: -30,
                  right: 60,
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: 'rgba(255,255,255,0.05)',
                }}
              />

              <View className="flex-row items-center mb-1">
                <Sparkles size={14} color="#fff" />
                <Text className="text-white/90 text-[10px] ml-1.5 font-bold uppercase tracking-widest">
                  Quick Action
                </Text>
              </View>

              <Text className="text-white text-2xl font-bold mt-2 leading-7">
                Capture a{'\n'}new story
              </Text>
              <Text className="text-orange-50 text-xs mt-2 mb-4">
                Photos, videos, or written reports
              </Text>

              <View className="flex-row items-center bg-white/20 self-start rounded-full px-4 py-2.5">
                <Plus size={14} color="#fff" />
                <Text className="text-white font-bold text-xs ml-1.5">
                  Start writing
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Action needed banner — only shows if returned stories */}
        {returnedTotal > 0 && (
          <View className="px-4 mt-4">
            <TouchableOpacity
              onPress={() =>
                router.push(
                  counts.inputToStringer > 0
                    ? '/lists/input-to-stringer'
                    : ('/lists/output-to-stringer' as any)
                )
              }
              activeOpacity={0.85}
              className="flex-row items-center bg-amber-50 rounded-2xl p-4 border border-amber-200"
            >
              <View className="w-10 h-10 rounded-full bg-amber-500 items-center justify-center">
                <AlertTriangle size={18} color="#fff" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="text-sm font-bold text-amber-900">
                  {returnedTotal} {returnedTotal === 1 ? 'story needs' : 'stories need'} review
                </Text>
                <Text className="text-[11px] text-amber-700 mt-0.5">
                  Editor sent them back for changes
                </Text>
              </View>
              <View className="w-7 h-7 rounded-full bg-amber-500 items-center justify-center">
                <Text className="text-white text-xs font-bold">{returnedTotal}</Text>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Status circles row — visual not a list */}
        <View className="px-4 mt-5">
          <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 px-1">
            At a glance
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 10, paddingRight: 4 }}
          >
            <StatusCircle
              label="Draft"
              count={counts.draft}
              color="#6b7280"
              ringColor="#e5e7eb"
              Icon={PenTool}
              onPress={() => router.push('/lists/draft' as any)}
            />
            <StatusCircle
              label="Submitted"
              count={counts.waitList}
              color="#eab308"
              ringColor="#fef9c3"
              Icon={Send}
              onPress={() => router.push('/lists/waitlist' as any)}
            />
            <StatusCircle
              label="In Output"
              count={counts.waitingInOutput}
              color="#06b6d4"
              ringColor="#cffafe"
              Icon={Clock}
              onPress={() => router.push('/lists/waiting-output' as any)}
            />
            <StatusCircle
              label="From Input"
              count={counts.inputToStringer}
              color="#3b82f6"
              ringColor="#dbeafe"
              Icon={RotateCcw}
              onPress={() => router.push('/lists/input-to-stringer' as any)}
            />
            <StatusCircle
              label="From Output"
              count={counts.outputToStringer}
              color="#8b5cf6"
              ringColor="#ede9fe"
              Icon={RotateCcw}
              onPress={() => router.push('/lists/output-to-stringer' as any)}
            />
            <StatusCircle
              label="Rejected"
              count={counts.rejected}
              color="#dc2626"
              ringColor="#fee2e2"
              Icon={AlertTriangle}
              onPress={() => router.push('/lists/rejected' as any)}
            />
            <StatusCircle
              label="Published"
              count={counts.published}
              color="#16a34a"
              ringColor="#dcfce7"
              Icon={CheckCircle2}
              onPress={() => router.push('/lists/published' as any)}
            />
          </ScrollView>
        </View>

        {/* Two split feature cards */}
        <View className="px-4 mt-6 flex-row gap-3">
          {/* Inbox card */}
          <TouchableOpacity
            onPress={() => router.push('/lists/draft' as any)}
            activeOpacity={0.85}
            className="flex-1 rounded-2xl overflow-hidden"
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.06,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <View className="bg-white p-4 h-36 justify-between">
              <View
                className="w-10 h-10 rounded-xl items-center justify-center"
                style={{ backgroundColor: '#dbeafe' }}
              >
                <Inbox size={18} color="#3b82f6" />
              </View>
              <View>
                <Text className="text-2xl font-bold text-gray-900">
                  {inProgress}
                </Text>
                <Text className="text-xs text-gray-500 mt-0.5">
                  In progress
                </Text>
                <Text className="text-[10px] text-blue-600 font-semibold mt-1">
                  View pipeline →
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Report card */}
          <TouchableOpacity
            onPress={() => router.push('/report' as any)}
            activeOpacity={0.85}
            className="flex-1 rounded-2xl overflow-hidden"
            style={{
              shadowColor: '#1e293b',
              shadowOffset: { width: 0, height: 3 },
              shadowOpacity: 0.15,
              shadowRadius: 8,
              elevation: 4,
            }}
          >
            <View
              className="p-4 h-36 justify-between"
              style={{ backgroundColor: '#1e293b' }}
            >
              <View
                className="w-10 h-10 rounded-xl items-center justify-center"
                style={{ backgroundColor: 'rgba(251, 191, 36, 0.2)' }}
              >
                <BarChart3 size={18} color="#fbbf24" />
              </View>
              <View>
                <View className="flex-row items-center">
                  <Text className="text-base font-bold text-white">
                    My Report
                  </Text>
                  <View
                    className="ml-1.5 px-1 py-0.5 rounded"
                    style={{ backgroundColor: 'rgba(251, 191, 36, 0.25)' }}
                  >
                    <Text
                      className="text-[8px] font-bold tracking-wider"
                      style={{ color: '#fcd34d' }}
                    >
                      NEW
                    </Text>
                  </View>
                </View>
                <Text className="text-[10px] text-gray-400 mt-0.5">
                  Earnings & stats
                </Text>
                <Text
                  className="text-[10px] font-semibold mt-1"
                  style={{ color: '#fcd34d' }}
                >
                  See details →
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Footer hint */}
        <View className="items-center mt-8">
          <Text className="text-[9px] text-gray-400 tracking-wider">
            ↓ Pull down to refresh ↓
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatusCircle({
  label,
  count,
  color,
  ringColor,
  Icon,
  onPress,
}: {
  label: string;
  count: number;
  color: string;
  ringColor: string;
  Icon: any;
  onPress: () => void;
}) {
  const hasCount = count > 0;
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="items-center"
      style={{ width: 78 }}
    >
      <View
        className="rounded-full items-center justify-center mb-1.5"
        style={{
          width: 64,
          height: 64,
          backgroundColor: '#fff',
          borderWidth: 3,
          borderColor: hasCount ? color : ringColor,
        }}
      >
        <Icon size={20} color={hasCount ? color : '#9ca3af'} />
        {hasCount && (
          <View
            className="absolute -top-1 -right-1 rounded-full items-center justify-center"
            style={{
              minWidth: 22,
              height: 22,
              paddingHorizontal: 5,
              backgroundColor: color,
              borderWidth: 2,
              borderColor: '#fff',
            }}
          >
            <Text className="text-white text-[10px] font-bold">{count}</Text>
          </View>
        )}
      </View>
      <Text
        className="text-[10px] text-center font-medium text-gray-700"
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}