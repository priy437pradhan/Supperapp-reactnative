import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import {
  ArrowLeft,
  Save,
  Send,
  Sparkles,
  Video,
  Music,
  FileText,
} from 'lucide-react-native';
import Dropdown from '@/components/form/Dropdown';
import FormInput from '@/components/form/FormInput';
import AttachmentPicker, { LocalFile } from '@/components/story/AttachmentPicker';
import { lookupService } from '@/services/lookupService';
import { contentService } from '@/services/contentService';
import { useCount } from '@/context/CountContext';
import { showAlert } from '@/utils/alert';
import { STATUS } from '@/utils/constants';
import { ENV } from '@/config/env';

export default function UpdateStory() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { refreshCounts } = useCount();

  const [originalStatus, setOriginalStatus] = useState<number>(STATUS.DRAFT);
  const [priority, setPriority] = useState('');
  const [contentType, setContentType] = useState('');
  const [location, setLocation] = useState('');
  const [tag, setTag] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<LocalFile[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<any[]>([]);

  const [priorities, setPriorities] = useState<any[]>([]);
  const [contentTypes, setContentTypes] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<null | 'save' | 'submit'>(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, c, l, t, story] = await Promise.all([
          lookupService.getPriorities(),
          lookupService.getContentTypes(),
          lookupService.getLocations(),
          lookupService.getTags(),
          contentService.getById(parseInt(id ?? '0', 10)),
        ]);

        setPriorities(p);
        setContentTypes(c);
        setLocations(l);
        setTags(t);

        if (story.success && story.data) {
          const s: any = story.data;
          setOriginalStatus(s.status);
          setPriority(s.priority?.toString() ?? '');
          setContentType(s.content_type?.toString() ?? '');
          setLocation(s.location?.name || s.location || '');
          setTag(s.tags?.[0]?.name || '');
          setTitle(s.headline ?? '');
          setDescription((s.description ?? '').replace(/<[^>]*>/g, ''));
          setExistingAttachments(s.attachments || []);
        }
      } catch (e) {
        console.error('Update load failed', e);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const priorityOptions = useMemo(
    () => priorities.map((p: any) => ({ value: p.id?.toString() ?? '', label: p.priority ?? '' })),
    [priorities]
  );
  const contentTypeOptions = useMemo(
    () => contentTypes.map((c: any) => ({ value: c.id?.toString() ?? '', label: c.content_type ?? '' })),
    [contentTypes]
  );
  const locationOptions = useMemo(
    () => locations.filter((l: any) => l?.location).map((l: any) => ({
      value: l.location.toString().trim(),
      label: l.location.toString().trim(),
    })),
    [locations]
  );
  const tagOptions = useMemo(
    () => tags.filter((t: any) => t?.name).map((t: any) => ({
      value: t.name.toString().trim(),
      label: t.name.toString().trim(),
    })),
    [tags]
  );

  const isValid = title.trim().length > 0;

  const handleSave = async (action: 'save' | 'submit') => {
    if (!isValid || submitting) return;

    const pendingFiles = files.filter((f) => f.status !== 'done');
    if (pendingFiles.length > 0) {
      Alert.alert('Upload pending', `Upload all ${pendingFiles.length} attachment(s) first.`);
      return;
    }

    setSubmitting(action);

    const newAttachments = files
      .filter((f) => f.uploadedKey)
      .map((f) => ({ url: f.uploadedKey }));
    const oldAttachments = existingAttachments.map((a: any) => ({ url: a.path }));

    let newStatus = originalStatus;
    if (action === 'submit') newStatus = STATUS.WAITING_IN_INPUT;

    const payload = {
      priority: priority || null,
      content_type: contentType || null,
      location: location || null,
      tags: tag || null,
      headline: title || null,
      description: description || null,
      attachments: [...oldAttachments, ...newAttachments],
      status: newStatus,
    };

    const result = await contentService.update(parseInt(id ?? '0', 10), payload);

    if (result.success) {
      await refreshCounts();
      showAlert('Success', action === 'submit' ? 'Submitted to editor!' : 'Updated.', 'success');
      router.replace('/(app)/dashboard');
    } else {
      Alert.alert('Failed', result.message || 'Could not update.');
    }

    setSubmitting(null);
  };

  const HEADER_BG = '#2563eb';
  const HEADER_ACCENT = '#60a5fa';

  if (loading) {
    return (
      <View className="flex-1" style={{ backgroundColor: HEADER_BG }}>
        <StatusBar barStyle="light-content" backgroundColor={HEADER_BG} />
        <SafeAreaView className="flex-1 items-center justify-center" edges={['top']}>
          <ActivityIndicator size="large" color="#fff" />
          <Text className="text-white text-sm mt-3">Loading story...</Text>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: HEADER_BG }}>
      <StatusBar barStyle="light-content" backgroundColor={HEADER_BG} />

      <SafeAreaView edges={['top']} className="flex-1" style={{ backgroundColor: HEADER_BG }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            style={{ backgroundColor: '#fafafa' }}
            contentContainerStyle={{ paddingBottom: 120 }}
            keyboardShouldPersistTaps="handled"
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
                    Update Story
                  </Text>
                  <Text className="text-white/80 text-[11px]">Refine your story</Text>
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
                  <Sparkles size={16} color="#fff" />
                </View>
              </View>
            </View>

            <View
              style={{
                backgroundColor: '#fafafa',
                borderTopLeftRadius: 24,
                borderTopRightRadius: 24,
                marginTop: -8,
                paddingTop: 16,
                paddingHorizontal: 16,
              }}
            >
              <View
                className="bg-white"
                style={{
                  borderRadius: 18,
                  padding: 14,
                  marginBottom: 14,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.06,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                <Dropdown label="Priority" value={priority} options={priorityOptions} onChange={setPriority} placeholder="Select priority" />
                <Dropdown label="Content Type" value={contentType} options={contentTypeOptions} onChange={setContentType} placeholder="Select content type" />
                <Dropdown label="Location" value={location} options={locationOptions} onChange={setLocation} searchable placeholder="Search location" />
                <Dropdown label="Tag" value={tag} options={tagOptions} onChange={setTag} searchable placeholder="Choose a tag" />
                <FormInput label="Title" required placeholder="Enter title" value={title} onChangeText={setTitle} />
                <FormInput label="Story Content" placeholder="Write your story..." value={description} onChangeText={setDescription} multiline />
              </View>

              {existingAttachments.length > 0 && (
                <View
                  className="bg-white"
                  style={{
                    borderRadius: 18,
                    padding: 14,
                    marginBottom: 14,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.06,
                    shadowRadius: 8,
                    elevation: 2,
                  }}
                >
                  <Text className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">
                    Existing Attachments ({existingAttachments.length})
                  </Text>
                  <View className="flex-row flex-wrap -mx-1">
                    {existingAttachments.map((att: any, i: number) => {
                      const url = `${ENV.CDN_URL}/${att.path}`;
                      const mime = att.mime || '';
                      const isImg = mime.startsWith('image/');
                      const isVid = mime.startsWith('video/');
                      const isAud = mime.startsWith('audio/');
                      return (
                        <View key={i} className="w-1/3 p-1">
                          <View style={{ backgroundColor: '#f3f4f6', borderRadius: 12, overflow: 'hidden' }}>
                            <View
                              className="aspect-square items-center justify-center"
                              style={{
                                backgroundColor: isImg ? '#22c55e' : isVid ? '#3b82f6' : isAud ? '#a855f7' : '#f97316',
                              }}
                            >
                              {isImg ? (
                                <Image source={{ uri: url }} className="w-full h-full" resizeMode="cover" />
                              ) : isVid ? (
                                <Video size={28} color="#fff" />
                              ) : isAud ? (
                                <Music size={28} color="#fff" />
                              ) : (
                                <FileText size={28} color="#fff" />
                              )}
                            </View>
                            <View style={{ padding: 6 }}>
                              <Text className="text-[10px] text-gray-700 font-semibold" numberOfLines={1}>
                                {att.path?.split('/').pop()}
                              </Text>
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
              )}

              <View
                className="bg-white"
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
                <AttachmentPicker files={files} onChange={setFiles} />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <View
          className="flex-row gap-3 p-4 bg-white border-t border-gray-100"
          style={{ paddingBottom: Platform.OS === 'ios' ? 34 : 16 }}
        >
          <TouchableOpacity
            onPress={() => handleSave('save')}
            disabled={!isValid || submitting !== null}
            activeOpacity={0.85}
            style={{
              flex: 1,
              borderRadius: 14,
              backgroundColor: isValid && !submitting ? '#1f2937' : '#9ca3af',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 13,
            }}
          >
            {submitting === 'save' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Save size={17} color="#fff" />
                <Text className="text-white font-black ml-2">Save</Text>
              </>
            )}
          </TouchableOpacity>

          {(originalStatus === STATUS.DRAFT ||
            originalStatus === STATUS.INPUT_TO_STRINGER ||
            originalStatus === STATUS.OUTPUT_TO_STRINGER) && (
            <TouchableOpacity
              onPress={() => handleSave('submit')}
              disabled={!isValid || submitting !== null}
              activeOpacity={0.85}
              style={{
                flex: 1,
                borderRadius: 14,
                backgroundColor: isValid && !submitting ? '#2563eb' : '#bfdbfe',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 13,
                overflow: 'hidden',
                shadowColor: '#2563eb',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 4,
              }}
            >
              {isValid && !submitting && (
                <View
                  style={{
                    position: 'absolute',
                    top: -20,
                    right: -20,
                    width: 70,
                    height: 70,
                    borderRadius: 35,
                    backgroundColor: '#7c3aed',
                    opacity: 0.5,
                  }}
                />
              )}
              {submitting === 'submit' ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Send size={17} color="#fff" />
                  <Text className="text-white font-black ml-2">Submit</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}