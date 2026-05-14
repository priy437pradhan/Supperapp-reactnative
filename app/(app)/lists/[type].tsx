import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Inbox,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  PenTool,
  Send,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react-native';
import { fetchActivities, Activity } from '@/services/paginationService';
import { STATUS } from '@/utils/constants';
import { calculateWaitingTime, formatDate } from '@/utils/dateFormat';

type ConfigEntry = {
  status: number;
  title: string;
  Icon: any;
  bg: string;
  accent: string;
};

const TYPE_CONFIG: Record<string, ConfigEntry> = {
  draft: { status: STATUS.DRAFT, title: 'Drafts', Icon: PenTool, bg: '#737373', accent: '#a3a3a3' },
  waitlist: { status: STATUS.WAITING_IN_INPUT, title: 'Submitted', Icon: Send, bg: '#ca8a04', accent: '#facc15' },
  'waiting-output': { status: STATUS.WAITING_IN_OUTPUT, title: 'In Output Review', Icon: Clock, bg: '#0891b2', accent: '#22d3ee' },
  'input-to-stringer': { status: STATUS.INPUT_TO_STRINGER, title: 'Returned by Input', Icon: RotateCcw, bg: '#2563eb', accent: '#60a5fa' },
  'output-to-stringer': { status: STATUS.OUTPUT_TO_STRINGER, title: 'Returned by Output', Icon: RotateCcw, bg: '#7c3aed', accent: '#a78bfa' },
  rejected: { status: STATUS.REJECTED, title: 'Rejected', Icon: AlertTriangle, bg: '#dc2626', accent: '#f87171' },
  published: { status: STATUS.PUBLISHED, title: 'Published', Icon: CheckCircle2, bg: '#16a34a', accent: '#4ade80' },
};

const PRIORITY_COLOR: Record<string, string> = {
  High: '#f97316',
  Medium: '#eab308',
  Breaking: '#dc2626',
  Low: '#16a34a',
};

const getMimeIcon = (mime: string, size = 11) => {
  if (mime?.startsWith('image/')) return <ImageIcon size={size} color="#fff" />;
  if (mime?.startsWith('video/')) return <Video size={size} color="#fff" />;
  if (mime?.startsWith('audio/')) return <Music size={size} color="#fff" />;
  return <FileText size={size} color="#fff" />;
};

const getMimeBg = (mime: string) => {
  if (mime?.startsWith('image/')) return '#22c55e';
  if (mime?.startsWith('video/')) return '#3b82f6';
  if (mime?.startsWith('audio/')) return '#a855f7';
  return '#f97316';
};

