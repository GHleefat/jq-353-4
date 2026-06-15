export type ArtMode = "fractal" | "circles" | "flowfield" | "particles";

export interface ParamConfig {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface ColorScheme {
  name: string;
  colors: string[];
}

export interface GeneratorContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  params: Record<string, number>;
  colors: string[];
  backgroundColor: string;
}

export interface ModeConfig {
  id: ArtMode;
  name: string;
  params: ParamConfig[];
}

export interface GalleryItem {
  id: string;
  title: string;
  thumbnail: string;
  image: string;
  mode: ArtMode;
  params: Record<string, number>;
  colorSchemeIndex: number;
  backgroundColorIndex: number;
  likes: number;
  liked: boolean;
  createdAt: number;
  recommendationScore: number;
}

export const modeNameMap: Record<ArtMode, string> = {
  fractal: "分形树",
  circles: "递归圆",
  flowfield: "流场",
  particles: "随机粒子",
};
