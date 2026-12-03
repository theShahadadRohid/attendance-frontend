import imageCompression from "browser-image-compression";

const MAX_UPLOAD_SIZE_MB = 3.8;
const MAX_UPLOAD_SIZE_BYTES = 4 * 1024 * 1024;

const SUPPORTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function compressProfilePhoto(file: File): Promise<File> {
  if (!SUPPORTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Please select a JPG, PNG, or WebP image.");
  }

  const compressedFile = await imageCompression(file, {
    maxSizeMB: MAX_UPLOAD_SIZE_MB,
    maxWidthOrHeight: 1024,
    useWebWorker: true,
    fileType: "image/jpeg",
    initialQuality: 0.88,
    maxIteration: 10,
  });

  if (compressedFile.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error(
      "The image could not be compressed below 4 MB. Please choose another image.",
    );
  }

  return new File([compressedFile], `profile-${Date.now()}.jpg`, {
    type: "image/jpeg",
    lastModified: Date.now(),
  });
}
