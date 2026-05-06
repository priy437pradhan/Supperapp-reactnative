import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  MapPin,
  Clock,
  AlertCircle,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
} from 'lucide-react-native';
import {
  fetchActivities,
  Activity,
} from '@/services/paginationService';
import { STATUS } from '@/utils/constants';
import { calculateWaitingTime, formatDate } from '@/utils/dateFormat';

const TYPE_TO_STATUS: Record<string, { status: number; title: string }> = {
  draft: { status: STATUS.DRAFT, title: 'Drafts' },
  waitlist: { status: STATUS.WAITING_IN_INPUT, title: 'Submitted Stories' },
  'waiting-output': { status: STATUS.WAITING_IN_OUTPUT, title: 'In Output Queue' },   // ← ADD THIS
  'input-to-stringer': { status: STATUS.INPUT_TO_STRINGER, title: 'Returned by Input' },
  'output-to-stringer': { status: STATUS.OUTPUT_TO_STRINGER, title: 'Returned by Output' },
  rejected: { status: STATUS.REJECTED, title: 'Rejected' },
  published: { status: STATUS.PUBLISHED, title: 'Published' },
};

const PRIORITY_COLOR: Record<string, string> = {
  High: '#f97316',
  Medium: '#eab308',
  Breaking: '#dc2626',
  Low: '#16a34a',
};

const getMimeIcon = (mime: string) => {
  if (mime?.startsWith('image/')) return <ImageIcon size={12} color="#fff" />;
  if (mime?.startsWith('video/')) return <Video size={12} color="#fff" />;
  if (mime?.startsWith('audio/')) return <Music size={12} color="#fff" />;
  return <FileText size={12} color="#fff" />;
};

const getMimeBg = (mime: string) => {
  if (mime?.startsWith('image/')) return '#22c55e';
  if (mime?.startsWith('video/')) return '#3b82f6';
  if (mime?.startsWith('audio/')) return '#a855f7';
  return '#f97316';
};

function StoryCard({ item }: { item: Activity }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => router.push(`/stories/${item.id}` as any)}
      className="bg-white rounded-2xl p-4 mb-3 mx-4 border border-gray-100"
    >
      {/* Status pill */}
      {item.status_text ? (
        <View className="self-start bg-teal-600 px-2 py-0.5 rounded-md mb-2">
          <Text className="text-white text-[10px] font-medium">
            {item.status_text}
          </Text>
        </View>
      ) : null}

      {/* Date */}
      <Text className="text-xs text-gray-500 mb-1">
        {formatDate(item.created_date)}
      </Text>

      {/* Headline */}
      <Text
        className="text-base font-semibold text-gray-900 leading-5"
        numberOfLines={3}
      >
        {item.headline}
      </Text>

      <View className="h-px bg-gray-100 my-3" />

      {/* Location + priority */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center flex-1 mr-2">
          <MapPin size={13} color="#6b7280" />
          <Text className="text-sm text-gray-600 ml-1" numberOfLines={1}>
            {item.location || 'No location'}
          </Text>
        </View>
        <View>
          <Text className="text-[10px] text-gray-400 text-right">priority</Text>
          <Text
            className="text-sm font-semibold"
            style={{ color: PRIORITY_COLOR[item.priority_text] || '#6b7280' }}
          >
            {item.priority_text || 'Normal'}
          </Text>
        </View>
      </View>

      {/* Footer: attachments + waiting */}
      <View className="flex-row items-center justify-between mt-3">
        <View className="flex-row">
          {(item.attachments || []).slice(0, 4).map((a: any, i: number) => (
            <View
              key={i}
              className="w-6 h-6 rounded-full items-center justify-center"
              style={{
                backgroundColor: getMimeBg(a.mime),
                marginLeft: i === 0 ? 0 : -6,
                borderWidth: 1.5,
                borderColor: '#fff',
              }}
            >
              {getMimeIcon(a.mime)}
            </View>
          ))}
          {(item.attachments?.length ?? 0) > 4 && (
            <View
              className="w-6 h-6 rounded-full bg-gray-500 items-center justify-center ml-[-6px]"
              style={{ borderWidth: 1.5, borderColor: '#fff' }}
            >
              <Text className="text-white text-[9px] font-semibold">
                +{(item.attachments?.length ?? 0) - 4}
              </Text>
            </View>
          )}
        </View>

        <View className="flex-row items-center bg-red-700 px-2 py-1 rounded-full">
          <Clock size={11} color="#fff" />
          <Text className="text-white text-[10px] ml-1 font-medium">
            {calculateWaitingTime(item.created_date)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ListScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const config = TYPE_TO_STATUS[type ?? ''] || TYPE_TO_STATUS.draft;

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
        const data = await fetchActivities({
          page: pageNum,
          limit: 12,
          status: config.status,
        });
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
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={22} color="#374151" />
        </TouchableOpacity>
        <View className="ml-3 flex-1">
          <Text className="text-lg font-semibold text-gray-900">
            {config.title}
          </Text>
          {!loading && (
            <Text className="text-xs text-gray-500">{total} stories</Text>
          )}
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#f97316" />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <StoryCard item={item} />}
          contentContainerStyle={{ paddingVertical: 12, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#f97316"
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.3}
          ListEmptyComponent={
            <View className="items-center justify-center py-20 px-6">
              <AlertCircle size={48} color="#d1d5db" />
              <Text className="text-gray-500 text-base font-medium mt-3">
                No stories
              </Text>
              <Text className="text-gray-400 text-sm mt-1 text-center">
                Stories you create will appear here
              </Text>
            </View>
          }
          ListFooterComponent={
            loadingMore ? (
              <View className="py-4">
                <ActivityIndicator size="small" color="#f97316" />
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
}