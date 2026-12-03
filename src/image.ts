const imageCache = new Map<string, HTMLImageElement>();

export const ALL_IMAGE_SRCS = [
  "./src/assets/item_grass.svg",
  "./src/assets/base_grass.svg",
  "./src/assets/base_black.svg",
  "./src/assets/item/sign_board.svg",
  "./src/assets/human/hero/above.svg",
  "./src/assets/human/hero/below.svg",
  "./src/assets/human/hero/left.svg",
  "./src/assets/human/hero/right.svg",
];

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(src));
    img.src = src;
    imageCache.set(src, img);
  });
}

export function getImage(src: string): HTMLImageElement {
  const img = imageCache.get(src);
  if (img == null) {
    throw new Error(`画像が読み込まれていません: ${src}`);
  }
  return img;
}
