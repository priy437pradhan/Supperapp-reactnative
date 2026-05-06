import { useState, useRef, useCallback } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { Alert } from 'react-native';
import { uploadService } from '@/services/uploadService';

export type DownloadStatus =
  | 'queued'
  | 'downloading'
  | 'completed'
  | 'failed'
  | 'canceled';

export interface DownloadItem {
  progress: number;
  status: DownloadStatus;
  localUri?: string;
  error?: string;
}

const MAX_PARALLEL = 1;

export function useDownloadManager() {
  const [downloads, setDownloads] = useState<Record<string, DownloadItem>>({});
  const [activeCount, setActiveCount] = useState(0);
  const queueRef = useRef<string[]>([]);
  const activeRef = useRef<Set<string>>(new Set());
  const pendingRef = useRef<Map<string, FileSystem.DownloadResumable>>(new Map());

  const update = useCallback((path: string, patch: Partial<DownloadItem>) => {
    setDownloads((prev) => ({
      ...prev,
      [path]: { ...(prev[path] || { progress: 0, status: 'queued' }), ...patch },
    }));
  }, []);

  const startOne = useCallback(
    async (path: string) => {
      if (activeRef.current.has(path)) return;
      activeRef.current.add(path);
      setActiveCount(activeRef.current.size);

      try {
        const url = await uploadService.getDownloadUrl(path);
        const fileName = path.split('/').pop()?.split('?')[0] || 'file';
        const localUri = `${FileSystem.documentDirectory}${fileName}`;

        update(path, { status: 'downloading', progress: 0 });

        const resumable = FileSystem.createDownloadResumable(
          url,
          localUri,
          {},
          (progress) => {
            const pct = Math.round(
              (progress.totalBytesWritten / Math.max(1, progress.totalBytesExpectedToWrite)) * 100
            );
            update(path, { progress: pct });
          }
        );

        pendingRef.current.set(path, resumable);
        const result = await resumable.downloadAsync();

        if (result?.uri) {
          // Save to device's media library if image/video, else share sheet
          const isMedia = /\.(jpg|jpeg|png|gif|mp4|mov|avi|webp)$/i.test(fileName);

          if (isMedia) {
            try {
              const perm = await MediaLibrary.requestPermissionsAsync();
              if (perm.granted) {
                await MediaLibrary.saveToLibraryAsync(result.uri);
              }
            } catch (e) {
              // ignore — file still in app cache
            }
          }

          update(path, { status: 'completed', progress: 100, localUri: result.uri });
        } else {
          update(path, { status: 'failed', error: 'No URI returned' });
        }
      } catch (e: any) {
        if (e?.message?.includes('canceled')) {
          update(path, { status: 'canceled' });
        } else {
          update(path, { status: 'failed', error: e?.message || 'Download failed' });
        }
      } finally {
        activeRef.current.delete(path);
        pendingRef.current.delete(path);
        setActiveCount(activeRef.current.size);
        processQueue();
      }
    },
    [update]
  );

  const processQueue = useCallback(() => {
    while (
      activeRef.current.size < MAX_PARALLEL &&
      queueRef.current.length > 0
    ) {
      const next = queueRef.current.shift()!;
      if (!activeRef.current.has(next)) {
        startOne(next);
      }
    }
  }, [startOne]);

  const downloadAll = useCallback(
    (paths: string[]) => {
      const unique = [...new Set(paths)];
      const initial: Record<string, DownloadItem> = {};
      unique.forEach((p) => {
        initial[p] = { progress: 0, status: 'queued' };
      });
      setDownloads(initial);
      activeRef.current.clear();
      queueRef.current = [...unique];
      processQueue();
    },
    [processQueue]
  );

  const downloadOne = useCallback(
    (path: string) => {
      if (activeRef.current.has(path)) return;
      update(path, { status: 'queued', progress: 0 });
      if (!queueRef.current.includes(path)) queueRef.current.push(path);
      processQueue();
    },
    [processQueue, update]
  );

  const cancel = useCallback(async (path: string) => {
    const r = pendingRef.current.get(path);
    if (r) {
      try {
        await r.cancelAsync();
      } catch {}
    }
  }, []);

  const retry = useCallback(
    (path: string) => {
      update(path, { status: 'queued', progress: 0 });
      if (!queueRef.current.includes(path)) queueRef.current.push(path);
      processQueue();
    },
    [processQueue, update]
  );

  const shareFile = useCallback(async (path: string) => {
    const item = downloads[path];
    if (!item?.localUri) {
      Alert.alert('Not downloaded', 'Download this file first.');
      return;
    }
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Not supported', 'Sharing is not available on this device.');
      return;
    }
    await Sharing.shareAsync(item.localUri);
  }, [downloads]);

  const reset = useCallback(() => {
    setDownloads({});
    activeRef.current.clear();
    queueRef.current = [];
    pendingRef.current.clear();
    setActiveCount(0);
  }, []);

  return {
    downloads,
    activeCount,
    isDownloading: activeCount > 0,
    downloadAll,
    downloadOne,
    cancel,
    retry,
    shareFile,
    reset,
  };
}

export default useDownloadManager;