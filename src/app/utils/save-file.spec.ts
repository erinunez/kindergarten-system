import { imageFileName } from './save-file';

describe('imageFileName', () => {
  it('removes characters that file names cannot have', () => {
    expect(imageFileName('Art/Craft: "Day 1"?', 2, 'image/png')).toBe('Art Craft Day 1 2.png');
  });

  it('still names the file when nothing of the title is left', () => {
    expect(imageFileName('???', 1, 'image/webp')).toBe('Photo 1.webp');
  });
});
