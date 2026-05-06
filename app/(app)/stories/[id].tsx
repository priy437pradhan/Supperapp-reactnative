import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Image,
  Linking,
  RefreshControl,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Download, Share2, X, RotateCw } from 'lucide-react-native';
import useDownloadManager from '@/hooks/useDownloadManager';
import {
  ArrowLeft,
  PenTool,
  MapPin,
  User,
  Calendar,
  Send,
  Image as ImageIcon,
  Video,
  Music,
  FileText,
  MessageCircle,
  MessagesSquare,
  Tag,
} from 'lucide-react-native';
import { contentService } from '@/services/contentService';
import { commentService } from '@/services/commentService';
import { ENV } from '@/config/env';
import { formatDate, formatRelative } from '@/utils/dateFormat';
import { STATUS } from '@/utils/constants';
import useAuth from '@/hooks/useAuth';
import ThreadManager from '@/components/story/ThreadManager';

const PRIORITY_COLOR: Record<string, string> = {
  High: '#f97316',
  Medium: '#eab308',
  Breaking: '#dc2626',
  Low: '#16a34a',
};

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  Draft: { bg: '#f3f4f6', text: '#6b7280' },
  'Waiting in Input': { bg: '#fef9c3', text: '#854d0e' },
  'Waiting in Output': { bg: '#cffafe', text: '#0e7490' },
  Rejected: { bg: '#fee2e2', text: '#b91c1c' },
  Published: { bg: '#dcfce7', text: '#166534' },
};

const isImage = (m: string) => m?.startsWith('image/');
const isVideo = (m: string) => m?.startsWith('video/');
const isAudio = (m: string) => m?.startsWith('audio/');

