import { Copy, Check, Heart } from "lucide-react";
import { useState } from "react";
import { GalleryItem, modeNameMap } from "@/types";
import { useGalleryStore } from "@/store/useGalleryStore";
import { useArtStore } from "@/store/useArtStore";
import { useNavigate } from "react-router-dom";
import { colorSchemes, backgroundColors } from "@/utils/colorUtils";

export interface ScoredGalleryItem extends GalleryItem {
  score: number;
  likeScore: number;
  recencyScore: number;
  jitterScore: number;
}

interface TodayPicksProps {
  picks: ScoredGalleryItem[];
  onItemClick: (item: GalleryItem) => void;
}

export default function TodayPicks({ picks, onItemClick }: TodayPicksProps) {
  if (picks.length === 0) return null;

  return (
    <section className="mb-12">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-6 bg-gradient-to-b from-amber-400 to-amber-600 rounded-full" />
        <h2
          className="text-2xl font-light text-white tracking-wider"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          今日推荐
        </h2>
        <span className="text-xs text-stone-500 ml-2">
          基于热度与新鲜度算法
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {picks.map((item, index) => (
          <TodayPickCard
            key={item.id}
            item={item}
            rank={index + 1}
            onClick={() => onItemClick(item)}
          />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono text-stone-500">
            Score = Likes×0.6 + Recency×0.4 + Jitter
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[10px]">
            <div className="w-2.5 h-2 rounded-sm bg-amber-400/60" />
            <span className="text-stone-500">热度权重 0.6</span>
          </div>
          <div className="flex items-center gap-1 text-[10px]">
            <div className="w-2.5 h-2 rounded-sm bg-rose-400/60" />
            <span className="text-stone-500">新鲜权重 0.4</span>
          </div>
          <div className="flex items-center gap-1 text-[10px]">
            <div className="w-2.5 h-2 rounded-sm bg-sky-400/60" />
            <span className="text-stone-500">日变化 0~0.3</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function TodayPickCard({
  item,
  rank,
  onClick,
}: {
  item: ScoredGalleryItem;
  rank: number;
  onClick: () => void;
}) {
  const toggleLike = useGalleryStore((s) => s.toggleLike);
  const loadFromGallery = useArtStore((s) => s.loadFromGallery);
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const scheme = colorSchemes[item.colorSchemeIndex];
  const bg = backgroundColors[item.backgroundColorIndex];

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    loadFromGallery(
      item.mode,
      item.params,
      item.colorSchemeIndex,
      item.backgroundColorIndex,
    );
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      navigate("/");
    }, 600);
  };

  const scoreBarMax = Math.max(item.score, 0.01);

  return (
    <div
      className="group relative rounded-xl overflow-hidden cursor-pointer bg-stone-900/40 border border-white/5 hover:border-amber-400/20 transition-all duration-500"
      onClick={onClick}
    >
      <div className="absolute top-3 left-3 z-10 w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-stone-900 text-xs font-bold shadow-lg shadow-amber-500/30">
        {rank}
      </div>

      <div className="absolute top-3 right-3 z-10 px-2 py-0.5 rounded-full bg-stone-950/80 backdrop-blur-md border border-white/10 text-[10px] font-mono text-amber-400">
        {item.score.toFixed(2)}
      </div>

      <div className="overflow-hidden aspect-[4/3]">
        <img
          src={item.thumbnail}
          alt={item.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <div className="p-4 space-y-3">
        <h3
          className="text-lg font-light text-white tracking-wide"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {item.title}
        </h3>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-400/15 text-amber-400 border border-amber-400/20">
            {modeNameMap[item.mode]}
          </span>
          <div className="flex gap-1">
            {scheme.colors.slice(0, 4).map((c, i) => (
              <div
                key={i}
                className="w-3.5 h-3.5 rounded-full border border-white/10"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div
            className="w-3.5 h-3.5 rounded-full border border-white/10"
            style={{ backgroundColor: bg }}
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-[10px] text-stone-500">
            <span className="w-8 shrink-0">热度</span>
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400/60 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((item.likeScore / scoreBarMax) * 100, 100)}%`,
                }}
              />
            </div>
            <span className="font-mono text-amber-400/60 w-7 text-right">
              {item.likeScore.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-stone-500">
            <span className="w-8 shrink-0">新鲜</span>
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-rose-400/60 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((item.recencyScore / scoreBarMax) * 100, 100)}%`,
                }}
              />
            </div>
            <span className="font-mono text-rose-400/60 w-7 text-right">
              {item.recencyScore.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-stone-500">
            <span className="w-8 shrink-0">随机</span>
            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-400/60 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((item.jitterScore / scoreBarMax) * 100, 100)}%`,
                }}
              />
            </div>
            <span className="font-mono text-sky-400/60 w-7 text-right">
              {item.jitterScore.toFixed(2)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {Object.entries(item.params)
            .slice(0, 4)
            .map(([key, value]) => (
              <span
                key={key}
                className="px-2 py-0.5 rounded text-[10px] bg-white/5 text-stone-400 font-mono"
              >
                {key}: {Number.isInteger(value) ? value : value.toFixed(2)}
              </span>
            ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(item.id);
            }}
            className={`flex items-center gap-1 text-xs transition-all duration-300 ${
              item.liked
                ? "text-rose-400"
                : "text-stone-500 hover:text-rose-400"
            }`}
          >
            <Heart
              size={14}
              className={`transition-transform duration-300 ${item.liked ? "scale-110" : ""}`}
              fill={item.liked ? "currentColor" : "none"}
            />
            {item.likes}
          </button>

          <button
            onClick={handleCopy}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300 ${
              copied
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/30"
                : "bg-gradient-to-r from-amber-400/20 to-amber-500/20 text-amber-400 border border-amber-400/20 hover:from-amber-400/30 hover:to-amber-500/30"
            }`}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "已复制" : "复制参数"}
          </button>
        </div>
      </div>
    </div>
  );
}
