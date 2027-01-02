// The same limits as the API.
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** For the `accept` attribute of an `<input type="file">`. */
export const ACCEPTED_IMAGE_TYPES = IMAGE_TYPES.join(',');

/** Why the API would refuse this image, or an empty string if it is fine. */
export function getImageError(file: File): string {
  if (!IMAGE_TYPES.includes(file.type)) {
    return `${file.name} is not a JPG, PNG or WebP image.`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `${file.name} is larger than 5 MB.`;
  }
  return '';
}
