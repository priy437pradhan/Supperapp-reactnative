import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  TrendingUp,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  IndianRupee,
} from 'lucide-react-native';
import {
  reportService,
  MyReportItem,
  MonthlyEarning,
} from '@/services/reportService';
import useAuth from '@/hooks/useAuth';
import { formatDate } from '@/utils/dateFormat';

const PRESETS = [
  { key: '7d', label: 'Last 7 days' },
  { key: '30d', label: 'Last 30 days' },
  { key: 'thisMonth', label: 'This month' },
  { key: 'all', label: 'All time' },
];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Draft: { bg: '#f3f4f6', text: '#6b7280' },
  'Waiting in Input': { bg: '#fef9c3', text: '#854d0e' },
  'Waiting in Output': { bg: '#cffafe', text: '#0e7490' },
  Rejected: { bg: '#fee2e2', text: '#b91c1c' },
  Published: { bg: '#dcfce7', text: '#166534' },
  'Returned by Input': { bg: '#dbeafe', text: '#1e40af' },
  'Returned by Output': { bg: '#ede9fe', text: '#6d28d9' },
};

const formatYMD = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getRange = (preset: string): { from: string; to: string } | null => {
  const today = new Date();
  if (preset === 'all') return null;
  if (preset === 'thisMonth') {
    return {
      from: formatYMD(new Date(today.getFullYear(), today.getMonth(), 1)),
      to: formatYMD(today),
    };
  }
  if (preset === '7d') {
    const from = new Date(today);
    from.setDate(today.getDate() - 7);
    return { from: formatYMD(from), to: formatYMD(today) };
  }
  if (preset === '30d') {
    const from = new Date(today);
    from.setDate(today.getDate() - 30);
    return { from: formatYMD(from), to: formatYMD(today) };
  }
  return null;
};