function GlassCard({ item }: { item: Activity }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => router.push(`/stories/${item.id}` as any)}
      className="bg-white mx-4 mb-3"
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
      <View className="flex-row items-center justify-between mb-2">
        {item.priority_text ? (
          <View
            className="px-2.5 py-0.5 rounded-full"
            style={{
              backgroundColor: (PRIORITY_COLOR[item.priority_text] || '#737373') + '20',
            }}
          >
            <Text
              className="text-[10px] font-black tracking-wider uppercase"
              style={{ color: PRIORITY_COLOR[item.priority_text] || '#737373' }}
            >
              {item.priority_text}
            </Text>
          </View>
        ) : (
          <View />
        )}
        <View className="flex-row items-center">
          <Clock size={11} color="#9ca3af" />
          <Text className="text-[11px] text-gray-500 ml-1">
            {calculateWaitingTime(item.created_date)}
          </Text>
        </View>
      </View>

      <Text className="text-gray-900 font-black" style={{ fontSize: 15, lineHeight: 20 }} numberOfLines={2}>
        {item.headline}
      </Text>

      <View className="flex-row items-center mt-2">
        <MapPin size={11} color="#9ca3af" />
        <Text className="text-[11px] text-gray-500 ml-1 flex-1" numberOfLines={1}>
          {item.location || 'No location'}
        </Text>
        <Text className="text-[10px] text-gray-400">
          {formatDate(item.created_date)}
        </Text>
      </View>

      {(item.attachments?.length ?? 0) > 0 && (
        <View className="flex-row items-center justify-between mt-2.5 pt-2.5 border-t border-gray-100">
          <View className="flex-row">
            {(item.attachments || []).slice(0, 5).map((a: any, i: number) => (
              <View
                key={i}
                className="items-center justify-center"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 7,
                  backgroundColor: getMimeBg(a.mime),
                  marginLeft: i === 0 ? 0 : -5,
                  borderWidth: 1.5,
                  borderColor: '#fff',
                }}
              >
                {getMimeIcon(a.mime, 10)}
              </View>
            ))}
            {(item.attachments?.length ?? 0) > 5 && (
              <View
                className="bg-gray-700 items-center justify-center"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 7,
                  marginLeft: -5,
                  borderWidth: 1.5,
                  borderColor: '#fff',
                }}
              >
                <Text className="text-white text-[9px] font-black">
                  +{(item.attachments?.length ?? 0) - 5}
                </Text>
              </View>
            )}
          </View>
          <ChevronRight size={14} color="#9ca3af" />
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function ListScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const config = TYPE_CONFIG[type ?? ''] || TYPE_CONFIG.draft;

  const [items, setItems] = useState<Activity[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [total, setTotal] = useState(0);

  const load = useCallback(
    async (pageNum: number, append = false) => {
      try {
        const data = await fetchActivities({ page: pageNum, limit: 12, status: config.status });
        const results = data.results || [];
        setItems((prev) => (append ? [...prev, ...results] : results));
        setTotal(data.total_records || 0);
        setHasMore(results.length === 12);
        setPage(pageNum);
      } catch (e) {
        console.error('Failed to load activities', e);
      }
    },
    [config.status]
  );

  useEffect(() => {
    setLoading(true);
    load(1).finally(() => setLoading(false));
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load(1);
    setRefreshing(false);
  }, [load]);

  const onEndReached = useCallback(async () => {
    if (loadingMore || !hasMore || loading) return;
    setLoadingMore(true);
    await load(page + 1, true);
    setLoadingMore(false);
  }, [page, hasMore, loadingMore, loading, load]);

  return (
    <View className="flex-1" style={{ backgroundColor: config.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={config.bg} />

      <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: config.bg }}>
        {/* ═══ SLIM HEADER ═══ */}
        <View
          style={{
            backgroundColor: config.bg,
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
              backgroundColor: config.accent,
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
                {config.title}
              </Text>
              <Text className="text-white/80 text-[11px]">
                {total} {total === 1 ? 'story' : 'stories'}
              </Text>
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
              <config.Icon size={16} color="#fff" />
            </View>
          </View>
        </View>

        {/* White curved content */}
        <View
          className="flex-1"
          style={{
            backgroundColor: '#fafafa',
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            marginTop: -8,
            paddingTop: 14,
          }}
        >
          {loading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator size="large" color={config.bg} />
            </View>
          ) : (
            <FlatList
              data={items}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => <GlassCard item={item} />}
              contentContainerStyle={{ paddingBottom: 40 }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={config.bg} />
              }
              onEndReached={onEndReached}
              onEndReachedThreshold={0.3}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View className="items-center justify-center mt-12 px-6">
                  <View
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: 22,
                      backgroundColor: config.bg + '15',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: 16,
                    }}
                  >
                    <Inbox size={32} color={config.bg} />
                  </View>
                  <Text className="font-black text-gray-900" style={{ fontSize: 18 }}>
                    All caught up
                  </Text>
                  <Text className="text-gray-500 text-sm mt-1 text-center">
                    No stories here yet
                  </Text>
                </View>
              }
              ListFooterComponent={
                loadingMore ? (
                  <View className="py-4">
                    <ActivityIndicator size="small" color={config.bg} />
                  </View>
                ) : null
              }
            />
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}