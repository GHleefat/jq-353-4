import { useState, useRef, useEffect } from "react";
import { X, Upload } from "lucide-react";
import { useGalleryStore } from "@/store/useGalleryStore";
import { useArtStore } from "@/store/useArtStore";
import { colorSchemes } from "@/utils/colorUtils";

interface PublishDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function PublishDialog({ open, onClose }: PublishDialogProps) {
  const [title, setTitle] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [fullImage, setFullImage] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const addItem = useGalleryStore((s) => s.addItem);
  const mode = useArtStore((s) => s.mode);
  const params = useArtStore((s) => s.params);
  const colorSchemeIndex = useArtStore((s) => s.colorSchemeIndex);
  const backgroundColorIndex = useArtStore((s) => s.backgroundColorIndex);

  useEffect(() => {
    if (open) {
      setTitle("");
      captureCanvas();
      setTimeout(() => titleRef.current?.focus(), 100);
    }
  }, [open]);

  const captureCanvas = () => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;

    const fullDataUrl = canvas.toDataURL("image/png");
    setFullImage(fullDataUrl);

    const thumbWidth = 400;
    const ratio = canvas.height / canvas.width;
    const offscreen = document.createElement("canvas");
    offscreen.width = thumbWidth;
    offscreen.height = Math.round(thumbWidth * ratio);
    const ctx = offscreen.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(canvas, 0, 0, offscreen.width, offscreen.height);
    setPreview(offscreen.toDataURL("image/jpeg", 0.7));
  };

  const handlePublish = () => {
    if (!title.trim() || !preview || !fullImage) return;

    addItem({
      title: title.trim(),
      thumbnail: preview,
      image: fullImage,
      mode,
      params: { ...params },
      colorSchemeIndex,
      backgroundColorIndex,
    });

    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md mx-4 bg-stone-950/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-stone-500 hover:text-white hover:bg-white/10 transition-all"
        >
          <X size={18} />
        </button>

        <div className="p-6 space-y-5">
          <h2
            className="text-xl font-light text-white tracking-wider"
            style={{ fontFamily: "Cormorant Garamond, serif" }}
          >
            发布到画廊
          </h2>

          <div>
            <label className="block text-xs text-stone-400 mb-1.5 font-medium">
              作品标题
            </label>
            <input
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="为你的作品起个名字…"
              className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white text-sm placeholder:text-stone-600 focus:outline-none focus:border-amber-400/40 focus:ring-1 focus:ring-amber-400/20 transition-all"
              onKeyDown={(e) => {
                if (e.key === "Enter") handlePublish();
              }}
            />
          </div>

          {preview && (
            <div className="space-y-1.5">
              <label className="block text-xs text-stone-400 font-medium">
                缩略图预览
              </label>
              <div className="relative rounded-lg overflow-hidden border border-white/10 bg-stone-900">
                <img
                  src={preview}
                  alt="preview"
                  className="w-full object-cover max-h-48"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
              </div>
            </div>
          )}

          <div className="flex gap-2 text-xs text-stone-500">
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5">
              {mode === "fractal"
                ? "分形树"
                : mode === "circles"
                  ? "递归圆"
                  : mode === "flowfield"
                    ? "流场"
                    : "随机粒子"}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5">
              配色: {colorSchemes[colorSchemeIndex].name}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/5 border border-white/5">
              {Object.keys(params).length} 个参数
            </span>
          </div>

          <button
            onClick={handlePublish}
            disabled={!title.trim()}
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
              title.trim()
                ? "bg-gradient-to-r from-amber-400 to-amber-500 text-stone-900 shadow-lg shadow-amber-500/25 hover:from-amber-300 hover:to-amber-400"
                : "bg-white/5 text-stone-600 cursor-not-allowed"
            }`}
          >
            <Upload size={16} />
            发布作品
          </button>
        </div>
      </div>
    </div>
  );
}
