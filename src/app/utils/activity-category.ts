import { ActivityCategory } from '../models/activity';

export interface CategoryStyle {
  icon: string;
  /** Tailwind classes for the small category label. */
  badge: string;
  /** Tailwind classes for the area behind photos, or in place of them. */
  cover: string;
}

const STYLES: Record<ActivityCategory, CategoryStyle> = {
  art: { icon: '🎨', badge: 'bg-pink-100 text-pink-800', cover: 'from-pink-100 to-pink-200' },
  music: { icon: '🎵', badge: 'bg-indigo-100 text-indigo-800', cover: 'from-indigo-100 to-indigo-200' },
  sports: { icon: '⚽', badge: 'bg-green-100 text-green-800', cover: 'from-green-100 to-green-200' },
  learning: { icon: '📚', badge: 'bg-blue-100 text-blue-800', cover: 'from-blue-100 to-blue-200' },
  outdoor: { icon: '🌳', badge: 'bg-yellow-100 text-yellow-900', cover: 'from-yellow-100 to-yellow-200' },
};

export function getCategoryStyle(category: ActivityCategory): CategoryStyle {
  return STYLES[category] ?? STYLES.learning;
}
