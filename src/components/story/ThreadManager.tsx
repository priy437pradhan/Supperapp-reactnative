import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {
  Plus,
  Download,
  X,
  AlertCircle,
  FileText,
  Video,
  Music,
  Image as ImageIcon,
  Share2,
  RefreshCw,
} from 'lucide-react-native';
import { contentService } from '@/services/contentService';
import { threadService } from '@/services/threadService';
import { ENV } from '@/config/env';
import useAuth from '@/hooks/useAuth';
import useDownloadManager from '@/hooks/useDownloadManager';
import AttachmentPicker, { LocalFile } from '@/components/story/AttachmentPicker';
import { showAlert } from '@/utils/alert';

interface Attachment {
  mime: string;
  path: string;
  name?: string;
}

interface Thread {
  id: number | string;
  thread_headline: string;
  thread_description: string;
  attachments: Attachment[];
}

interface Props {
  contentId: number;
  versionNumber: number;
  contentStatus: number;
  onThreadAdded?: () => void;
}

const isImage = (m: string) => m?.startsWith('image/');
const isVideo = (m: string) => m?.startsWith('video/');
const isAudio = (m: string) => m?.startsWith('audio/');

const getMimeIcon = (mime: string, size = 28) => {
  if (isImage(mime)) return <ImageIcon size={size} color="#3b82f6" />;
  if (isVideo(mime)) return <Video size={size} color="#8b5cf6" />;
  if (isAudio(mime)) return <Music size={size} color="#ec4899" />;
  return <FileText size={size} color="#6b7280" />;
};

