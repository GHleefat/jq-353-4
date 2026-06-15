import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Palette, ArrowLeft } from "lucide-react";
import { useGalleryStore } from "@/store/useGalleryStore";
import { GalleryItem } from "@/types";
import MasonryGrid from "@/components/Gallery/MasonryGrid";
import Lightbox from "@/components/Gallery/Lightbox";
import TodayPicks from "@/components/Gallery/TodayPicks";
import { ScoredGalleryItem } from "@/components/Gallery/TodayPicks";

function computeScoredItems(items: GalleryItem[]): ScoredGalleryItem[] {
  return items
    .map((item) => {
      const hoursDiff = (Date.now() - item.createdAt) / (1000 * 60 * 60);
      const recency =
        hoursDiff <= 24
          ? 1.0
          : hoursDiff <= 48
            ? 0.7
            : hoursDiff <= 72
              ? 0.4
              : 0.1;
      const dateSeed = new Date().toDateString();
      let hash = 0;
      for (let i = 0; i < dateSeed.length; i++) {
        hash = ((hash << 5) - hash + dateSeed.charCodeAt(i)) | 0;
      }
      const jitter = ((Math.abs(hash) % 1000) / 1000) * 0.3;
      const likeScore = item.likes * 0.6;
      const recencyScore = recency * 0.4;
      const jitterScore = jitter;
      const score = likeScore + recencyScore + jitter;
      return { ...item, score, likeScore, recencyScore, jitterScore };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export default function Gallery() {
  const items = useGalleryStore((s) => s.items);
  const navigate = useNavigate();
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const todayPicks = useMemo(() => computeScoredItems(items), [items]);

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => b.createdAt - a.createdAt),
    [items],
  );

  const handleItemClick = (item: GalleryItem) => {
    const idx = sortedItems.findIndex((i) => i.id === item.id);
    setSelectedIndex(idx);
    setSelectedItem(item);
  };

  const handlePrev = () => {
    const newIdx =
      selectedIndex > 0 ? selectedIndex - 1 : sortedItems.length - 1;
    setSelectedIndex(newIdx);
    setSelectedItem(sortedItems[newIdx]);
  };

  const handleNext = () => {
    const newIdx =
      selectedIndex < sortedItems.length - 1 ? selectedIndex + 1 : 0;
    setSelectedIndex(newIdx);
    setSelectedItem(sortedItems[newIdx]);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-white">
      <header className="sticky top-0 z-30 bg-stone-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-full text-stone-500 hover:text-white hover:bg-white/10 transition-all"
            >
              <ArrowLeft size={20} />
            </button>
            <h1
              className="text-2xl font-light tracking-widest text-white/90"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              在线画廊
              <span className="text-amber-400 ml-2 text-sm">Gallery</span>
            </h1>
          </div>

          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-amber-400/20 to-amber-500/20 text-amber-400 border border-amber-400/20 hover:from-amber-400/30 hover:to-amber-500/30 transition-all text-sm font-medium"
          >
            <Palette size={16} />
            去创作
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <TodayPicks picks={todayPicks} onItemClick={handleItemClick} />

        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-6 bg-white/10 rounded-full" />
          <h2
            className="text-xl font-light text-white/70 tracking-wider"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            全部作品
          </h2>
          <span className="text-xs text-stone-600 ml-2">
            共 {items.length} 件
          </span>
        </div>

        <MasonryGrid items={sortedItems} onItemClick={handleItemClick} />
      </main>

      {selectedItem && (
        <Lightbox
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}
    </div>
  );
}
