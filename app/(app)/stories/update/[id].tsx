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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Save, Send } from 'lucide-react-native';
import Dropdown from '@/components/form/Dropdown';
import FormInput from '@/components/form/FormInput';
import AttachmentPicker, { LocalFile } from '@/components/story/AttachmentPicker';
import { lookupService } from '@/services/lookupService';
import { contentService } from '@/services/contentService';
import { useCount } from '@/context/CountContext';
import { showAlert } from '@/utils/alert';
import { STATUS } from '@/utils/constants';
import { Image } from 'react-native';
import { X, Video, Music, FileText } from 'lucide-react-native';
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
    () =>
      priorities.map((p: any) => ({
        value: p.id?.toString() ?? '',
        label: p.priority ?? '',
      })),
    [priorities]
  );

  const contentTypeOptions = useMemo(
    () =>
      contentTypes.map((c: any) => ({
        value: c.id?.toString() ?? '',
        label: c.content_type ?? '',
      })),
    [contentTypes]
  );

  const locationOptions = useMemo(
    () =>
      locations
        .filter((l: any) => l?.location)
        .map((l: any) => ({
          value: l.location.toString().trim(),
          label: l.location.toString().trim(),
        })),
    [locations]
  );

  const tagOptions = useMemo(
    () =>
      tags
        .filter((t: any) => t?.name)
        .map((t: any) => ({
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
      Alert.alert(
        'Upload pending',
        `Upload all ${pendingFiles.length} attachment(s) first.`
      );
      return;
    }

    setSubmitting(action);

    const newAttachments = files
      .filter((f) => f.uploadedKey)
      .map((f) => ({ url: f.uploadedKey }));
    const oldAttachments = existingAttachments.map((a: any) => ({ url: a.path }));

    let newStatus = originalStatus;
    if (action === 'submit') newStatus = STATUS.WAITING_IN_INPUT; // 2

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
      showAlert(
        'Success',
        action === 'submit' ? 'Submitted to editor!' : 'Updated.',
        'success'
      );
      router.replace('/(app)/dashboard');
    } else {
      Alert.alert('Failed', result.message || 'Could not update.');
    }

    setSubmitting(null);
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

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
       
        <Text className="ml-3 text-lg font-semibold text-gray-900">
          Update Story
        </Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
          <Dropdown
            label="Priority"
            value={priority}
            options={priorityOptions}
            onChange={setPriority}
            placeholder="Select priority"
          />
          <Dropdown
            label="Content Type"
            value={contentType}
            options={contentTypeOptions}
            onChange={setContentType}
            placeholder="Select content type"
          />
          <Dropdown
            label="Location"
            value={location}
            options={locationOptions}
            onChange={setLocation}
            searchable
            placeholder="Search location"
          />
          <Dropdown
            label="Tag"
            value={tag}
            options={tagOptions}
            onChange={setTag}
            searchable
            placeholder="Choose a tag"
          />
          <FormInput
            label="Title"
            required
            placeholder="Enter title"
            value={title}
            onChangeText={setTitle}
          />
          <FormInput
            label="Story Content"
            placeholder="Write your story..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          {existingAttachments.length > 0 && (
  <View className="mb-3">
    <Text className="text-sm font-semibold text-gray-700 mb-2">
      Existing Attachments ({existingAttachments.length})
    </Text>
    <View className="flex-row flex-wrap -mx-1 mb-1">
      {existingAttachments.map((att: any, i: number) => {
        const url = `${ENV.CDN_URL}/${att.path}`;
        const mime = att.mime || '';
        const isImg = mime.startsWith('image/');
        const isVid = mime.startsWith('video/');
        const isAud = mime.startsWith('audio/');
        return (
          <View key={i} className="w-1/3 p-1">
            <View className="bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
              <View className="aspect-square items-center justify-center">
                {isImg ? (
                  <Image
                    source={{ uri: url }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : isVid ? (
                  <Video size={32} color="#8b5cf6" />
                ) : isAud ? (
                  <Music size={32} color="#ec4899" />
                ) : (
                  <FileText size={32} color="#6b7280" />
                )}

              
              </View>
              <View className="px-1.5 py-1">
                <Text
                  className="text-[10px] text-gray-700"
                  numberOfLines={1}
                >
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

          <AttachmentPicker files={files} onChange={setFiles} />
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        className="flex-row gap-3 p-4 bg-white border-t border-gray-200"
        style={{ paddingBottom: Platform.OS === 'ios' ? 34 : 16 }}
      >
        <TouchableOpacity
          onPress={() => handleSave('save')}
          disabled={!isValid || submitting !== null}
          className={`flex-1 flex-row items-center justify-center rounded-lg py-3 ${
            isValid && !submitting ? 'bg-gray-700' : 'bg-gray-300'
          }`}
        >
          {submitting === 'save' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Save size={18} color="#fff" />
              <Text className="text-white font-semibold ml-2">Save</Text>
            </>
          )}
        </TouchableOpacity>

        {(originalStatus === STATUS.DRAFT ||
          originalStatus === STATUS.INPUT_TO_STRINGER ||
          originalStatus === STATUS.OUTPUT_TO_STRINGER) && (
          <TouchableOpacity
            onPress={() => handleSave('submit')}
            disabled={!isValid || submitting !== null}
            className={`flex-1 flex-row items-center justify-center rounded-lg py-3 ${
              isValid && !submitting ? 'bg-orange-500' : 'bg-orange-300'
            }`}
          >
            {submitting === 'submit' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Send size={18} color="#fff" />
                <Text className="text-white font-semibold ml-2">Submit</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}