import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Platform,
  StatusBar,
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
  Sparkles,
} from 'lucide-react-native';
import { reportService, MyReportItem, MonthlyEarning } from '@/services/reportService';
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

  useEffect(() => { load(); }, [presetKey]);
  useEffect(() => { loadMonthly(); }, [user?.user_id]);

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

  const HEADER_BG = '#7c3aed';
  const HEADER_ACCENT = '#ec4899';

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
              paddingBottom: 14,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: -60,
                right: -50,
                width: 180,
                height: 180,
                borderRadius: 90,
                backgroundColor: HEADER_ACCENT,
                opacity: 0.5,
              }}
            />

            <View className="flex-row items-center">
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

              <View className="ml-3 flex-1">
                <Text className="text-white font-black" style={{ fontSize: 18 }}>
                  My Report
                </Text>
                <Text className="text-white/80 text-[11px]">Performance & Earnings</Text>
              </View>

              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: 'rgba(255,255,255,0.25)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.3)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <TrendingUp size={16} color="#fff" />
              </View>
            </View>
          </View>

          {/* White curved content */}
          <View
            style={{
              backgroundColor: '#fafafa',
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              marginTop: -8,
              paddingTop: 14,
              paddingHorizontal: 16,
            }}
          >
            {/* Period chip */}
            <TouchableOpacity
              onPress={() => setShowPicker(true)}
              style={{
                padding: 12,
                borderRadius: 16,
                backgroundColor: '#fff',
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 12,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.06,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  backgroundColor: '#ede9fe',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                }}
              >
                <Calendar size={16} color="#7c3aed" />
              </View>
              <View className="flex-1">
                <Text className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
                  Period
                </Text>
                <Text className="text-sm font-black text-gray-900">{activePreset.label}</Text>
              </View>
              <ChevronRight size={18} color="#9ca3af" />
            </TouchableOpacity>

            {loading ? (
              <View className="py-20 items-center">
                <ActivityIndicator size="large" color={HEADER_BG} />
              </View>
            ) : (
              <>
                {/* Publish rate hero card */}
                <View
                  className="mb-3"
                  style={{
                    borderRadius: 18,
                    backgroundColor: '#1f2937',
                    padding: 18,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      position: 'absolute',
                      top: -30,
                      right: -30,
                      width: 130,
                      height: 130,
                      borderRadius: 65,
                      backgroundColor: '#fbbf24',
                      opacity: 0.15,
                    }}
                  />
                  <View className="flex-row items-center mb-2">
                    <Sparkles size={12} color="#fbbf24" />
                    <Text className="text-amber-300 text-[10px] ml-1.5 font-bold uppercase tracking-widest">
                      Publish rate
                    </Text>
                  </View>
                  <View className="flex-row items-baseline">
                    <Text className="text-white font-black" style={{ fontSize: 48, lineHeight: 52 }}>
                      {publishRate}
                    </Text>
                    <Text className="text-white/70 text-xl ml-1">%</Text>
                  </View>
                  <Text className="text-white/60 text-xs mt-1">
                    {publishedCount} of {total} {total === 1 ? 'story' : 'stories'} published
                  </Text>
                </View>

                {/* 4-column mini stats */}
                <View className="flex-row mb-3" style={{ gap: 8 }}>
                  <MiniTile Icon={FileText} label="Total" value={total} bg="#3b82f6" />
                  <MiniTile Icon={Clock} label="Active" value={inProgressCount} bg="#f59e0b" />
                  <MiniTile Icon={CheckCircle2} label="Published" value={publishedCount} bg="#16a34a" />
                  <MiniTile Icon={XCircle} label="Rejected" value={rejectedCount} bg="#dc2626" />
                </View>

                {/* Monthly Earnings */}
                <View
                  className="bg-white mb-3"
                  style={{
                    borderRadius: 18,
                    padding: 14,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                    elevation: 2,
                  }}
                >
                  <View className="flex-row items-center justify-between mb-3">
                    <View className="flex-row items-center flex-1">
                      <View
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 12,
                          backgroundColor: '#fef3c7',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: 10,
                        }}
                      >
                        <IndianRupee size={16} color="#d97706" />
                      </View>
                      <View className="flex-1">
                        <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                          Earnings · 6 mo
                        </Text>
                        <Text className="text-xl font-black text-gray-900 mt-0.5">
                          ₹{totalEarnings.toLocaleString('en-IN')}
                        </Text>
                      </View>
                    </View>
                    {currentMonth && currentMonth.totalPrice > 0 && (
                      <View className="px-2 py-1 rounded-full" style={{ backgroundColor: '#dcfce7' }}>
                        <Text className="text-[10px] font-black text-green-700">
                          +₹{currentMonth.totalPrice.toLocaleString('en-IN')}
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
                      <Text className="text-gray-400 text-xs">No earnings data yet</Text>
                    </View>
                  ) : (
                    <>
                      <View className="flex-row items-end justify-between mb-3 px-1" style={{ height: 90 }}>
                        {monthly.map((m, idx) => {
                          const heightPct = (m.totalPrice / maxMonthlyPrice) * 100;
                          const isLast = idx === monthly.length - 1;
                          return (
                            <View key={m.month} className="flex-1 items-center mx-0.5">
                              <View className="flex-1 w-full justify-end">
                                <View
                                  className="w-full"
                                  style={{
                                    height: `${Math.max(heightPct, m.totalPrice > 0 ? 8 : 2)}%`,
                                    backgroundColor: isLast ? '#7c3aed' : '#e9d5ff',
                                    borderTopLeftRadius: 6,
                                    borderTopRightRadius: 6,
                                  }}
                                />
                              </View>
                              <Text
                                className={`text-[9px] mt-1.5 ${isLast ? 'font-black' : 'font-medium'}`}
                                style={{ color: isLast ? '#7c3aed' : '#9ca3af' }}
                                numberOfLines={1}
                              >
                                {m.monthLabel.split(' ')[0]}
                              </Text>
                            </View>
                          );
                        })}
                      </View>

                      <View className="border-t border-gray-100 pt-2">
                        {monthly.slice().reverse().map((m, idx, arr) => (
                          <View
                            key={m.month}
                            className={`flex-row items-center justify-between py-2 ${
                              idx !== arr.length - 1 ? 'border-b border-gray-50' : ''
                            }`}
                          >
                            <View className="flex-1">
                              <Text className="text-xs font-bold text-gray-800">{m.monthLabel}</Text>
                              <Text className="text-[10px] text-gray-500 mt-0.5">
                                {m.totalContent} {m.totalContent === 1 ? 'story' : 'stories'}
                              </Text>
                            </View>
                            <Text
                              className="text-sm font-black"
                              style={{ color: m.totalPrice > 0 ? '#16a34a' : '#9ca3af' }}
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
                  <View
                    className="bg-white mb-3"
                    style={{
                      borderRadius: 18,
                      padding: 14,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.06,
                      shadowRadius: 8,
                      elevation: 2,
                    }}
                  >
                    <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">
                      Status Breakdown
                    </Text>
                    {Object.entries(byStatus).map(([status, count], idx, arr) => {
                      const pct = total > 0 ? (count / total) * 100 : 0;
                      const colors = STATUS_COLORS[status] || { bg: '#f3f4f6', text: '#6b7280' };
                      return (
                        <View key={status} className={idx !== arr.length - 1 ? 'mb-3' : ''}>
                          <View className="flex-row justify-between mb-1.5">
                            <Text className="text-xs font-bold text-gray-700">{status}</Text>
                            <Text className="text-xs font-black text-gray-900">{count}</Text>
                          </View>
                          <View className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <View
                              className="h-full rounded-full"
                              style={{ width: `${pct}%`, backgroundColor: colors.text }}
                            />
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}

                {/* Recent activity */}
                <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2 px-1">
                  Recent Activity
                </Text>
                {items.length === 0 ? (
                  <View className="bg-white items-center" style={{ borderRadius: 18, padding: 28 }}>
                    <FileText size={28} color="#d1d5db" />
                    <Text className="text-gray-400 text-sm mt-2">No stories in this period</Text>
                  </View>
                ) : (
                  <View
                    className="bg-white overflow-hidden"
                    style={{
                      borderRadius: 18,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.06,
                      shadowRadius: 8,
                      elevation: 2,
                    }}
                  >
                    {items.slice(0, 10).map((item, idx) => {
                      const colors = STATUS_COLORS[item.status_text] || { bg: '#f3f4f6', text: '#6b7280' };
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
                            <Text className="text-sm font-black text-gray-900 mb-1" numberOfLines={1}>
                              {item.headline}
                            </Text>
                            <View className="flex-row items-center">
                              <View className="px-2 py-0.5 rounded-full mr-2" style={{ backgroundColor: colors.bg }}>
                                <Text
                                  className="text-[9px] font-black uppercase"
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
          </View>
        </ScrollView>

        <Modal visible={showPicker} transparent animationType="slide" onRequestClose={() => setShowPicker(false)}>
          <View className="flex-1 justify-end bg-black/40">
            <View
              className="bg-white pb-6"
              style={{
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                paddingBottom: Platform.OS === 'ios' ? 32 : 16,
              }}
            >
              <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
                <Text className="text-base font-black text-gray-900">Select Period</Text>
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
                    presetKey === p.key ? 'bg-purple-50' : ''
                  }`}
                >
                  <Text
                    className={`text-base ${presetKey === p.key ? 'font-black' : ''}`}
                    style={{ color: presetKey === p.key ? '#7c3aed' : '#1f2937' }}
                  >
                    {p.label}
                  </Text>
                  {presetKey === p.key && (
                    <View className="w-2 h-2 rounded-full" style={{ backgroundColor: '#7c3aed' }} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

function MiniTile({ Icon, label, value, bg }: { Icon: any; label: string; value: number; bg: string }) {
  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: bg,
        borderRadius: 14,
        padding: 10,
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: -10,
          right: -10,
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: '#fff',
          opacity: 0.1,
        }}
      />
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 7,
          backgroundColor: 'rgba(255,255,255,0.25)',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 6,
        }}
      >
        <Icon size={12} color="#fff" />
      </View>
      <Text className="text-white font-black" style={{ fontSize: 17, lineHeight: 19 }}>
        {value}
      </Text>
      <Text className="text-white/80 text-[9px] font-semibold mt-0.5">{label}</Text>
    </View>
  );
}