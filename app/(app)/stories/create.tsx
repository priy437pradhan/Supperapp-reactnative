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
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ArrowLeft, Save, Send, Sparkles } from 'lucide-react-native';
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

  const handleSubmit = async (action: 'draft' | 'submit') => {
    if (!isValid || submitting) return;

    const pendingFiles = files.filter((f) => f.status !== 'done');
    if (pendingFiles.length > 0) {
      Alert.alert('Upload pending', `Please upload all ${pendingFiles.length} attachment(s) before saving.`);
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

  const HEADER_BG = '#f97316';
  const HEADER_ACCENT = '#ec4899';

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
                    New Story
                  </Text>
                  <Text className="text-white/80 text-[11px]">Capture the moment</Text>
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

            {/* White curved content */}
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
                <Dropdown label="Priority" placeholder="Select priority" value={priority} options={priorityOptions} onChange={setPriority} loading={loadingLookups} />
                <Dropdown label="Content Type" placeholder="Select content type" value={contentType} options={contentTypeOptions} onChange={setContentType} loading={loadingLookups} />
                <Dropdown label="Location" placeholder="Search location" value={location} options={locationOptions} onChange={setLocation} searchable loading={loadingLookups} />
                <Dropdown label="Tag" placeholder="Choose a tag" value={tag} options={tagOptions} onChange={setTag} searchable loading={loadingLookups} />
                <FormInput label="Title" required placeholder="Enter story title" value={title} onChangeText={setTitle} />
                <FormInput label="Story Content" placeholder="Write your story here..." value={description} onChangeText={setDescription} multiline numberOfLines={8} />
              </View>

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
            onPress={() => handleSubmit('draft')}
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
            {submitting === 'draft' ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Save size={17} color="#fff" />
                <Text className="text-white font-black ml-2">Save Draft</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleSubmit('submit')}
            disabled={!isValid || submitting !== null}
            activeOpacity={0.85}
            style={{
              flex: 1,
              borderRadius: 14,
              backgroundColor: isValid && !submitting ? '#f97316' : '#fed7aa',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              paddingVertical: 13,
              overflow: 'hidden',
              shadowColor: '#f97316',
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
                  backgroundColor: '#ec4899',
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
        </View>
      </SafeAreaView>
    </View>
  );
}