export default function MyReport() {
  const { user } = useAuth();

  const [presetKey, setPresetKey] = useState('30d');
  const [showPicker, setShowPicker] = useState(false);

  const [items, setItems] = useState<MyReportItem[]>([]);
  const [byStatus, setByStatus] = useState<Record<string, number>>({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [monthly, setMonthly] = useState<MonthlyEarning[]>([]);
  const [loadingMonthly, setLoadingMonthly] = useState(true);

  const activePreset = PRESETS.find((p) => p.key === presetKey)!;

  const load = async () => {
    setLoading(true);
    try {
      const range = getRange(presetKey);
      const res = await reportService.fetchMyReport({
        start_date: range?.from,
        end_date: range?.to,
      });
      setItems(res.items);
      setByStatus(res.by_status);
      setTotal(res.total);
    } finally {
      setLoading(false);
    }
  };

  const loadMonthly = async () => {
    if (!user?.user_id) return;
    setLoadingMonthly(true);
    try {
      const data = await reportService.fetchMonthlyEarnings(user.user_id, 6);
      setMonthly(data);
    } finally {
      setLoadingMonthly(false);
    }
  };

  useEffect(() => {
    load();
  }, [presetKey]);

  useEffect(() => {
    loadMonthly();
  }, [user?.user_id]);

  const publishedCount = byStatus['Published'] || 0;
  const rejectedCount = byStatus['Rejected'] || 0;
  const inProgressCount =
    (byStatus['Draft'] || 0) +
    (byStatus['Waiting in Input'] || 0) +
    (byStatus['Waiting in Output'] || 0);
  const publishRate = total > 0 ? Math.round((publishedCount / total) * 100) : 0;

  const totalEarnings = monthly.reduce((sum, m) => sum + m.totalPrice, 0);
  const maxMonthlyPrice = Math.max(...monthly.map((m) => m.totalPrice), 1);
  const currentMonth = monthly[monthly.length - 1];

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-100">
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={22} color="#374151" />
        </TouchableOpacity>
        <Text className="ml-3 text-lg font-bold text-gray-900 flex-1">
          My Performance
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Date range chip */}
        <TouchableOpacity
          onPress={() => setShowPicker(true)}
          className="flex-row items-center justify-between bg-white rounded-2xl px-4 py-3 mb-4 border border-gray-100"
        >
          <View className="flex-row items-center">
            <View className="w-9 h-9 rounded-xl bg-orange-100 items-center justify-center">
              <Calendar size={16} color="#f97316" />
            </View>
            <View className="ml-3">
              <Text className="text-[10px] text-gray-500 uppercase tracking-wider">
                Period
              </Text>
              <Text className="text-sm font-semibold text-gray-900">
                {activePreset.label}
              </Text>
            </View>
          </View>
          <ChevronRight size={18} color="#9ca3af" />
        </TouchableOpacity>

        {loading ? (
          <View className="py-20 items-center">
            <ActivityIndicator size="large" color="#f97316" />
          </View>
        ) : (
          <>
            {/* Hero stat — Publish Rate */}
            <View
              className="rounded-3xl p-6 mb-4"
              style={{ backgroundColor: '#1f2937' }}
            >
              <View className="flex-row items-center mb-3">
                <TrendingUp size={14} color="#fbbf24" />
                <Text className="text-amber-300 text-[10px] ml-1.5 font-semibold uppercase tracking-wider">
                  Publish rate
                </Text>
              </View>
              <View className="flex-row items-baseline">
                <Text className="text-white text-5xl font-bold">
                  {publishRate}
                </Text>
                <Text className="text-white/70 text-2xl ml-1">%</Text>
              </View>
              <Text className="text-white/60 text-xs mt-2">
                {publishedCount} of {total}{' '}
                {total === 1 ? 'story' : 'stories'} published
              </Text>
            </View>

            {/* Mini stats grid */}
            <View className="flex-row gap-3 mb-4">
              <MiniStat
                Icon={FileText}
                label="Total"
                value={total}
                color="#3b82f6"
              />
              <MiniStat
                Icon={Clock}
                label="In Progress"
                value={inProgressCount}
                color="#f59e0b"
              />
              <MiniStat
                Icon={CheckCircle2}
                label="Published"
                value={publishedCount}
                color="#16a34a"
              />
              <MiniStat
                Icon={XCircle}
                label="Rejected"
                value={rejectedCount}
                color="#dc2626"
              />
            </View>

            {/* Monthly Earnings */}
            <View className="bg-white rounded-2xl p-4 mb-4">
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center flex-1">
                  <View
                    className="w-9 h-9 rounded-xl items-center justify-center mr-2.5"
                    style={{ backgroundColor: '#fef3c7' }}
                  >
                    <IndianRupee size={16} color="#d97706" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                      Earnings · Last 6 months
                    </Text>
                    <Text className="text-2xl font-bold text-gray-900 mt-0.5">
                      ₹{totalEarnings.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
                {currentMonth && currentMonth.totalPrice > 0 && (
                  <View
                    className="px-2 py-1 rounded-full"
                    style={{ backgroundColor: '#dcfce7' }}
                  >
                    <Text className="text-[10px] font-bold text-green-700">
                      +₹{currentMonth.totalPrice.toLocaleString('en-IN')} this mo.
                    </Text>
                  </View>
                )}
              </View>

              {loadingMonthly ? (
                <View className="py-6 items-center">
                  <ActivityIndicator size="small" color="#f97316" />
                </View>
              ) : monthly.length === 0 ? (
                <View className="py-6 items-center">
                  <Text className="text-gray-400 text-xs">
                    No earnings data yet
                  </Text>
                </View>
              ) : (
                <>
                  {/* Bar chart */}
                  <View
                    className="flex-row items-end justify-between mb-3 px-1"
                    style={{ height: 110 }}
                  >
                    {monthly.map((m, idx) => {
                      const heightPct = (m.totalPrice / maxMonthlyPrice) * 100;
                      const isLast = idx === monthly.length - 1;
                      return (
                        <View
                          key={m.month}
                          className="flex-1 items-center mx-0.5"
                        >
                          <View className="flex-1 w-full justify-end">
                            <View
                              className="w-full rounded-t-md"
                              style={{
                                height: `${Math.max(heightPct, m.totalPrice > 0 ? 8 : 2)}%`,
                                backgroundColor: isLast ? '#f97316' : '#fed7aa',
                              }}
                            />
                          </View>
                          <Text
                            className={`text-[9px] mt-1.5 ${
                              isLast
                                ? 'text-orange-600 font-bold'
                                : 'text-gray-500'
                            }`}
                            numberOfLines={1}
                          >
                            {m.monthLabel.split(' ')[0]}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Detail rows */}
                  <View className="border-t border-gray-100 pt-2">
                    {monthly
                      .slice()
                      .reverse()
                      .map((m, idx, arr) => (
                        <View
                          key={m.month}
                          className={`flex-row items-center justify-between py-2 ${
                            idx !== arr.length - 1
                              ? 'border-b border-gray-50'
                              : ''
                          }`}
                        >
                          <View className="flex-1">
                            <Text className="text-xs font-semibold text-gray-800">
                              {m.monthLabel}
                            </Text>
                            <Text className="text-[10px] text-gray-500 mt-0.5">
                              {m.totalContent}{' '}
                              {m.totalContent === 1 ? 'story' : 'stories'}
                            </Text>
                          </View>
                          <Text
                            className="text-sm font-bold"
                            style={{
                              color:
                                m.totalPrice > 0 ? '#16a34a' : '#9ca3af',
                            }}
                          >
                            ₹{m.totalPrice.toLocaleString('en-IN')}
                          </Text>
                        </View>
                      ))}
                  </View>
                </>
              )}
            </View>

            {/* Status breakdown */}
            {Object.keys(byStatus).length > 0 && (
              <View className="bg-white rounded-2xl p-4 mb-4">
                <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-3">
                  Status Breakdown
                </Text>
                {Object.entries(byStatus).map(([status, count], idx, arr) => {
                  const pct = total > 0 ? (count / total) * 100 : 0;
                  const colors = STATUS_COLORS[status] || {
                    bg: '#f3f4f6',
                    text: '#6b7280',
                  };
                  return (
                    <View
                      key={status}
                      className={`${idx !== arr.length - 1 ? 'mb-3' : ''}`}
                    >
                      <View className="flex-row justify-between mb-1.5">
                        <Text className="text-xs font-medium text-gray-700">
                          {status}
                        </Text>
                        <Text className="text-xs font-bold text-gray-900">
                          {count}
                        </Text>
                      </View>
                      <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <View
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: colors.text,
                          }}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Recent activity */}
            <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 px-1">
              Recent Activity ({items.length})
            </Text>
            {items.length === 0 ? (
              <View className="bg-white rounded-2xl p-8 items-center">
                <FileText size={32} color="#d1d5db" />
                <Text className="text-gray-400 text-sm mt-2">
                  No stories in this period
                </Text>
              </View>
            ) : (
              <View className="bg-white rounded-2xl overflow-hidden">
                {items.slice(0, 10).map((item, idx) => {
                  const colors = STATUS_COLORS[item.status_text] || {
                    bg: '#f3f4f6',
                    text: '#6b7280',
                  };
                  const max = Math.min(items.length, 10);
                  return (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => router.push(`/stories/${item.id}` as any)}
                      activeOpacity={0.7}
                      className={`flex-row items-center px-4 py-3 ${
                        idx !== max - 1 ? 'border-b border-gray-100' : ''
                      }`}
                    >
                      <View className="flex-1">
                        <Text
                          className="text-sm font-semibold text-gray-900 mb-1"
                          numberOfLines={1}
                        >
                          {item.headline}
                        </Text>
                        <View className="flex-row items-center">
                          <View
                            className="px-2 py-0.5 rounded-full mr-2"
                            style={{ backgroundColor: colors.bg }}
                          >
                            <Text
                              className="text-[9px] font-bold uppercase"
                              style={{ color: colors.text }}
                            >
                              {item.status_text}
                            </Text>
                          </View>
                          <Text className="text-[10px] text-gray-400">
                            {formatDate(item.created_date)}
                          </Text>
                        </View>
                      </View>
                      <ChevronRight size={16} color="#d1d5db" />
                    </TouchableOpacity>
                  );
                })}
                {items.length > 10 && (
                  <View className="px-4 py-2 bg-gray-50">
                    <Text className="text-[10px] text-gray-500 text-center">
                      Showing 10 of {items.length}
                    </Text>
                  </View>
                )}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Period picker modal */}
      <Modal
        visible={showPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowPicker(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View
            className="bg-white rounded-t-3xl pb-6"
            style={{ paddingBottom: Platform.OS === 'ios' ? 32 : 16 }}
          >
            <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
              <Text className="text-base font-bold text-gray-900">
                Select Period
              </Text>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <X size={22} color="#374151" />
              </TouchableOpacity>
            </View>
            {PRESETS.map((p) => (
              <TouchableOpacity
                key={p.key}
                onPress={() => {
                  setPresetKey(p.key);
                  setShowPicker(false);
                }}
                className={`flex-row items-center justify-between px-5 py-4 ${
                  presetKey === p.key ? 'bg-orange-50' : ''
                }`}
              >
                <Text
                  className={`text-base ${
                    presetKey === p.key
                      ? 'text-orange-600 font-semibold'
                      : 'text-gray-800'
                  }`}
                >
                  {p.label}
                </Text>
                {presetKey === p.key && (
                  <View className="w-2 h-2 bg-orange-500 rounded-full" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function MiniStat({
  Icon,
  label,
  value,
  color,
}: {
  Icon: any;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <View className="flex-1 bg-white rounded-2xl p-3 items-center">
      <View
        className="w-8 h-8 rounded-lg items-center justify-center mb-2"
        style={{ backgroundColor: color + '15' }}
      >
        <Icon size={14} color={color} />
      </View>
      <Text className="text-xl font-bold text-gray-900">{value}</Text>
      <Text className="text-[10px] text-gray-500 mt-0.5">{label}</Text>
    </View>
  );
}