export default function ThreadManager({
  contentId,
  versionNumber,
  contentStatus,
  onThreadAdded,
}: Props) {
  const { user } = useAuth();
  const dm = useDownloadManager();

  const [threads, setThreads] = useState<Thread[]>([]);
const [selectedId, setSelectedId] = useState<number | string>('new');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [newHeadline, setNewHeadline] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [files, setFiles] = useState<LocalFile[]>([]);

  const fetchThreads = async () => {
    try {
      setLoading(true);
      const res = await contentService.getById(contentId);
    if (res.success) {
  const data: any = res.data;
  setThreads(data?.threads || []);
}
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [contentId]);

  // Reset downloads when switching threads
  useEffect(() => {
    dm.reset();
  }, [selectedId]);

  const handleSubmit = async () => {
    if (!newHeadline.trim()) {
      Alert.alert('Required', 'Please enter a thread title');
      return;
    }
    const pendingFiles = files.filter((f) => f.status !== 'done');
    if (pendingFiles.length > 0) {
      Alert.alert(
        'Upload pending',
        `Please upload all ${pendingFiles.length} attachment(s) first.`
      );
      return;
    }

    setSubmitting(true);

    const thread_attachments = files
      .filter((f) => f.uploadedKey)
      .map((f) => ({ url: f.uploadedKey!, mime: f.type }));

    const payload = {
      content_id: contentId,
      version_number: versionNumber,
      thread_headline: newHeadline.trim(),
      thread_description: newDescription.trim() || 'No description provided',
      thread_attachments,
    };

    const res = await threadService.add(payload);

    if (res.success) {
      // Auto-update status if returned story
      if (user?.role_name === 'ROLE_STRINGER') {
        let newStatus: number | null = null;
        if (contentStatus === 7) newStatus = 2; // returned by input → resubmit
        if (contentStatus === 11) newStatus = 3; // returned by output → resubmit

        if (newStatus !== null) {
          await contentService
  .updateStatus(contentId, { status: String(newStatus) })
  .catch((e) => console.warn('Status update failed:', e));
        }
      }

      await fetchThreads();
      setNewHeadline('');
      setNewDescription('');
      setFiles([]);
      showAlert('Success', res.message || 'Thread created!', 'success');
      onThreadAdded?.();
    } else {
      Alert.alert('Failed', res.message || 'Could not create thread.');
    }

    setSubmitting(false);
  };

  const selected = threads.find((t) => t.id === selectedId);

  const stats = (() => {
    if (!selected) return { total: 0, completed: 0, downloading: 0 };
    const paths = selected.attachments.map((a) => a.path);
    return {
      total: paths.filter((p) => dm.downloads[p]).length,
      completed: paths.filter((p) => dm.downloads[p]?.status === 'completed').length,
      downloading: paths.filter((p) => dm.downloads[p]?.status === 'downloading').length,
    };
  })();

  return (
    <View className="bg-white rounded-2xl mb-3 overflow-hidden">
      <View className="px-4 py-3 border-b border-gray-100">
        <Text className="text-sm font-semibold text-gray-700">Threads</Text>
      </View>

      {/* Thread tabs (horizontal scroll) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ padding: 12, gap: 8 }}
      >
        <TouchableOpacity
          onPress={() => setSelectedId('new')}
          className={`flex-row items-center px-3 py-2 rounded-full ${
            selectedId === 'new' ? 'bg-orange-500' : 'bg-gray-100'
          }`}
        >
          <Plus size={14} color={selectedId === 'new' ? '#fff' : '#374151'} />
          <Text
            className={`text-xs ml-1 font-medium ${
              selectedId === 'new' ? 'text-white' : 'text-gray-700'
            }`}
          >
            New Thread
          </Text>
        </TouchableOpacity>

        {threads.map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setSelectedId(t.id)}
            className={`px-3 py-2 rounded-full max-w-[180px] ${
              selectedId === t.id ? 'bg-blue-600' : 'bg-gray-100'
            }`}
          >
            <Text
              className={`text-xs font-medium ${
                selectedId === t.id ? 'text-white' : 'text-gray-700'
              }`}
              numberOfLines={1}
            >
              {t.thread_headline}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Body */}
      <View className="px-4 pb-4">
        {loading ? (
          <ActivityIndicator color="#f97316" className="my-6" />
        ) : selectedId === 'new' ? (
          /* CREATE THREAD FORM */
          <View>
            <Text className="text-xs font-medium text-gray-700 mb-1">
              Thread Title <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              value={newHeadline}
              onChangeText={setNewHeadline}
              placeholder="Enter thread title"
              placeholderTextColor="#9ca3af"
              editable={!submitting}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white mb-3"
            />

            <Text className="text-xs font-medium text-gray-700 mb-1">
              Description
            </Text>
            <TextInput
              value={newDescription}
              onChangeText={setNewDescription}
              placeholder="Enter description"
              placeholderTextColor="#9ca3af"
              multiline
              textAlignVertical="top"
              editable={!submitting}
              className="border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white mb-3 min-h-[80px]"
            />

            <AttachmentPicker files={files} onChange={setFiles} />

            <TouchableOpacity
              onPress={handleSubmit}
              disabled={submitting || !newHeadline.trim()}
              className={`rounded-lg py-3 items-center mt-2 ${
                newHeadline.trim() && !submitting ? 'bg-orange-500' : 'bg-orange-300'
              }`}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold">Create Thread</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : selected ? (
          /* VIEW THREAD */
          <View>
            <Text className="text-base font-semibold text-gray-900 mb-1">
              {selected.thread_headline}
            </Text>
            <Text className="text-xs text-gray-400 uppercase mb-1 mt-3">
              Description
            </Text>
            <Text className="text-sm text-gray-700 mb-3">
              {selected.thread_description}
            </Text>

            <View className="flex-row items-center justify-between mt-3 mb-2">
              <Text className="text-xs text-gray-400 uppercase">
                Attachments ({selected.attachments?.length ?? 0})
              </Text>
              {(selected.attachments?.length ?? 0) > 0 && (
                <TouchableOpacity
                  onPress={() =>
                    dm.downloadAll(selected.attachments.map((a) => a.path))
                  }
                  disabled={dm.isDownloading}
                  className={`flex-row items-center px-3 py-1.5 rounded-full ${
                    dm.isDownloading ? 'bg-gray-400' : 'bg-blue-600'
                  }`}
                >
                  <Download size={12} color="#fff" />
                  <Text className="text-white text-xs ml-1 font-semibold">
                    {dm.isDownloading
                      ? `${stats.completed}/${stats.total}`
                      : 'Download All'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {(selected.attachments?.length ?? 0) === 0 ? (
              <Text className="text-sm text-gray-400 text-center py-6">
                No attachments
              </Text>
            ) : (
              <View className="flex-row flex-wrap -mx-1">
                {selected.attachments.map((a, i) => {
                  const url = `${ENV.CDN_URL}/${a.path}`;
                  const dl = dm.downloads[a.path];
                  return (
                    <View key={i} className="w-1/2 p-1">
                      <View className="bg-gray-100 rounded-lg overflow-hidden">
                        <View className="aspect-square items-center justify-center">
                          {isImage(a.mime) ? (
                            <Image
                              source={{ uri: url }}
                              className="w-full h-full"
                              resizeMode="cover"
                            />
                          ) : (
                            getMimeIcon(a.mime, 36)
                          )}
                        </View>

                        <View className="p-2">
                          <Text
                            className="text-[10px] text-gray-700"
                            numberOfLines={1}
                          >
                            {a.name || a.path.split('/').pop()}
                          </Text>

                          {dl && (
                            <View className="mt-1">
                              <View className="h-1 bg-gray-200 rounded-full overflow-hidden">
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
                              <Text className="text-[9px] text-gray-500 mt-0.5">
                                {dl.status} ({dl.progress}%)
                              </Text>
                            </View>
                          )}

                          <View className="flex-row gap-1 mt-1.5">
                            {!dl || dl.status === 'queued' || dl.status === 'failed' ? (
                              <TouchableOpacity
                                onPress={() => dm.downloadOne(a.path)}
                                className="flex-1 bg-blue-100 rounded py-1 items-center"
                              >
                                <Download size={11} color="#2563eb" />
                              </TouchableOpacity>
                            ) : null}

                            {dl?.status === 'downloading' && (
                              <TouchableOpacity
                                onPress={() => dm.cancel(a.path)}
                                className="flex-1 bg-red-100 rounded py-1 items-center"
                              >
                                <X size={11} color="#dc2626" />
                              </TouchableOpacity>
                            )}

                            {dl?.status === 'failed' && (
                              <TouchableOpacity
                                onPress={() => dm.retry(a.path)}
                                className="flex-1 bg-yellow-100 rounded py-1 items-center"
                              >
                                <RefreshCw size={11} color="#ca8a04" />
                              </TouchableOpacity>
                            )}

                            {dl?.status === 'completed' && (
                              <TouchableOpacity
                                onPress={() => dm.shareFile(a.path)}
                                className="flex-1 bg-green-100 rounded py-1 items-center"
                              >
                                <Share2 size={11} color="#16a34a" />
                              </TouchableOpacity>
                            )}
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : (
          <Text className="text-gray-400 text-center py-6 text-sm">
            Select a thread
          </Text>
        )}
      </View>
    </View>
  );
}   