export default function StoryDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
    const dm = useDownloadManager(); 
  const [story, setStory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [comment, setComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'threads' | 'comments'>('details');

  const load = useCallback(async () => {
    if (!id) return;
    const res = await contentService.getById(parseInt(id, 10));
    if (res.success) setStory(res.data);
  }, [id]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const canEdit =
    user?.role_name === 'ROLE_STRINGER' &&
    story?.created_by === Number(user.user_id) &&
    [STATUS.DRAFT, STATUS.INPUT_TO_STRINGER, STATUS.OUTPUT_TO_STRINGER].includes(
      story?.status
    );

  const handleAddComment = async () => {
    if (!comment.trim() || !id) return;
    setSubmittingComment(true);
    try {
      await commentService.add({
        content_id: parseInt(id, 10),
        comment_text: comment.trim(),
      });
      setComment('');
      await load();
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        className="flex-1 bg-gray-50 items-center justify-center"
        edges={['top']}
      >
        <ActivityIndicator size="large" color="#f97316" />
      </SafeAreaView>
    );
  }

  if (!story) {
    return (
      <SafeAreaView
        className="flex-1 bg-gray-50 items-center justify-center"
        edges={['top']}
      >
        <Text className="text-gray-500">Story not found</Text>
      </SafeAreaView>
    );
  }

  const statusStyle = STATUS_COLOR[story.status_text] || {
    bg: '#f3f4f6',
    text: '#6b7280',
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="p-1"
        >
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <Text className="ml-3 text-base font-semibold text-gray-900 flex-1" numberOfLines={1}>
          Story #{id}
        </Text>
        {canEdit && (
          <TouchableOpacity
            onPress={() => router.push(`/stories/update/${id}` as any)}
            className="bg-orange-500 px-3 py-2 rounded-full flex-row items-center"
          >
            <PenTool size={14} color="#fff" />
            <Text className="text-white text-xs ml-1 font-semibold">Edit</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tab bar */}
      <View className="flex-row bg-white border-b border-gray-200">
        {[
          { key: 'details', label: 'Details', Icon: FileText },
          { key: 'threads', label: `Threads (${story.threads?.length ?? 0})`, Icon: MessagesSquare },
          { key: 'comments', label: `Comments (${story.comments?.length ?? 0})`, Icon: MessageCircle },
        ].map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key as any)}
              className="flex-1 py-3 items-center"
              style={{
                borderBottomWidth: 2,
                borderBottomColor: active ? '#f97316' : 'transparent',
              }}
            >
              <View className="flex-row items-center">
                <tab.Icon size={14} color={active ? '#f97316' : '#6b7280'} />
                <Text
                  className={`text-xs ml-1 ${
                    active ? 'text-orange-600 font-semibold' : 'text-gray-600'
                  }`}
                >
                  {tab.label}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 12, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#f97316"
            />
          }
        >
          {/* DETAILS TAB */}
          {activeTab === 'details' && (
            <>
              {/* Status pills */}
              <View className="flex-row flex-wrap gap-2 mb-3">
                <View className="px-3 py-1.5 rounded-full" style={{ backgroundColor: statusStyle.bg }}>
                  <Text className="text-xs font-semibold" style={{ color: statusStyle.text }}>
                    {story.status_text}
                  </Text>
                </View>
                {story.priority_text && (
                  <View
                    className="px-3 py-1.5 rounded-full"
                    style={{
                      backgroundColor: (PRIORITY_COLOR[story.priority_text] || '#6b7280') + '20',
                    }}
                  >
                    <Text
                      className="text-xs font-semibold"
                      style={{ color: PRIORITY_COLOR[story.priority_text] || '#6b7280' }}
                    >
                      {story.priority_text}
                    </Text>
                  </View>
                )}
                {story.content_type_text && (
                  <View className="px-3 py-1.5 rounded-full bg-blue-100">
                    <Text className="text-xs font-semibold text-blue-700">
                      {story.content_type_text}
                    </Text>
                  </View>
                )}
              </View>

              {/* Title */}
              <View className="bg-white rounded-2xl p-4 mb-3">
                <Text className="text-[10px] font-semibold text-orange-600 mb-2 uppercase tracking-wider">
                  Title
                </Text>
                <Text className="text-lg font-bold text-gray-900 leading-6">
                  {story.headline}
                </Text>
              </View>

              {/* Meta info */}
              <View className="bg-white rounded-2xl p-4 mb-3">
                <MetaRow Icon={User} label="Author" value={story.created_name || '—'} />
                <View className="h-px bg-gray-100 my-2" />
                <MetaRow
                  Icon={MapPin}
                  label="Location"
                  value={story.location?.name || story.location || '—'}
                />
                <View className="h-px bg-gray-100 my-2" />
                <MetaRow
                  Icon={Calendar}
                  label="Created"
                  value={formatDate(story.created_date)}
                />
                {story.tags?.length > 0 && (
                  <>
                    <View className="h-px bg-gray-100 my-2" />
                    <MetaRow
                      Icon={Tag}
                      label="Tags"
                      value={story.tags.map((t: any) => t.name).join(', ')}
                    />
                  </>
                )}
              </View>

              {/* Description */}
              {story.description && (
                <View className="bg-white rounded-2xl p-4 mb-3">
                  <Text className="text-[10px] font-semibold text-green-700 mb-2 uppercase tracking-wider">
                    Story Content
                  </Text>
                  <Text className="text-sm text-gray-800 leading-5">
                    {story.description.replace(/<[^>]*>/g, '')}
                  </Text>
                </View>
              )}

              {/* Attachments preview */}
              {(story.attachments?.length ?? 0) > 0 && (
  <View className="bg-white rounded-2xl p-4 mb-3">
    <View className="flex-row items-center justify-between mb-3">
      <Text className="text-[10px] font-semibold text-gray-600 uppercase tracking-wider">
        📎 Attachments ({story.attachments.length})
      </Text>
      <TouchableOpacity
        onPress={() =>
          dm.downloadAll(story.attachments.map((a: any) => a.path))
        }
        disabled={dm.isDownloading}
        className={`flex-row items-center px-3 py-1.5 rounded-full ${
          dm.isDownloading ? 'bg-gray-400' : 'bg-blue-600'
        }`}
      >
        <Download size={12} color="#fff" />
        <Text className="text-white text-xs ml-1 font-semibold">
          {dm.isDownloading ? 'Downloading' : 'Download All'}
        </Text>
      </TouchableOpacity>
    </View>

    <View className="flex-row flex-wrap -mx-1">
      {story.attachments.map((att: any, i: number) => {
        const url = `${ENV.CDN_URL}/${att.path}`;
        const dl = dm.downloads[att.path];
        return (
          <View key={i} className="w-1/3 p-1">
            <View className="bg-gray-100 rounded-xl overflow-hidden">
              <TouchableOpacity
                onPress={() => Linking.openURL(url)}
                className="aspect-square items-center justify-center"
              >
                {isImage(att.mime) ? (
                  <Image
                    source={{ uri: url }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : isVideo(att.mime) ? (
                  <Video size={36} color="#8b5cf6" />
                ) : isAudio(att.mime) ? (
                  <Music size={36} color="#ec4899" />
                ) : (
                  <FileText size={36} color="#6b7280" />
                )}
              </TouchableOpacity>

              <View className="px-1.5 py-1.5">
                {dl ? (
                  <>
                    <View className="h-1 bg-gray-300 rounded-full overflow-hidden mb-1">
                      <View
                        className={`h-full ${
                          dl.status === 'failed'
                            ? 'bg-red-500'
                            : dl.status === 'completed'
                            ? 'bg-green-500'
                            : 'bg-blue-500'
                        }`}
                        style={{ width: `${dl.progress}%` }}
                      />
                    </View>
                    <View className="flex-row gap-1">
                      {dl.status === 'completed' && (
                        <TouchableOpacity
                          onPress={() => dm.shareFile(att.path)}
                          className="flex-1 bg-green-100 rounded py-1 items-center"
                        >
                          <Share2 size={11} color="#16a34a" />
                        </TouchableOpacity>
                      )}
                      {dl.status === 'downloading' && (
                        <TouchableOpacity
                          onPress={() => dm.cancel(att.path)}
                          className="flex-1 bg-red-100 rounded py-1 items-center"
                        >
                          <X size={11} color="#dc2626" />
                        </TouchableOpacity>
                      )}
                      {dl.status === 'failed' && (
                        <TouchableOpacity
                          onPress={() => dm.retry(att.path)}
                          className="flex-1 bg-yellow-100 rounded py-1 items-center"
                        >
                          <RotateCw size={11} color="#ca8a04" />
                        </TouchableOpacity>
                      )}
                    </View>
                  </>
                ) : (
                  <TouchableOpacity
                    onPress={() => dm.downloadOne(att.path)}
                    className="bg-blue-100 rounded py-1 items-center"
                  >
                    <Download size={11} color="#2563eb" />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  </View>
)}
            </>
          )}

          {/* THREADS TAB */}
          {activeTab === 'threads' && (
            <ThreadManager
              contentId={parseInt(id ?? '0', 10)}
              versionNumber={story.version_number || 1}
              contentStatus={story.status}
              onThreadAdded={load}
            />
          )}

          {/* COMMENTS TAB */}
          {activeTab === 'comments' && (
            <View className="bg-white rounded-2xl p-4">
              {(story.comments?.length ?? 0) === 0 ? (
                <View className="items-center py-8">
                  <MessageCircle size={48} color="#d1d5db" />
                  <Text className="text-gray-400 mt-2 text-sm">No comments yet</Text>
                </View>
              ) : (
                story.comments.map((c: any) => {
                  const mine = c.created_by === Number(user?.user_id);
                  return (
                    <View
                      key={c.id}
                      className={`mb-3 ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <View
                        className={`max-w-[85%] px-4 py-2.5 rounded-2xl ${
                          mine
                            ? 'bg-orange-500 rounded-br-sm'
                            : 'bg-gray-100 rounded-bl-sm'
                        }`}
                      >
                        <Text
                          className={`text-sm ${mine ? 'text-white' : 'text-gray-800'}`}
                        >
                          {c.comment_text}
                        </Text>
                      </View>
                      <Text className="text-[10px] text-gray-500 mt-1 px-1">
                        {c.user_name || c.created_name} · {formatRelative(c.created_date)}
                      </Text>
                    </View>
                  );
                })
              )}
            </View>
          )}
        </ScrollView>

        {/* Comment input bar (only when on comments tab) */}
        {activeTab === 'comments' && (
          <View
            className="flex-row items-center px-3 py-2 bg-white border-t border-gray-200"
            style={{ paddingBottom: Platform.OS === 'ios' ? 28 : 8 }}
          >
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Write a comment..."
              placeholderTextColor="#9ca3af"
              multiline
              maxLength={500}
              className="flex-1 bg-gray-100 rounded-full px-4 py-2.5 text-sm text-gray-900 max-h-20"
            />
            <TouchableOpacity
              onPress={handleAddComment}
              disabled={submittingComment || !comment.trim()}
              className={`ml-2 w-11 h-11 rounded-full items-center justify-center ${
                comment.trim() ? 'bg-orange-500' : 'bg-gray-300'
              }`}
            >
              {submittingComment ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Send size={18} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function MetaRow({
  Icon,
  label,
  value,
}: {
  Icon: any;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-row items-center">
      <Icon size={16} color="#9ca3af" />
      <View className="ml-3 flex-1">
        <Text className="text-[10px] text-gray-500 uppercase tracking-wider">
          {label}
        </Text>
        <Text className="text-sm text-gray-900 mt-0.5">{value}</Text>
      </View>
    </View>
  );
}