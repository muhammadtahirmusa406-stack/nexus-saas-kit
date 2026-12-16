"use client";

export async function compressImageForUpload(
  file: File,
  options?: { maxDim?: number; quality?: number; skipBelowBytes?: number }
): Promise<File> {
  const maxDim = options?.maxDim ?? 1400;
  const quality = options?.quality ?? 0.82;
  const skipBelowBytes = options?.skipBelowBytes ?? 450 * 1024;
  if (!file.type.startsWith("image/") || file.size <= skipBelowBytes) return file;

  return new Promise((resolve) => {
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) { height = Math.round((height * maxDim) / width); width = maxDim; }
        else { width = Math.round((width * maxDim) / height); height = maxDim; }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((blob) => {
        if (!blob) return resolve(file);
        resolve(new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg", lastModified: Date.now() }));
      }, "image/jpeg", quality);
    };
    img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

export async function uploadCompressedAsset(
  supabase: { storage: { from: (bucket: string) => { upload: Function; getPublicUrl: Function } } },
  bucket: string,
  folderPath: string,
  file: File
): Promise<{ publicUrl: string; path: string }> {
  const optimized = await compressImageForUpload(file);
  const safeName = `${Date.now()}-${optimized.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const storagePath = `${folderPath.replace(/^\/|\/$/g, "")}/${safeName}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, optimized, { upsert: false, contentType: optimized.type });

  if (error) throw new Error(error.message || "Storage upload failed.");

  const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
  return { publicUrl: data.publicUrl, path: storagePath };
}
