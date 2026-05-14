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
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Download,
  Share2,
  X,
  RotateCw,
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
  Paperclip,
  Sparkles,
} from 'lucide-react-native';
import useDownloadManager from '@/hooks/useDownloadManager';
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

// Status → gradient color (matches list page theme system)
const STATUS_THEME: Record<string, { bg: string; accent: string }> = {
  Draft: { bg: '#737373', accent: '#a3a3a3' },
  'Waiting in Input': { bg: '#ca8a04', accent: '#facc15' },
  'Waiting in Output': { bg: '#0891b2', accent: '#22d3ee' },
  'Returned by Input': { bg: '#2563eb', accent: '#60a5fa' },
  'Returned by Output': { bg: '#7c3aed', accent: '#a78bfa' },
  Rejected: { bg: '#dc2626', accent: '#f87171' },
  Published: { bg: '#16a34a', accent: '#4ade80' },
};

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  Draft: { bg: '#f3f4f6', text: '#6b7280' },
  'Waiting in Input': { bg: '#fef9c3', text: '#854d0e' },
  'Waiting in Output': { bg: '#cffafe', text: '#0e7490' },
  Rejected: { bg: '#fee2e2', text: '#b91c1c' },
  Published: { bg: '#dcfce7', text: '#166534' },
  'Returned by Input': { bg: '#dbeafe', text: '#1e40af' },
  'Returned by Output': { bg: '#ede9fe', text: '#6d28d9' },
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

  // Pick header colors based on story status (or fallback to orange)
  const theme = story
    ? STATUS_THEME[story.status_text] || { bg: '#f97316', accent: '#ec4899' }
    : { bg: '#f97316', accent: '#ec4899' };

  if (loading) {
    return (
      <View className="flex-1" style={{ backgroundColor: theme.bg }}>
        <StatusBar barStyle="light-content" backgroundColor={theme.bg} />
        <SafeAreaView className="flex-1 items-center justify-center" edges={['top']}>
          <ActivityIndicator size="large" color="#fff" />
          <Text className="text-white text-sm mt-3">Loading story...</Text>
        </SafeAreaView>
      </View>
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

  const statusPill = STATUS_COLOR[story.status_text] || {
    bg: '#f3f4f6',
    text: '#6b7280',
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={theme.bg} />

      <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: theme.bg }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            style={{ backgroundColor: '#fafafa' }}
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#fff"
              />
            }
          >
            {/* ═══ Gradient Header ═══ */}
            <View
              style={{
                backgroundColor: theme.bg,
                paddingHorizontal: 20,
                paddingTop: 12,
                paddingBottom: 70,
                overflow: 'hidden',
              }}
            >
              {/* Decorative blobs */}
              <View
                style={{
                  position: 'absolute',
                  top: -80,
                  right: -60,
                  width: 260,
                  height: 260,
                  borderRadius: 130,
                  backgroundColor: theme.accent,
                  opacity: 0.5,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  top: 100,
                  left: -50,
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: '#fff',
                  opacity: 0.08,
                }}
              />

              {/* Top bar */}
              <View className="flex-row items-center justify-between mb-6">
                <TouchableOpacity
                  onPress={() => router.back()}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ArrowLeft size={18} color="#fff" />
                </TouchableOpacity>

                {canEdit ? (
                  <TouchableOpacity
                    onPress={() => router.push(`/stories/update/${id}` as any)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 14,
                      paddingVertical: 8,
                      borderRadius: 20,
                      backgroundColor: 'rgba(255,255,255,0.25)',
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.3)',
                    }}
                  >
                    <PenTool size={14} color="#fff" />
                    <Text className="text-white text-xs ml-1.5 font-black">Edit</Text>
                  </TouchableOpacity>
                ) : (
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: 'rgba(255,255,255,0.25)',
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.3)',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <FileText size={18} color="#fff" />
                  </View>
                )}
              </View>

              {/* Story subtitle + ID */}
              <Text className="text-white/70 text-xs tracking-widest uppercase mb-1 font-bold">
                Story #{id} · {story.status_text}
              </Text>

              {/* Big headline */}
              <Text
                className="text-white font-black tracking-tight"
                style={{ fontSize: 26, lineHeight: 32 }}
                numberOfLines={4}
              >
                {story.headline}
              </Text>

              {/* Frosted glass meta strip */}
              <View
                style={{
                  marginTop: 18,
                  padding: 12,
                  borderRadius: 16,
                  backgroundColor: 'rgba(255,255,255,0.18)',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.25)',
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                <MapPin size={14} color="#fff" />
                <Text className="text-white text-xs ml-1.5 flex-1" numberOfLines={1}>
                  {story.location?.name || story.location || 'No location'}
                </Text>
                <View
                  style={{
                    width: 1,
                    height: 14,
                    backgroundColor: 'rgba(255,255,255,0.3)',
                    marginHorizontal: 8,
                  }}
                />
                <Calendar size={14} color="#fff" />
                <Text className="text-white text-xs ml-1.5">
                  {formatDate(story.created_date)}
                </Text>
              </View>
            </View>

            {/* ═══ White curved content area ═══ */}
            <View
              style={{
                backgroundColor: '#fafafa',
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                marginTop: -20,
                paddingTop: 20,
                paddingHorizontal: 12,
              }}
            >
              {/* Tab bar */}
              <View
                className="bg-white mb-3"
                style={{
                  borderRadius: 16,
                  padding: 4,
                  flexDirection: 'row',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.06,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                {[
                  { key: 'details', label: 'Details', Icon: FileText },
                  { key: 'threads', label: `Threads`, count: story.threads?.length ?? 0, Icon: MessagesSquare },
                  { key: 'comments', label: `Comments`, count: story.comments?.length ?? 0, Icon: MessageCircle },
                ].map((tab) => {
                  const active = activeTab === tab.key;
                  return (
                    <TouchableOpacity
                      key={tab.key}
                      onPress={() => setActiveTab(tab.key as any)}
                      activeOpacity={0.85}
                      style={{
                        flex: 1,
                        paddingVertical: 10,
                        borderRadius: 12,
                        backgroundColor: active ? theme.bg : 'transparent',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <tab.Icon
                        size={13}
                        color={active ? '#fff' : '#6b7280'}
                        strokeWidth={active ? 2.4 : 2}
                      />
                      <Text
                        className={`text-xs ml-1.5 ${active ? 'font-black' : 'font-semibold'}`}
                        style={{ color: active ? '#fff' : '#6b7280' }}
                      >
                        {tab.label}
                        {tab.count !== undefined && tab.count > 0 ? ` (${tab.count})` : ''}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* ─── DETAILS TAB ─── */}
              {activeTab === 'details' && (
                <>
                  {/* Status pills */}
                  <View className="flex-row flex-wrap gap-2 mb-3 px-1">
                    <View
                      className="px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: statusPill.bg }}
                    >
                      <Text className="text-xs font-black uppercase tracking-wider" style={{ color: statusPill.text }}>
                        {story.status_text}
                      </Text>
                    </View>
                    {story.priority_text && (
                      <View
                        className="px-3 py-1.5 rounded-full"
                        style={{
                          backgroundColor:
                            (PRIORITY_COLOR[story.priority_text] || '#6b7280') + '20',
                        }}
                      >
                        <Text
                          className="text-xs font-black uppercase tracking-wider"
                          style={{ color: PRIORITY_COLOR[story.priority_text] || '#6b7280' }}
                        >
                          {story.priority_text}
                        </Text>
                      </View>
                    )}
                    {story.content_type_text && (
                      <View className="px-3 py-1.5 rounded-full bg-blue-100">
                        <Text className="text-xs font-black uppercase tracking-wider text-blue-700">
                          {story.content_type_text}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Meta info card */}
                  <View
                    className="bg-white mb-3"
                    style={{
                      borderRadius: 20,
                      padding: 16,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.06,
                      shadowRadius: 8,
                      elevation: 2,
                    }}
                  >
                    <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">
                      Story Info
                    </Text>
                    <MetaRow
                      Icon={User}
                      bg="#dbeafe"
                      iconColor="#2563eb"
                      label="Author"
                      value={story.created_name || '—'}
                    />
                    <MetaRow
                      Icon={Calendar}
                      bg="#fef3c7"
                      iconColor="#d97706"
                      label="Created"
                      value={formatDate(story.created_date)}
                    />
                    {story.tags?.length > 0 && (
                      <MetaRow
                        Icon={Tag}
                        bg="#ede9fe"
                        iconColor="#7c3aed"
                        label="Tags"
                        value={story.tags.map((t: any) => t.name).join(', ')}
                        last
                      />
                    )}
                  </View>

                  {/* Description card */}
                  {story.description && (
                    <View
                      className="bg-white mb-3"
                      style={{
                        borderRadius: 20,
                        padding: 16,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.06,
                        shadowRadius: 8,
                        elevation: 2,
                      }}
                    >
                      <View className="flex-row items-center mb-3">
                        <View
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 8,
                            backgroundColor: '#dcfce7',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 8,
                          }}
                        >
                          <Sparkles size={14} color="#16a34a" />
                        </View>
                        <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                          Story Content
                        </Text>
                      </View>
                      <Text className="text-[15px] text-gray-800 leading-6">
                        {story.description.replace(/<[^>]*>/g, '')}
                      </Text>
                    </View>
                  )}

                  {/* Attachments */}
                  {(story.attachments?.length ?? 0) > 0 && (
                    <View
                      className="bg-white mb-3"
                      style={{
                        borderRadius: 20,
                        padding: 16,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.06,
                        shadowRadius: 8,
                        elevation: 2,
                      }}
                    >
                      <View className="flex-row items-center justify-between mb-3">
                        <View className="flex-row items-center">
                          <View
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 8,
                              backgroundColor: '#fef3c7',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginRight: 8,
                            }}
                          >
                            <Paperclip size={14} color="#d97706" />
                          </View>
                          <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                            Attachments ({story.attachments.length})
                          </Text>
                        </View>

                        <TouchableOpacity
                          onPress={() =>
                            dm.downloadAll(story.attachments.map((a: any) => a.path))
                          }
                          disabled={dm.isDownloading}
                          activeOpacity={0.85}
                          style={{
                            backgroundColor: dm.isDownloading ? '#9ca3af' : theme.bg,
                            paddingHorizontal: 12,
                            paddingVertical: 6,
                            borderRadius: 12,
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}
                        >
                          <Download size={12} color="#fff" />
                          <Text className="text-white text-[10px] ml-1 font-black">
                            {dm.isDownloading ? 'Downloading' : 'Download All'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <View className="flex-row flex-wrap -mx-1">
                        {story.attachments.map((att: any, i: number) => {
                          const url = `${ENV.CDN_URL}/${att.path}`;
                          const dl = dm.downloads[att.path];
                          const previewBg = isImage(att.mime)
                            ? '#22c55e'
                            : isVideo(att.mime)
                            ? '#3b82f6'
                            : isAudio(att.mime)
                            ? '#a855f7'
                            : '#f97316';

                          return (
                            <View key={i} className="w-1/3 p-1">
                              <View
                                style={{
                                  backgroundColor: '#f3f4f6',
                                  borderRadius: 14,
                                  overflow: 'hidden',
                                }}
                              >
                                <TouchableOpacity
                                  onPress={() => Linking.openURL(url)}
                                  activeOpacity={0.85}
                                  className="aspect-square items-center justify-center"
                                  style={{ backgroundColor: previewBg }}
                                >
                                  {isImage(att.mime) ? (
                                    <Image
                                      source={{ uri: url }}
                                      className="w-full h-full"
                                      resizeMode="cover"
                                    />
                                  ) : isVideo(att.mime) ? (
                                    <Video size={28} color="#fff" />
                                  ) : isAudio(att.mime) ? (
                                    <Music size={28} color="#fff" />
                                  ) : (
                                    <FileText size={28} color="#fff" />
                                  )}
                                </TouchableOpacity>

                                <View style={{ padding: 6 }}>
                                  {dl ? (
                                    <>
                                      <View
                                        style={{
                                          height: 4,
                                          backgroundColor: '#e5e7eb',
                                          borderRadius: 2,
                                          overflow: 'hidden',
                                          marginBottom: 4,
                                        }}
                                      >
                                        <View
                                          style={{
                                            height: '100%',
                                            width: `${dl.progress}%`,
                                            backgroundColor:
                                              dl.status === 'failed'
                                                ? '#dc2626'
                                                : dl.status === 'completed'
                                                ? '#16a34a'
                                                : theme.bg,
                                          }}
                                        />
                                      </View>
                                      <View className="flex-row gap-1">
                                        {dl.status === 'completed' && (
                                          <TouchableOpacity
                                            onPress={() => dm.shareFile(att.path)}
                                            style={{
                                              flex: 1,
                                              backgroundColor: '#dcfce7',
                                              paddingVertical: 4,
                                              borderRadius: 8,
                                              alignItems: 'center',
                                            }}
                                          >
                                            <Share2 size={11} color="#16a34a" />
                                          </TouchableOpacity>
                                        )}
                                        {dl.status === 'downloading' && (
                                          <TouchableOpacity
                                            onPress={() => dm.cancel(att.path)}
                                            style={{
                                              flex: 1,
                                              backgroundColor: '#fee2e2',
                                              paddingVertical: 4,
                                              borderRadius: 8,
                                              alignItems: 'center',
                                            }}
                                          >
                                            <X size={11} color="#dc2626" />
                                          </TouchableOpacity>
                                        )}
                                        {dl.status === 'failed' && (
                                          <TouchableOpacity
                                            onPress={() => dm.retry(att.path)}
                                            style={{
                                              flex: 1,
                                              backgroundColor: '#fef3c7',
                                              paddingVertical: 4,
                                              borderRadius: 8,
                                              alignItems: 'center',
                                            }}
                                          >
                                            <RotateCw size={11} color="#ca8a04" />
                                          </TouchableOpacity>
                                        )}
                                      </View>
                                    </>
                                  ) : (
                                    <TouchableOpacity
                                      onPress={() => dm.downloadOne(att.path)}
                                      style={{
                                        backgroundColor: theme.bg + '20',
                                        paddingVertical: 5,
                                        borderRadius: 8,
                                        alignItems: 'center',
                                      }}
                                    >
                                      <Download size={11} color={theme.bg} />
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

              {/* ─── THREADS TAB ─── */}
              {activeTab === 'threads' && (
                <View
                  className="bg-white"
                  style={{
                    borderRadius: 20,
                    padding: 16,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                    elevation: 2,
                  }}
                >
                  <ThreadManager
                    contentId={parseInt(id ?? '0', 10)}
                    versionNumber={story.version_number || 1}
                    contentStatus={story.status}
                    onThreadAdded={load}
                  />
                </View>
              )}

              {/* ─── COMMENTS TAB ─── */}
              {activeTab === 'comments' && (
                <View
                  className="bg-white"
                  style={{
                    borderRadius: 20,
                    padding: 16,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                    elevation: 2,
                  }}
                >
                  {(story.comments?.length ?? 0) === 0 ? (
                    <View className="items-center py-12">
                      <View
                        style={{
                          width: 70,
                          height: 70,
                          borderRadius: 20,
                          backgroundColor: theme.bg + '15',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginBottom: 14,
                        }}
                      >
                        <MessageCircle size={28} color={theme.bg} />
                      </View>
                      <Text className="text-gray-700 font-black text-base">
                        Start the conversation
                      </Text>
                      <Text className="text-gray-400 text-xs mt-1">
                        No comments yet on this story
                      </Text>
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
                            style={{
                              maxWidth: '85%',
                              paddingHorizontal: 14,
                              paddingVertical: 10,
                              borderRadius: 18,
                              backgroundColor: mine ? theme.bg : '#f3f4f6',
                              borderBottomRightRadius: mine ? 4 : 18,
                              borderBottomLeftRadius: mine ? 18 : 4,
                            }}
                          >
                            <Text
                              className="text-sm"
                              style={{ color: mine ? '#fff' : '#1f2937' }}
                            >
                              {c.comment_text}
                            </Text>
                          </View>
                          <Text className="text-[10px] text-gray-500 mt-1 px-1 font-medium">
                            {c.user_name || c.created_name} · {formatRelative(c.created_date)}
                          </Text>
                        </View>
                      );
                    })
                  )}
                </View>
              )}
            </View>
          </ScrollView>

          {/* Comment input bar — gradient theme */}
          {activeTab === 'comments' && (
            <View
              className="flex-row items-center px-3 py-2 bg-white border-t border-gray-100"
              style={{ paddingBottom: Platform.OS === 'ios' ? 28 : 8 }}
            >
              <TextInput
                value={comment}
                onChangeText={setComment}
                placeholder="Write a comment..."
                placeholderTextColor="#9ca3af"
                multiline
                maxLength={500}
                style={{
                  flex: 1,
                  backgroundColor: '#f3f4f6',
                  borderRadius: 24,
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  fontSize: 14,
                  color: '#1f2937',
                  maxHeight: 80,
                }}
              />
              <TouchableOpacity
                onPress={handleAddComment}
                disabled={submittingComment || !comment.trim()}
                activeOpacity={0.85}
                style={{
                  marginLeft: 8,
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: comment.trim() ? theme.bg : '#d1d5db',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  shadowColor: comment.trim() ? theme.bg : 'transparent',
                  shadowOffset: { width: 0, height: 4 },
                  shadowOpacity: 0.3,
                  shadowRadius: 8,
                  elevation: comment.trim() ? 4 : 0,
                }}
              >
                {comment.trim() && (
                  <View
                    style={{
                      position: 'absolute',
                      top: -10,
                      right: -10,
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      backgroundColor: theme.accent,
                      opacity: 0.6,
                    }}
                  />
                )}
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
    </View>
  );
}

function MetaRow({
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
      className={`flex-row items-center py-3 ${
        last ? '' : 'border-b border-gray-50'
      }`}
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
        <Icon size={16} color={iconColor} />
      </View>
      <View className="flex-1">
        <Text className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
          {label}
        </Text>
        <Text className="text-sm text-gray-900 mt-0.5 font-bold">{value}</Text>
      </View>
    </View>
  );
}