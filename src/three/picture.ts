import { CanvasTexture, SRGBColorSpace } from "three";

export function texture(canvas: HTMLCanvasElement) {
  const made = new CanvasTexture(canvas);
  made.colorSpace = SRGBColorSpace;
  made.anisotropy = 8;
  return made;
}

/** Takes a picture of a flat phone's screen from the images already on the page, so nothing downloads twice. */
export async function photograph(screen: HTMLElement) {
  const images = [...screen.querySelectorAll("img")];
  await Promise.all(images.map((image) => { image.loading = "eager"; return image.decode().catch(() => {}); }));
  const canvas = document.createElement("canvas");
  canvas.width = 804;
  canvas.height = Math.round((canvas.width * screen.offsetHeight) / screen.offsetWidth);
  const ctx = canvas.getContext("2d")!;
  const scale = canvas.width / screen.offsetWidth;
  for (const image of images) {
    const [w, h] = [image.offsetWidth * scale, image.offsetHeight * scale];
    if (!w || !h || !image.naturalWidth) continue;
    // `object-fit: cover; object-position: top`
    const fit = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const [sw, sh] = [w / fit, h / fit];
    ctx.drawImage(image, (image.naturalWidth - sw) / 2, 0, sw, sh, image.offsetLeft * scale, image.offsetTop * scale, w, h);
  }
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.roundRect(canvas.width * 0.345, canvas.height * 0.017, canvas.width * 0.31, canvas.width * 0.091, 99);
  ctx.fill();
  return texture(canvas);
}
