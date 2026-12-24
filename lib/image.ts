// ফোনের ছবি ছোট করে (createImageBitmap না চললে <img> দিয়ে; তাও না হলে মূল ফাইল)
async function decode(file: File): Promise<{ src: CanvasImageSource; w: number; h: number }> {
  try {
    const b = await createImageBitmap(file);
    return { src: b, w: b.width, h: b.height };
  } catch {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.src = url;
    await img.decode();
    return { src: img, w: img.naturalWidth, h: img.naturalHeight };
  }
}

export async function shrinkImage(file: File, max: number, type: "image/jpeg" | "image/png" = "image/jpeg", quality = 0.85): Promise<Blob> {
  try {
    const { src, w, h } = await decode(file);
    if (!w || !h) throw new Error("empty");
    const r = Math.min(1, max / Math.max(w, h));
    const c = document.createElement("canvas");
    c.width = Math.round(w * r);
    c.height = Math.round(h * r);
    const ctx = c.getContext("2d")!;
    if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); }
    ctx.drawImage(src, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, type, quality));
    if (blob && blob.size > 0) return blob;
    throw new Error("toBlob");
  } catch {
    // ব্রাউজার ছবিটা খুলতে না পারলে সাধারণ ছবি হলে মূল ফাইলটাই পাঠাই
    if (/^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= 5 * 1024 * 1024) return file;
    throw new Error("unsupported");
  }
}
