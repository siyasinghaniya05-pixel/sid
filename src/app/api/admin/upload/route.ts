import { NextResponse } from "next/server";
import sharp from "sharp";
import { getAuthenticatedAdmin } from "@/lib/supabase/server";

const ALLOWED_BUCKETS = new Set(["project-media", "workshop-media"]);

const IMAGE_MIME_EXT: Record<string, string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
};

const VIDEO_MIME_EXT: Record<string, string[]> = {
  "video/mp4": ["mp4"],
  "video/webm": ["webm"],
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

function matchesMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;

  if (mime === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  if (mime === "video/mp4") {
    return (
      bytes[4] === 0x66 &&
      bytes[5] === 0x74 &&
      bytes[6] === 0x79 &&
      bytes[7] === 0x70
    );
  }
  if (mime === "video/webm") {
    return (
      bytes[0] === 0x1a &&
      bytes[1] === 0x45 &&
      bytes[2] === 0xdf &&
      bytes[3] === 0xa3
    );
  }

  return false;
}

export async function POST(request: Request) {
  const { supabase, user, isAdmin } = await getAuthenticatedAdmin();
  if (!supabase || !user || !isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucket = String(formData.get("bucket") || "project-media");

    if (!ALLOWED_BUCKETS.has(bucket)) {
      return NextResponse.json({ error: "Invalid storage bucket." }, { status: 400 });
    }

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Please choose a valid file to upload." }, { status: 400 });
    }

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const mime = file.type.toLowerCase();

    const allowedImageExts = IMAGE_MIME_EXT[mime];
    const allowedVideoExts = VIDEO_MIME_EXT[mime];

    const isImage = Boolean(allowedImageExts && allowedImageExts.includes(ext));
    const isVideo = Boolean(
      bucket === "project-media" &&
        allowedVideoExts &&
        allowedVideoExts.includes(ext)
    );

    if (!isImage && !isVideo) {
      return NextResponse.json(
        {
          error:
            bucket === "workshop-media"
              ? "Only JPG, PNG, and WebP images are allowed."
              : "Only JPG, PNG, WebP images or MP4/WebM videos are allowed.",
        },
        { status: 400 }
      );
    }

    if (isImage && file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json(
        { error: "Image file size must be 5 MB or less." },
        { status: 400 }
      );
    }

    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      return NextResponse.json(
        { error: "Video file size must be 50 MB or less." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const headerBytes = new Uint8Array(arrayBuffer.slice(0, 16));
    if (!matchesMagicBytes(headerBytes, mime)) {
      return NextResponse.json(
        { error: "File contents do not match the declared file type." },
        { status: 400 }
      );
    }

    const baseUuid = crypto.randomUUID();

    if (isImage) {
      const inputBuffer = Buffer.from(arrayBuffer);
      const [mainBuffer, thumbBuffer] = await Promise.all([
        sharp(inputBuffer)
          .rotate()
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 75 })
          .toBuffer(),
        sharp(inputBuffer)
          .rotate()
          .resize({ width: 480, withoutEnlargement: true })
          .webp({ quality: 75 })
          .toBuffer(),
      ]);

      const mainPath = `${baseUuid}.webp`;
      const thumbPath = `${baseUuid}-thumb.webp`;

      const [mainUpload, thumbUpload] = await Promise.all([
        supabase.storage.from(bucket).upload(mainPath, mainBuffer, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        }),
        supabase.storage.from(bucket).upload(thumbPath, thumbBuffer, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        }),
      ]);

      if (mainUpload.error) {
        console.error("Supabase storage upload error:", mainUpload.error);
        return NextResponse.json(
          { error: "Upload failed. Please try again." },
          { status: 400 }
        );
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from(bucket).getPublicUrl(mainPath);
      const thumbnailUrl = thumbUpload.error
        ? publicUrl
        : supabase.storage.from(bucket).getPublicUrl(thumbPath).data.publicUrl;

      return NextResponse.json({
        url: publicUrl,
        thumbnail_url: thumbnailUrl,
        media_type: "image",
      });
    }

    // Rename strictly to random UUID; never use user-provided filename
    const canonicalExt = allowedVideoExts![0];
    const storagePath = `${baseUuid}.${canonicalExt}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, arrayBuffer, {
        contentType: mime,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase storage upload error:", uploadError);
      return NextResponse.json(
        { error: "Upload failed. Please try again." },
        { status: 400 }
      );
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(storagePath);

    return NextResponse.json({
      url: publicUrl,
      thumbnail_url: "",
      media_type: "video",
    });
  } catch (err) {
    console.error("Upload handler error:", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
