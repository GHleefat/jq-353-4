import { useState, useEffect } from "react";
import { Check, Copy, Heart, X, ChevronLeft, ChevronRight } from "lucide-react";
import { GalleryItem, modeNameMap } from "@/types";
import { useGalleryStore } from "@/store/useGalleryStore";
import { useArtStore } from "@/store/useArtStore";
import { colorSchemes, backgroundColors } from "@/utils/colorUtils";
import { useNavigate } from "react-router-dom";

interface LightboxProps {
  item: GalleryItem;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function Lightbox({
  item,
  onClose,
  onPrev,
  onNext,
}: LightboxProps) {
  const toggleLike = useGalleryStore((s) => s.toggleLike);
  const loadFromGallery = useArtStore((s) => s.loadFromGallery);
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev();
      if (e.key === "ArrowRight") onNext();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose, onPrev, onNext]);

  const handleCopyParams = () => {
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

  const scheme = colorSchemes[item.colorSchemeIndex];
  const bg = backgroundColors[item.backgroundColorIndex];
  const paramEntries = Object.entries(item.params);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex flex-col lg:flex-row items-start max-w-6xl w-full mx-4 max-h-[90vh] gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-2 -right-2 z-10 p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all"
        >
          <X size={20} />
        </button>

        <button
          onClick={onPrev}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-6 z-10 p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all hidden lg:block"
        >
          <ChevronLeft size={24} />
        </button>

        <button
          onClick={onNext}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-6 z-10 p-2 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/70 hover:text-white hover:bg-white/20 transition-all hidden lg:block"
        >
          <ChevronRight size={24} />
        </button>

        <div className="flex-1 min-w-0 flex items-center justify-center">
          <img
            src={item.image}
            alt={item.title}
            className="max-h-[75vh] max-w-full object-contain rounded-lg shadow-2xl"
          />
        </div>

        <div className="w-full lg:w-72 shrink-0 bg-stone-950/90 backdrop-blur-xl border border-white/10 rounded-xl p-5 space-y-4 overflow-y-auto max-h-[75vh]">
          <h3
            className="text-xl font-light text-white tracking-wide"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            {item.title}
          </h3>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-400/15 text-amber-400 border border-amber-400/20">
              {modeNameMap[item.mode]}
            </span>
            <span className="text-xs text-stone-500">
              {new Date(item.createdAt).toLocaleDateString("zh-CN")}
            </span>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wider">
              配色方案
            </h4>
            <div className="flex gap-1.5">
              {scheme.colors.slice(0, 5).map((c, i) => (
                <div
                  key={i}
                  className="w-6 h-6 rounded-full border border-white/10"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wider">
              背景色
            </h4>
            <div
              className="w-8 h-8 rounded border border-white/10"
              style={{ backgroundColor: bg }}
            />
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-medium text-stone-400 uppercase tracking-wider">
              参数
            </h4>
            <div className="space-y-1">
              {paramEntries.map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between items-center text-xs"
                >
                  <span className="text-stone-500">{key}</span>
                  <span className="font-mono text-amber-400/80">
                    {Number.isInteger(value) ? value : value.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => toggleLike(item.id)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                item.liked
                  ? "bg-rose-500/20 text-rose-400 border border-rose-400/30"
                  : "bg-white/5 text-stone-400 border border-white/10 hover:text-white hover:bg-white/10"
              }`}
            >
              <Heart
                size={16}
                className={`transition-transform duration-300 ${item.liked ? "scale-110" : ""}`}
                fill={item.liked ? "currentColor" : "none"}
              />
              {item.likes}
            </button>

            <button
              onClick={handleCopyParams}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                copied
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-400/30"
                  : "bg-gradient-to-r from-amber-400 to-amber-500 text-stone-900 shadow-lg shadow-amber-500/25 hover:from-amber-300 hover:to-amber-400"
              }`}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "已复制" : "复制参数"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
