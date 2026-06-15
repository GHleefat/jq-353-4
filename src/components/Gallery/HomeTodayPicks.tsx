import { useState, useMemo } from "react";
import { Star, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import { useGalleryStore } from "@/store/useGalleryStore";
import { useArtStore } from "@/store/useArtStore";
import { GalleryItem, modeNameMap } from "@/types";
import { useNavigate } from "react-router-dom";

interface ScoredItem extends GalleryItem {
  score: number;
  likeScore: number;
  recencyScore: number;
  jitterScore: number;
}

function computeScoredItems(items: GalleryItem[]): ScoredItem[] {
  return items
    .map((item) => {
      const hoursDiff = (Date.now() - item.createdAt) / (1000 * 60 * 60);
      const recency =
        hoursDiff <= 24 ? 1.0 : hoursDiff <= 48 ? 0.7 : hoursDiff <= 72 ? 0.4 : 0.1;
      const dateSeed = new Date().toDateString();
      let hash = 0;
      for (let i = 0; i < dateSeed.length; i++) {
        hash = ((hash << 5) - hash + dateSeed.charCodeAt(i)) | 0;
      }
      const jitter = ((Math.abs(hash) % 1000) / 1000) * 0.3;
      const likeScore = item.likes * 0.6;
      const recencyScore = recency * 0.4;
      const jitterScore = jitter;
      return {
        ...item,
        score: likeScore + recencyScore + jitter,
        likeScore,
        recencyScore,
        jitterScore,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export default function HomeTodayPicks() {
  const items = useGalleryStore((s) => s.items);
  const [expanded, setExpanded] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const loadFromGallery = useArtStore((s) => s.loadFromGallery);
  const navigate = useNavigate();

  const picks = useMemo(() => computeScoredItems(items), [items]);

  const handleCopy = (item: GalleryItem) => {
    loadFromGallery(
      item.mode,
      item.params,
      item.colorSchemeIndex,
      item.backgroundColorIndex,
    );
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId(null);
      navigate("/");
    }, 600);
  };

  if (picks.length === 0) return null;

  return (
    <div className="fixed bottom-20 left-6 z-20 w-72">
      <div className="bg-stone-950/85 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden shadow-2xl shadow-black/40">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Star size={14} className="text-amber-400 fill-amber-400" />
            <span
              className="text-sm font-light tracking-wider text-white/80"
              style={{ fontFamily: "Cormorant Garamond, serif" }}
            >
              今日推荐
            </span>
            <span className="text-[10px] text-stone-500">
              {picks.length} 作品
            </span>
          </div>
          {expanded ? (
            <ChevronDown size={14} className="text-stone-500" />
          ) : (
            <ChevronUp size={14} className="text-stone-500" />
          )}
        </button>

        {expanded && (
          <div className="border-t border-white/5">
            {picks.map((item, index) => (
              <div
                key={item.id}
                className="flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0"
              >
                <div className="relative shrink-0">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-stone-900 text-[10px] font-bold shadow-md shadow-amber-500/20">
                    {index + 1}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4
                      className="text-sm font-light text-white/90 truncate"
                      style={{ fontFamily: "Cormorant Garamond, serif" }}
                    >
                      {item.title}
                    </h4>
                    <span className="shrink-0 px-1.5 py-0.5 rounded text-[9px] bg-amber-400/15 text-amber-400/80 border border-amber-400/10">
                      {modeNameMap[item.mode]}
                    </span>
                  </div>

                  <div className="mt-1.5 space-y-0.5">
                    <div className="flex items-center gap-1.5 text-[10px] text-stone-500">
                      <span className="w-10">热度</span>
                      <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400/60 rounded-full"
                          style={{
                            width: `${Math.min((item.likeScore / Math.max(item.score, 0.01)) * 100, 100)}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-amber-400/60 w-8 text-right">
                        {item.likeScore.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-stone-500">
                      <span className="w-10">新鲜</span>
                      <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-rose-400/60 rounded-full"
                          style={{
                            width: `${Math.min((item.recencyScore / Math.max(item.score, 0.01)) * 100, 100)}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-rose-400/60 w-8 text-right">
                        {item.recencyScore.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-stone-500">
                      <span className="w-10">随机</span>
                      <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sky-400/60 rounded-full"
                          style={{
                            width: `${Math.min((item.jitterScore / Math.max(item.score, 0.01)) * 100, 100)}%`,
                          }}
                        />
                      </div>
                      <span className="font-mono text-sky-400/60 w-8 text-right">
                        {item.jitterScore.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] font-mono text-stone-400">
                      总分: <span className="text-amber-400">{item.score.toFixed(2)}</span>
                    </span>
                    <button
                      onClick={() => handleCopy(item)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium transition-all duration-300 ${
                        copiedId === item.id
                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/30"
                          : "bg-gradient-to-r from-amber-400/20 to-amber-500/20 text-amber-400 border border-amber-400/20 hover:from-amber-400/30 hover:to-amber-500/30"
                      }`}
                    >
                      {copiedId === item.id ? (
                        <Check size={10} />
                      ) : (
                        <Copy size={10} />
                      )}
                      {copiedId === item.id ? "已复制" : "复制参数"}
                    </button>
                  </div>
                </div>
              </div>
            ))}

            <div className="px-4 py-2.5 bg-white/[0.02]">
              <div className="flex items-center gap-1 text-[9px] text-stone-600">
                <span className="font-mono">Score = Likes×0.6 + Recency×0.4 + Jitter</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center gap-1 text-[9px]">
                  <div className="w-2 h-1.5 rounded-sm bg-amber-400/60" />
                  <span className="text-stone-500">热度</span>
                </div>
                <div className="flex items-center gap-1 text-[9px]">
                  <div className="w-2 h-1.5 rounded-sm bg-rose-400/60" />
                  <span className="text-stone-500">新鲜</span>
                </div>
                <div className="flex items-center gap-1 text-[9px]">
                  <div className="w-2 h-1.5 rounded-sm bg-sky-400/60" />
                  <span className="text-stone-500">随机</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
