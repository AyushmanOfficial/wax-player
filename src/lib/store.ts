'use client';

import { create } from 'zustand';
import { openDB } from 'idb';
import { parseBlob } from 'music-metadata';

export interface Track {
  id: string;
  title: string;
  artist?: string;
  album?: string;
  file: File;
  url: string;
  pictureUrl?: string;
}

interface WaxPlayerState {
  directoryHandle: FileSystemDirectoryHandle | null;
  tracks: Track[];
  currentIndex: number;
  nowPlaying: Track | null;
  isPlaying: boolean;

  pickDirectory: () => Promise<void>;
  loadTracksFromDirectory: () => Promise<void>;
  restoreDirectory: () => Promise<void>;

  setCurrentIndex: (index: number) => void;
  setNowPlaying: (track: Track) => void;

  play: () => void;
  pause: () => void;
  next: () => void;
  previous: () => void;
  clear: () => void;
}

const DB_NAME = 'wax-player';
const STORE_NAME = 'directory';

async function saveHandle(handle: FileSystemDirectoryHandle) {
  const db = await openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE_NAME);
    },
  });
  await db.put(STORE_NAME, handle, 'directory');
}

async function getSavedHandle(): Promise<FileSystemDirectoryHandle | null> {
  const db = await openDB(DB_NAME, 1, {
    upgrade(db) {
      db.createObjectStore(STORE_NAME);
    },
  });
  return (await db.get(STORE_NAME, 'directory')) || null;
}

async function readMetadata(file: File): Promise<{
  title?: string;
  artist?: string;
  album?: string;
  pictureUrl?: string;
}> {
  try {
    const metadata = await parseBlob(file);
    let pictureUrl: string | undefined;

    const pic = metadata.common.picture?.[0];
    if (pic) {
      const blob = new Blob([new Uint8Array(pic.data).buffer], { type: pic.format });
      pictureUrl = URL.createObjectURL(blob);
    }

    return {
      title: metadata.common.title ?? undefined,
      artist: metadata.common.artist ?? undefined,
      album: metadata.common.album ?? undefined,
      pictureUrl,
    };
  } catch {
    return {};
  }
}

async function ensureReadPermission(handle: FileSystemDirectoryHandle): Promise<boolean> {
  const queryPermission = handle.queryPermission?.bind(handle);
  const requestPermission = handle.requestPermission?.bind(handle);

  let permission: 'granted' | 'denied' | 'prompt' | undefined;

  if (queryPermission) permission = await queryPermission({ mode: 'read' });
  if (permission !== 'granted' && requestPermission) permission = await requestPermission({ mode: 'read' });

  return permission === 'granted';
}

export const useWaxPlayerStore = create<WaxPlayerState>((set, get) => ({
  directoryHandle: null,
  tracks: [],
  currentIndex: 0,
  nowPlaying: null,
  isPlaying: false,

  pickDirectory: async () => {
    if (!('showDirectoryPicker' in window)) {
      alert('File System Access API requires a Chromium browser.');
      return;
    }

    const handle = await (window as any).showDirectoryPicker();
    set({ directoryHandle: handle });
    await saveHandle(handle);
    await get().loadTracksFromDirectory();
  },

  loadTracksFromDirectory: async () => {
    const { directoryHandle, tracks: oldTracks } = get();
    if (!directoryHandle) return;

    oldTracks.forEach(track => {
      URL.revokeObjectURL(track.url);
      if (track.pictureUrl) URL.revokeObjectURL(track.pictureUrl);
    });

    const tracks: Track[] = [];
    for await (const entry of directoryHandle.values()) {
      if (entry.kind === 'file' && /\.(mp3|wav|flac|ogg|m4a)$/i.test(entry.name)) {
        const fileHandle = entry as FileSystemFileHandle;
        const file = await fileHandle.getFile();
        const meta = await readMetadata(file);

        tracks.push({
          id: crypto.randomUUID(),
          title: meta.title ?? file.name.replace(/\.[^/.]+$/, ''),
          artist: meta.artist,
          album: meta.album,
          file,
          url: URL.createObjectURL(file),
          pictureUrl: meta.pictureUrl,
        });
      }
    }

    set({ tracks, currentIndex: 0, nowPlaying: tracks[0] ?? null });
  },

  restoreDirectory: async () => {
    const savedHandle = await getSavedHandle();
    if (!savedHandle) return;

    const granted = await ensureReadPermission(savedHandle);
    if (!granted) return;

    set({ directoryHandle: savedHandle });
    await get().loadTracksFromDirectory();
  },

  setCurrentIndex: index => {
    const { tracks } = get();
    if (!tracks[index]) return;
    set({ currentIndex: index, nowPlaying: tracks[index] });
  },

  setNowPlaying: track => {
    const { tracks } = get();
    const index = tracks.findIndex(t => t.id === track.id);
    if (index === -1) return;
    set({ currentIndex: index, nowPlaying: track, isPlaying: true });
  },

  play: () => set({ isPlaying: true }),
  pause: () => set({ isPlaying: false }),

  next: () => {
    const { currentIndex, tracks } = get();
    const nextIndex = currentIndex + 1;
    if (tracks[nextIndex]) set({ currentIndex: nextIndex, nowPlaying: tracks[nextIndex], isPlaying: true });
  },

  previous: () => {
    const { currentIndex, tracks } = get();
    const prevIndex = currentIndex - 1;
    if (tracks[prevIndex]) set({ currentIndex: prevIndex, nowPlaying: tracks[prevIndex], isPlaying: true });
  },

  clear: () => {
    const { tracks } = get();
    tracks.forEach(track => {
      URL.revokeObjectURL(track.url);
      if (track.pictureUrl) URL.revokeObjectURL(track.pictureUrl);
    });
    set({ directoryHandle: null, tracks: [], currentIndex: 0, nowPlaying: null, isPlaying: false });
  },
}));
