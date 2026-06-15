import { Heart } from "lucide-react";
import { GalleryItem, modeNameMap } from "@/types";
import { useGalleryStore } from "@/store/useGalleryStore";

interface GalleryCardProps {
  item: GalleryItem;
  onClick: () => void;
}

export default function GalleryCard({ item, onClick }: GalleryCardProps) {
  const toggleLike = useGalleryStore((s) => s.toggleLike);

  return (
    <div
      className="group relative break-inside-avoid mb-4 rounded-xl overflow-hidden cursor-pointer bg-stone-900/50 border border-white/5 hover:border-amber-400/20 transition-all duration-500"
      onClick={onClick}
    >
      <div className="overflow-hidden">
        <img
          src={item.thumbnail}
          alt={item.title}
          className="w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
        <h3
          className="text-sm font-light text-white truncate"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          {item.title}
        </h3>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-amber-400/70 font-medium">
            {modeNameMap[item.mode]}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(item.id);
            }}
            className={`flex items-center gap-1 text-xs transition-all duration-300 ${
              item.liked ? "text-rose-400" : "text-white/50 hover:text-rose-400"
            }`}
          >
            <Heart
              size={12}
              className={`transition-transform duration-300 ${item.liked ? "scale-110" : ""}`}
              fill={item.liked ? "currentColor" : "none"}
            />
            {item.likes}
          </button>
        </div>
      </div>
    </div>
  );
}
