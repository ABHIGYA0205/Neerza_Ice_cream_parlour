import { uploadAPI } from './api';

const MAX_SIDE = 1400;
const SMALL_SIDE = 500;

// Phone photos are often over the 5 MB limit, so shrink them before sending.
async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const longest = Math.max(bitmap.width, bitmap.height);
  const small = longest < SMALL_SIDE;
  if (longest <= MAX_SIDE && file.size < 1024 * 1024) {
    bitmap.close();
    return { file, small };
  }
  const scale = Math.min(1, MAX_SIDE / longest);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  // JPEG has no transparency. Without this, clear areas turn black.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
  return { file: blob ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file, small };
}

/** Uploads a photo. `small` means it is likely to look blurry on the site. */
export async function uploadPhoto(original) {
  let photo = { file: original, small: false };
  try {
    photo = await shrink(original);
  } catch {
    // The browser cannot open this format. Let the server decide.
  }
  const form = new FormData();
  form.append('image', photo.file);
  const { data } = await uploadAPI.single(form);
  return { url: data.url, small: photo.small };
}

export const uploadedMessage = (small) =>
  small ? 'Uploaded, but this photo is small and may look blurry. A bigger one is better.' : 'Photo uploaded';
