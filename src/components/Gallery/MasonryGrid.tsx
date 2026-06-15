import { GalleryItem } from "@/types";
import GalleryCard from "./GalleryCard";

interface MasonryGridProps {
  items: GalleryItem[];
  onItemClick: (item: GalleryItem) => void;
}

export default function MasonryGrid({ items, onItemClick }: MasonryGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-stone-500">
        <p
          className="text-lg"
          style={{ fontFamily: "Cormorant Garamond, serif" }}
        >
          画廊暂无作品
        </p>
        <p className="text-sm mt-2">去创作页发布你的第一幅作品吧</p>
      </div>
    );
  }

  return (
    <div className="columns-2 md:columns-3 lg:columns-4 gap-4 [column-fill:_balance]">
      {items.map((item, index) => (
        <div
          key={item.id}
          className="animate-fadeIn"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <GalleryCard item={item} onClick={() => onItemClick(item)} />
        </div>
      ))}
    </div>
  );
}
