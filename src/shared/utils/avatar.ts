/**
 * Avatar utility functions for consistent avatar rendering across the app
 */

/**
 * Get initials from a full name
 * Returns first letter of first name + first letter of last name
 * Falls back to first letter if only one word
 */
export const getInitials = (name: string): string => {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }
  return name.charAt(0).toUpperCase();
};

/**
 * Generate consistent gradient color based on user ID
 * Same ID will always return the same color
 */
export const getAvatarGradient = (id: string | number): string => {
  const gradients = [
    'from-purple-500 to-pink-500',
    'from-blue-500 to-cyan-500',
    'from-green-500 to-emerald-500',
    'from-orange-500 to-red-500',
    'from-indigo-500 to-purple-500',
    'from-pink-500 to-rose-500',
    'from-teal-500 to-green-500',
    'from-yellow-500 to-orange-500',
  ];
  
  const hash = String(id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return gradients[hash % gradients.length];
};

/**
 * Font size configuration for different avatar sizes
 */
export const avatarFontSizes = {
  xs: 'text-[10px]',
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
  xl: 'text-xl',
  '2xl': 'text-2xl'
} as const;

export type AvatarSize = keyof typeof avatarFontSizes;
