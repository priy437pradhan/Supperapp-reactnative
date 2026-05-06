import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import {
  X,
  Image as ImageIcon,
  Video,
  Music,
  FileText,
  Camera,
  CheckCircle2,
  Upload,
  AlertCircle,
} from 'lucide-react-native';
import { uploadService } from '@/services/uploadService';

export interface LocalFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
  uploadedKey?: string;
  progress: number;
  status: 'pending' | 'uploading' | 'done' | 'failed';
}

interface Props {
  files: LocalFile[];
  onChange: (files: LocalFile[]) => void;
}

const inferType = (mime: string) => {
  if (mime?.startsWith('image/')) return 'image';
  if (mime?.startsWith('video/')) return 'video';
  if (mime?.startsWith('audio/')) return 'audio';
  return 'document';
};

const FileIcon = ({ mime, size = 32 }: { mime: string; size?: number }) => {
  const t = inferType(mime);
  if (t === 'video') return <Video size={size} color="#8b5cf6" />;
  if (t === 'audio') return <Music size={size} color="#ec4899" />;
  return <FileText size={size} color="#6b7280" />;
};

export default function AttachmentPicker({ files, onChange }: Props) {
  const addFile = (file: LocalFile) => {
    if (files.some((f) => f.name === file.name)) return;
    onChange([...files, file]);
  };

  const removeFile = (index: number) => {
    onChange(files.filter((_, i) => i !== index));
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo library access.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      quality: 0.85,
    });
    if (result.canceled) return;
    result.assets.forEach((asset) => {
      addFile({
        uri: asset.uri,
        name: asset.fileName ?? `media_${Date.now()}.${asset.uri.split('.').pop()}`,
        type:
          asset.mimeType ??
          (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
        size: asset.fileSize,
        progress: 0,
        status: 'pending',
      });
    });
  };

  const pickFromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow camera access.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.85,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    addFile({
      uri: asset.uri,
      name: asset.fileName ?? `camera_${Date.now()}.${asset.uri.split('.').pop()}`,
      type: asset.mimeType ?? 'image/jpeg',
      size: asset.fileSize,
      progress: 0,
      status: 'pending',
    });
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    result.assets.forEach((asset) => {
      addFile({
        uri: asset.uri,
        name: asset.name,
        type: asset.mimeType ?? 'application/octet-stream',
        size: asset.size,
        progress: 0,
        status: 'pending',
      });
    });
  };

  const uploadAll = async () => {
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.status === 'done') continue;

      try {
        onChange(
          files.map((x, idx) =>
            idx === i ? { ...x, status: 'uploading', progress: 0 } : x
          )
        );

        const safeName = f.name.replace(/\s+/g, '_');
        const presigned = await uploadService.getPresignedUrl(safeName, f.type);

        const key = await uploadService.uploadToS3(
          presigned,
          { uri: f.uri, name: safeName, type: f.type },
          (pct) => {
            onChange(
              files.map((x, idx) =>
                idx === i ? { ...x, progress: pct, status: 'uploading' } : x
              )
            );
          }
        );

        onChange(
          files.map((x, idx) =>
            idx === i
              ? { ...x, status: 'done', progress: 100, uploadedKey: key }
              : x
          )
        );
      } catch {
        onChange(
          files.map((x, idx) => (idx === i ? { ...x, status: 'failed' } : x))
        );
      }
    }
  };

  const pendingCount = files.filter((f) => f.status !== 'done').length;
  const doneCount = files.filter((f) => f.status === 'done').length;

  return (
    <View>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-sm font-semibold text-gray-700">
          Attachments {files.length > 0 ? `(${files.length})` : ''}
        </Text>
        {doneCount > 0 && (
          <View className="flex-row items-center bg-green-100 px-2 py-0.5 rounded-full">
            <CheckCircle2 size={12} color="#16a34a" />
            <Text className="text-xs text-green-700 ml-1 font-medium">
              {doneCount} uploaded
            </Text>
          </View>
        )}
      </View>

      {/* Picker action buttons - chunky native-style */}
      <View className="flex-row gap-2 mb-3">
        <PickerButton
          Icon={ImageIcon}
          label="Gallery"
          color="#3b82f6"
          onPress={pickFromLibrary}
        />
        <PickerButton
          Icon={Camera}
          label="Camera"
          color="#8b5cf6"
          onPress={pickFromCamera}
        />
        <PickerButton
          Icon={FileText}
          label="File"
          color="#f59e0b"
          onPress={pickDocument}
        />
      </View>

      {/* File preview tiles - 2-column grid with thumbnails */}
      {files.length > 0 && (
        <View className="flex-row flex-wrap -mx-1 mb-3">
          {files.map((f, idx) => {
            const t = inferType(f.type);
            const isImg = t === 'image';
            return (
              <View key={`${f.name}-${idx}`} className="w-1/2 p-1">
                <View className="bg-white rounded-xl overflow-hidden border border-gray-200">
                  {/* Thumbnail */}
                  <View className="aspect-square bg-gray-100 items-center justify-center">
                    {isImg ? (
                      <Image
                        source={{ uri: f.uri }}
                        className="w-full h-full"
                        resizeMode="cover"
                      />
                    ) : (
                      <FileIcon mime={f.type} size={40} />
                    )}

                    {/* Status badge */}
                    {f.status === 'done' && (
                      <View className="absolute top-1.5 right-1.5 bg-green-500 rounded-full p-1">
                        <CheckCircle2 size={12} color="#fff" />
                      </View>
                    )}
                    {f.status === 'failed' && (
                      <View className="absolute top-1.5 right-1.5 bg-red-500 rounded-full p-1">
                        <AlertCircle size={12} color="#fff" />
                      </View>
                    )}

                    {/* Remove button */}
                    <TouchableOpacity
                      onPress={() => removeFile(idx)}
                      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      className="absolute top-1.5 left-1.5 bg-black/60 rounded-full p-1"
                    >
                      <X size={12} color="#fff" />
                    </TouchableOpacity>
                  </View>

                  {/* Info */}
                  <View className="p-2">
                    <Text
                      className="text-xs font-medium text-gray-800"
                      numberOfLines={1}
                    >
                      {f.name}
                    </Text>

                    {/* Progress bar */}
                    {(f.status === 'uploading' || f.status === 'pending') && (
                      <View className="mt-1.5">
                        <View className="h-1 bg-gray-200 rounded-full overflow-hidden">
                          <View
                            className="h-full bg-orange-500 rounded-full"
                            style={{ width: `${f.progress}%` }}
                          />
                        </View>
                        <Text className="text-[10px] text-gray-500 mt-0.5">
                          {f.status === 'uploading'
                            ? `${f.progress}%`
                            : 'Pending'}
                        </Text>
                      </View>
                    )}

                    {f.status === 'done' && (
                      <Text className="text-[10px] text-green-600 mt-0.5 font-medium">
                        ✓ Uploaded
                      </Text>
                    )}
                    {f.status === 'failed' && (
                      <Text className="text-[10px] text-red-600 mt-0.5 font-medium">
                        ⚠ Failed — tap upload to retry
                      </Text>
                    )}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Upload all button */}
      {pendingCount > 0 && (
        <TouchableOpacity
          onPress={uploadAll}
          className="bg-blue-600 rounded-xl py-3.5 flex-row items-center justify-center"
        >
          <Upload size={18} color="#fff" />
          <Text className="text-white font-semibold ml-2">
            Upload {pendingCount} file{pendingCount > 1 ? 's' : ''}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

function PickerButton({
  Icon,
  label,
  color,
  onPress,
}: {
  Icon: any;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="flex-1 bg-white border border-gray-200 rounded-xl py-3.5 items-center"
    >
      <View
        className="w-10 h-10 rounded-full items-center justify-center mb-1"
        style={{ backgroundColor: color + '20' }}
      >
        <Icon size={20} color={color} />
      </View>
      <Text className="text-xs font-medium text-gray-700">{label}</Text>
    </TouchableOpacity>
  );
}