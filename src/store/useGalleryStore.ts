import { create } from "zustand";
import { GalleryItem, ArtMode } from "@/types";

const STORAGE_KEY = "gallery-items";
const MAX_ITEMS = 50;

function loadItems(): GalleryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveItems(items: GalleryItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    const trimmed = items.slice(0, Math.floor(items.length / 2));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // storage full
    }
  }
}

function computeRecency(createdAt: number): number {
  const hoursDiff = (Date.now() - createdAt) / (1000 * 60 * 60);
  if (hoursDiff <= 24) return 1.0;
  if (hoursDiff <= 48) return 0.7;
  if (hoursDiff <= 72) return 0.4;
  return 0.1;
}

function computeRecommendationScore(item: GalleryItem): number {
  const recency = computeRecency(item.createdAt);
  const dateSeed = new Date().toDateString();
  let hash = 0;
  for (let i = 0; i < dateSeed.length; i++) {
    hash = ((hash << 5) - hash + dateSeed.charCodeAt(i)) | 0;
  }
  const jitter = ((Math.abs(hash) % 1000) / 1000) * 0.3;
  return item.likes * 0.6 + recency * 0.4 + jitter;
}

function updateScores(items: GalleryItem[]): GalleryItem[] {
  return items.map((item) => ({
    ...item,
    recommendationScore: computeRecommendationScore(item),
  }));
}

interface GalleryState {
  items: GalleryItem[];
  addItem: (item: {
    title: string;
    thumbnail: string;
    image: string;
    mode: ArtMode;
    params: Record<string, number>;
    colorSchemeIndex: number;
    backgroundColorIndex: number;
  }) => void;
  toggleLike: (id: string) => void;
  removeItem: (id: string) => void;
  getTodayPicks: () => GalleryItem[];
  getItemById: (id: string) => GalleryItem | undefined;
  refreshScores: () => void;
}

export const useGalleryStore = create<GalleryState>((set, get) => ({
  items: updateScores(loadItems()),

  addItem: (item) => {
    const newItem: GalleryItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      likes: 0,
      liked: false,
      createdAt: Date.now(),
      recommendationScore: 0,
    };
    newItem.recommendationScore = computeRecommendationScore(newItem);

    set((state) => {
      const updated = [newItem, ...state.items];
      const trimmed =
        updated.length > MAX_ITEMS ? updated.slice(0, MAX_ITEMS) : updated;
      saveItems(trimmed);
      return { items: trimmed };
    });
  },

  toggleLike: (id) => {
    set((state) => {
      const updated = state.items.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          liked: !item.liked,
          likes: item.liked ? item.likes - 1 : item.likes + 1,
        };
      });
      saveItems(updated);
      return { items: updated };
    });
  },

  removeItem: (id) => {
    set((state) => {
      const updated = state.items.filter((item) => item.id !== id);
      saveItems(updated);
      return { items: updated };
    });
  },

  getTodayPicks: () => {
    const { items } = get();
    const scored = updateScores(items);
    return scored
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, 3);
  },

  getItemById: (id) => {
    return get().items.find((item) => item.id === id);
  },

  refreshScores: () => {
    set((state) => {
      const updated = updateScores(state.items);
      saveItems(updated);
      return { items: updated };
    });
  },
}));
