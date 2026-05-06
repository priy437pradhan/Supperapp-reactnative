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
import { router } from 'expo-router';
import { ArrowLeft, Save, Send } from 'lucide-react-native';
import Dropdown from '@/components/form/Dropdown';
import FormInput from '@/components/form/FormInput';
import AttachmentPicker, { LocalFile } from '@/components/story/AttachmentPicker';
import { lookupService } from '@/services/lookupService';
import { contentService } from '@/services/contentService';
import { useCount } from '@/context/CountContext';
import { showAlert } from '@/utils/alert';

export default function CreateStory() {
  const { refreshCounts } = useCount();

  const [priority, setPriority] = useState('');
  const [contentType, setContentType] = useState('');
  const [location, setLocation] = useState('');
  const [tag, setTag] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<LocalFile[]>([]);

  const [priorities, setPriorities] = useState<any[]>([]);
  const [contentTypes, setContentTypes] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [loadingLookups, setLoadingLookups] = useState(true);

  const [submitting, setSubmitting] = useState<null | 'draft' | 'submit'>(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, c, l, t] = await Promise.all([
          lookupService.getPriorities(),
          lookupService.getContentTypes(),
          lookupService.getLocations(),
          lookupService.getTags(),
        ]);
        setPriorities(p);
        setContentTypes(c);
        setLocations(l);
        setTags(t);
      } catch (e) {
        console.error('Lookup load failed', e);
      } finally {
        setLoadingLookups(false);
      }
    })();
  }, []);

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

  const handleSubmit = async (action: 'draft' | 'submit') => {
    if (!isValid || submitting) return;

    const pendingFiles = files.filter((f) => f.status !== 'done');
    if (pendingFiles.length > 0) {
      Alert.alert(
        'Upload pending',
        `Please upload all ${pendingFiles.length} attachment(s) before saving.`
      );
      return;
    }

    setSubmitting(action);

    const attachments = files
      .filter((f) => f.uploadedKey)
      .map((f) => ({ url: f.uploadedKey }));

    const payload = {
      priority: priority || null,
      content_type: contentType || null,
      location: location || null,
      tags: tag || null,
      headline: title || null,
      description: description || null,
      attachments,
      status: action === 'submit' ? 2 : 1,
    };

    const result = await contentService.create(payload);

    if (result.success) {
      await refreshCounts();
      showAlert(
        'Success',
        action === 'submit' ? 'Story submitted to editor!' : 'Saved as draft.',
        'success'
      );
      router.replace('/(app)/dashboard');
    } else {
      Alert.alert('Failed', result.message || 'Could not save story.');
    }

    setSubmitting(null);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <ArrowLeft size={22} color="#374151" />
        </TouchableOpacity>
        <Text className="ml-3 text-lg font-semibold text-gray-900">
          New Story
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
            placeholder="Select priority"
            value={priority}
            options={priorityOptions}
            onChange={setPriority}
            loading={loadingLookups}
          />

          <Dropdown
            label="Content Type"
            placeholder="Select content type"
            value={contentType}
            options={contentTypeOptions}
            onChange={setContentType}
            loading={loadingLookups}
          />

          <Dropdown
            label="Location"
            placeholder="Search location"
            value={location}
            options={locationOptions}
            onChange={setLocation}
            searchable
            loading={loadingLookups}
          />

          <Dropdown
            label="Tag"
            placeholder="Choose a tag"
            value={tag}
            options={tagOptions}
            onChange={setTag}
            searchable
            loading={loadingLookups}
          />

          <FormInput
            label="Title"
            required
            placeholder="Enter story title"
            value={title}
            onChangeText={setTitle}
          />

          <FormInput
            label="Story Content"
            placeholder="Write your story here..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={8}
          />

          <AttachmentPicker files={files} onChange={setFiles} />
        </ScrollView>
      </KeyboardAvoidingView>

      <View
        className="flex-row gap-3 p-4 bg-white border-t border-gray-200"
        style={{ paddingBottom: Platform.OS === 'ios' ? 34 : 16 }}
      >
        <TouchableOpacity
          onPress={() => handleSubmit('draft')}
          disabled={!isValid || submitting !== null}
          className={`flex-1 flex-row items-center justify-center rounded-lg py-3 ${
            isValid && !submitting ? 'bg-gray-700' : 'bg-gray-300'
          }`}
        >
          {submitting === 'draft' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Save size={18} color="#fff" />
              <Text className="text-white font-semibold ml-2">Save Draft</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleSubmit('submit')}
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
      </View>
    </SafeAreaView>
  );
}