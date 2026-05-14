import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import {
  ChevronRight,
  Plus,
  Bell,
  PenTool,
  Send,
  Clock,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react-native';
import useAuth from '@/hooks/useAuth';
import { useCount } from '@/context/CountContext';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export default function Dashboard() {
  const { user } = useAuth();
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

  const firstName = (user?.name || 'Stringer').split(' ')[0];
  const totalAll = Object.values(counts).reduce((a, b) => a + b, 0);
  const inProgress = counts.draft + counts.waitList + counts.waitingInOutput;
  const returnedTotal = counts.inputToStringer + counts.outputToStringer;
  const successRate =
    totalAll > 0 ? Math.round((counts.published / totalAll) * 100) : 0;

  return (
    <View className="flex-1" style={{ backgroundColor: '#f97316' }}>
      <StatusBar barStyle="light-content" backgroundColor="#f97316" />

      <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: '#f97316' }}>
        <ScrollView
          className="flex-1"
          style={{ backgroundColor: '#fafafa' }}
          contentContainerStyle={{ paddingBottom: 80 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />
          }
        >
          {/* ═══ SLIM GRADIENT HEADER ═══ */}
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: 6,
              paddingBottom: 50,
              backgroundColor: '#f97316',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                position: 'absolute',
                top: -60,
                right: -50,
                width: 200,
                height: 200,
                borderRadius: 100,
                backgroundColor: '#fb7185',
                opacity: 0.5,
              }}
            />
            <View
              style={{
                position: 'absolute',
                top: 40,
                left: -40,
                width: 160,
                height: 160,
                borderRadius: 80,
                backgroundColor: '#dc2626',
                opacity: 0.3,
              }}
            />

            {/* Compact top bar */}
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center flex-1">
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    backgroundColor: 'rgba(255,255,255,0.25)',
                    borderWidth: 1.5,
                    borderColor: 'rgba(255,255,255,0.4)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text className="text-white text-sm font-black">
                    {firstName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View className="ml-2.5">
                  <Text className="text-white/80 text-[10px]">{greeting()}</Text>
                  <Text className="text-white text-sm font-black -mt-0.5">{firstName}</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={() =>
                  router.push(
                    counts.inputToStringer > 0
                      ? '/lists/input-to-stringer'
                      : ('/lists/output-to-stringer' as any)
                  )
                }
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Bell size={16} color="#fff" />
                {returnedTotal > 0 && (
                  <View
                    className="absolute -top-1 -right-1 rounded-full items-center justify-center"
                    style={{
                      minWidth: 16,
                      height: 16,
                      paddingHorizontal: 4,
                      backgroundColor: '#fff',
                    }}
                  >
                    <Text className="text-[9px] font-black" style={{ color: '#dc2626' }}>
                      {returnedTotal}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* ─── Hero stat card (overlaps slim header) ─── */}
          <View style={{ marginTop: -35, paddingHorizontal: 16 }}>
            <View
              style={{
                padding: 18,
                borderRadius: 20,
                backgroundColor: '#fff',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
                elevation: 4,
              }}
            >
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-[10px] tracking-widest uppercase font-bold text-gray-400">
                  Pipeline overview
                </Text>
                <View
                  className="flex-row items-center px-2 py-0.5 rounded-full"
                  style={{ backgroundColor: '#dcfce7' }}
                >
                  <TrendingUp size={10} color="#16a34a" strokeWidth={3} />
                  <Text className="text-[10px] font-black ml-1" style={{ color: '#16a34a' }}>
                    {successRate}%
                  </Text>
                </View>
              </View>

              <View className="flex-row items-end justify-between">
                <View>
                  <Text className="font-black tracking-tighter text-gray-900" style={{ fontSize: 44, lineHeight: 48 }}>
                    {counts.published}
                  </Text>
                  <Text className="text-gray-500 text-xs mt-0.5">
                    Published of {totalAll}
                  </Text>
                </View>
                <View className="items-end">
                  <Text className="font-black text-gray-900 text-2xl">{inProgress}</Text>
                  <Text className="text-gray-500 text-[10px]">In progress</Text>
                </View>
              </View>
            </View>
          </View>

          {/* ─── Quick Start Card ─── */}
          <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
            <TouchableOpacity
              onPress={() => router.push('/stories/create' as any)}
              activeOpacity={0.9}
              style={{
                borderRadius: 18,
                overflow: 'hidden',
                shadowColor: '#dc2626',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.25,
                shadowRadius: 14,
                elevation: 8,
                backgroundColor: '#dc2626',
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  top: -30,
                  right: -10,
                  width: 160,
                  height: 160,
                  borderRadius: 80,
                  backgroundColor: '#f97316',
                  opacity: 0.7,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  bottom: -40,
                  left: -20,
                  width: 140,
                  height: 140,
                  borderRadius: 70,
                  backgroundColor: '#ec4899',
                  opacity: 0.5,
                }}
              />

              <View className="flex-row items-center p-4">
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    backgroundColor: 'rgba(255,255,255,0.25)',
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.3)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Sparkles size={20} color="#fff" />
                </View>
                <View className="flex-1 ml-3">
                  <Text className="text-white/90 text-[10px] font-bold tracking-widest uppercase">
                    Quick Start
                  </Text>
                  <Text className="text-white text-base font-black mt-0.5">
                    Capture a story
                  </Text>
                </View>
                <ArrowUpRight size={20} color="#fff" strokeWidth={2.5} />
              </View>
            </TouchableOpacity>
          </View>

          {/* ─── Section Label ─── */}
          <View className="px-5 mt-5 mb-3 flex-row items-center justify-between">
            <Text className="font-black tracking-tight text-gray-900" style={{ fontSize: 18 }}>
              Status
            </Text>
            <Text className="text-gray-400 text-xs font-semibold">{totalAll} total</Text>
          </View>

          {/* ─── 3-column grid ─── */}
          <View className="px-4">
            <View className="flex-row" style={{ gap: 10, marginBottom: 10 }}>
              <GridTile Icon={PenTool} label="Drafts" value={counts.draft} bg="#737373" onPress={() => router.push('/lists/draft' as any)} />
              <GridTile Icon={Send} label="Submitted" value={counts.waitList} bg="#ca8a04" onPress={() => router.push('/lists/waitlist' as any)} />
              <GridTile Icon={CheckCircle2} label="Published" value={counts.published} bg="#16a34a" onPress={() => router.push('/lists/published' as any)} />
            </View>

            <View className="flex-row" style={{ gap: 10, marginBottom: 10 }}>
              <GridTile Icon={Clock} label="In review" value={counts.waitingInOutput} bg="#0891b2" onPress={() => router.push('/lists/waiting-output' as any)} />
              <GridTile Icon={RotateCcw} label="From input" value={counts.inputToStringer} bg="#2563eb" highlight={counts.inputToStringer > 0} onPress={() => router.push('/lists/input-to-stringer' as any)} />
              <GridTile Icon={RotateCcw} label="From output" value={counts.outputToStringer} bg="#7c3aed" highlight={counts.outputToStringer > 0} onPress={() => router.push('/lists/output-to-stringer' as any)} />
            </View>

            <TouchableOpacity
              onPress={() => router.push('/lists/rejected' as any)}
              activeOpacity={0.85}
              style={{
                backgroundColor: '#dc2626',
                borderRadius: 18,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'center',
                overflow: 'hidden',
                marginBottom: 10,
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  top: -30,
                  right: -30,
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  backgroundColor: '#fff',
                  opacity: 0.08,
                }}
              />
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: 'rgba(255,255,255,0.25)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 12,
                }}
              >
                <AlertTriangle size={18} color="#fff" />
              </View>
              <View className="flex-1">
                <Text className="text-white/80 text-[10px] uppercase tracking-widest font-bold">
                  Rejected
                </Text>
                <Text className="text-white font-black text-xl">
                  {counts.rejected}{' '}
                  <Text className="text-white/70 text-sm font-normal">
                    {counts.rejected === 1 ? 'story' : 'stories'}
                  </Text>
                </Text>
              </View>
              <ChevronRight size={20} color="rgba(255,255,255,0.7)" />
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Floating FAB */}
        <TouchableOpacity
          onPress={() => router.push('/stories/create' as any)}
          activeOpacity={0.85}
          style={{
            position: 'absolute',
            bottom: 24,
            right: 20,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: '#f97316',
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#f97316',
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.4,
            shadowRadius: 14,
            elevation: 10,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              position: 'absolute',
              top: -8,
              right: -8,
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: '#ec4899',
              opacity: 0.6,
            }}
          />
          <Plus size={26} color="#fff" strokeWidth={3} />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

function GridTile({
  Icon,
  label,
  value,
  bg,
  highlight,
  onPress,
}: {
  Icon: any;
  label: string;
  value: number;
  bg: string;
  highlight?: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        flex: 1,
        backgroundColor: bg,
        borderRadius: 18,
        padding: 12,
        height: 110,
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          position: 'absolute',
          top: -16,
          right: -16,
          width: 70,
          height: 70,
          borderRadius: 35,
          backgroundColor: '#fff',
          opacity: 0.1,
        }}
      />
      <View
        style={{
          width: 30,
          height: 30,
          borderRadius: 9,
          backgroundColor: 'rgba(255,255,255,0.25)',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon size={15} color="#fff" />
      </View>
      <View>
        <Text className="text-white font-black" style={{ fontSize: 22, lineHeight: 24 }}>
          {value}
        </Text>
        <Text className="text-white/80 text-[10px] font-semibold mt-0.5">{label}</Text>
        {highlight && (
          <View
            className="absolute -top-1 -right-1 rounded-full"
            style={{ width: 8, height: 8, backgroundColor: '#fff' }}
          />
        )}
      </View>
    </TouchableOpacity>
  );
}