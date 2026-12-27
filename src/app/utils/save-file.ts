const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

/** For example "Finger Painting 2.jpg", without characters that file names cannot have. */
export function imageFileName(title: string, photoNumber: number, type: string): string {
  const name = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim();
  return `${name.slice(0, 100) || 'Photo'} ${photoNumber}${EXTENSIONS[type] ?? ''}`;
}

/** Saves a file to the user's downloads. */
export function saveFile(file: Blob, name: string): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  // Some browsers start reading the file only after click() returns.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}
