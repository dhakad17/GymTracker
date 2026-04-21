/**
 * GymRank Dark Theme Color Palette
 * Consistent design tokens used across the entire app.
 */

export const colors = {
  // Backgrounds
  bg: '#0A0A0F',
  bgCard: '#16161E',
  bgCardAlt: '#1E1E2A',
  bgElevated: '#22223A',
  bgInput: '#1A1A28',

  // Primary accent — vibrant electric blue
  primary: '#6C63FF',
  primaryLight: '#8B83FF',
  primaryDark: '#4F46E5',
  primaryGlow: 'rgba(108, 99, 255, 0.25)',

  // Secondary accent — neon green for success/achievements
  accent: '#00E676',
  accentGlow: 'rgba(0, 230, 118, 0.2)',

  // Text hierarchy
  textPrimary: '#FFFFFF',
  textSecondary: '#A0A0B8',
  textMuted: '#5A5A72',
  textAccent: '#6C63FF',

  // Status colors
  gold: '#FFD700',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
  danger: '#FF4757',
  warning: '#FFA502',

  // Borders & dividers
  border: '#2A2A3C',
  borderLight: '#3A3A4C',

  // Shadows
  shadowColor: 'rgba(0, 0, 0, 0.5)',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.6)',

  // Gradients (start, end)
  gradientPrimary: ['#6C63FF', '#4F46E5'],
  gradientAccent: ['#00E676', '#00C853'],
  gradientCard: ['#1E1E2A', '#16161E'],
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  hero: 34,
};
