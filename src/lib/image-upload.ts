"use client";

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_IMAGE_EXTS = new Set(["jpg", "jpeg", "png", "webp"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);
const ALLOWED_VIDEO_EXTS = new Set(["mp4", "webm"]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_IMAGE_WIDTH = 1600;

async function resizeImageIfNeeded(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const scale = img.width > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / img.width : 1;
      const targetWidth = Math.round(img.width * scale);
      const targetHeight = Math.round(img.height * scale);

      if (scale === 1 && file.size <= 1.5 * 1024 * 1024) {
        resolve(file);
        return;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const outputMime =
        file.type === "image/png"
          ? "image/png"
          : file.type === "image/webp"
            ? "image/webp"
            : "image/jpeg";

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const resized = new File([blob], file.name, { type: outputMime });
          resolve(resized.size < file.size || scale < 1 ? resized : file);
        },
        outputMime,
        0.75
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read the selected image file."));
    };

    img.src = objectUrl;
  });
}

export async function prepareAndValidateUpload(
  file: File,
  bucket: "project-media" | "workshop-media"
): Promise<File> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mime = file.type.toLowerCase();

  const isImage = ALLOWED_IMAGE_TYPES.has(mime) && ALLOWED_IMAGE_EXTS.has(ext);
  const isVideo =
    bucket === "project-media" &&
    ALLOWED_VIDEO_TYPES.has(mime) &&
    ALLOWED_VIDEO_EXTS.has(ext);

  if (!isImage && !isVideo) {
    throw new Error(
      bucket === "workshop-media"
        ? "Only JPG, PNG, and WebP images are allowed."
        : "Only JPG, PNG, WebP images or MP4/WebM videos are allowed."
    );
  }

  if (isVideo) {
    if (file.size > MAX_VIDEO_BYTES) {
      throw new Error("Video size must be 50 MB or less.");
    }
    return file;
  }

  const processed = await resizeImageIfNeeded(file);
  if (processed.size > MAX_IMAGE_BYTES) {
    throw new Error("Image size must be 5 MB or less even after compression.");
  }
  return processed;
}

export function uploadMediaWithProgress(
  file: File,
  bucket: "project-media" | "workshop-media",
  onProgress: (percent: number) => void
): Promise<{ url: string; thumbnail_url?: string; media_type: "image" | "video" }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          onProgress(100);
          resolve(data);
        } else {
          reject(new Error(data.error || "Upload failed"));
        }
      } catch {
        reject(new Error("Upload failed"));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload"));

    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", bucket);
    xhr.send(formData);
  });
}
