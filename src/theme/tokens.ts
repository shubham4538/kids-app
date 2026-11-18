/**
 * Design tokens: the single source for every colour, font, size, spacing,
 * radius and shadow in the app. Screens and components read from here and
 * never hard-code these values.
 *
 * React Native has no stylesheets/CSS cascade, so tokens live in TypeScript
 * and are consumed through StyleSheet.create.
 */

const palette = {
  white: "#FFFFFF",
  black: "#000000",

  orange: "#F8A117",
  orangeDark: "#DB8700",
  orangeLight: "#FFE0AF",
  orangeBorder: "#FFB640",

  purple: "#8D56EB",
  purpleDark: "#7043C5",
  purpleSoft: "#F1EAFE",
  purpleTint: "#F8F5FF",
  purpleLight: "#EFE6FF",
  purpleBorder: "#C5A6FF",
  purpleOutline: "#E8DEFA",
  purpleMuted: "#D8C9FF",

  green: "#58CC02",
  greenDark: "#46A302",
  greenSoft: "#E9FAD9",

  red: "#E54848",
  redSoft: "#FFF5F5",
  redBorder: "#FBD5D5",

  amber: "#FF9F0A",
  amberSoft: "#FFF4E5",
  blue: "#1CB0F6",
  blueSoft: "#E6F6FE",
  sky: "#22B8F0",
  pink: "#FF496C",
  teal: "#35C9C3",
  tealSoft: "#E3F7F6",
  lime: "#7AC70C",
  limeSoft: "#EEF9E0",

  maroon: "#4D1919",
  maroonSoft: "#CD9797",
  maroonBorder: "#7B2E2E",
  maroonDark: "#3C1111",
  rose: "#FF5C8A",
  tangerine: "#FF6B35",
  yellow: "#FFDA45",
  limeBright: "#B5E550",
  lavender: "#A879FF",
  emerald: "#35A66F",
  gray120: "#EAEAEA",

  // Supporting shades used by the tab screens (leaderboard, rewards, shop)
  slate600: "#4B5563",
  violet: "#7C3AED",
  violetBright: "#5900FF",
  orchid: "#CE82FF",
  purpleMist: "#D8C2FF",
  purpleHaze: "#E1D1FF",
  purpleFog: "#E6D9FF",
  purpleBlush: "#EDE4FF",
  purpleWhisper: "#F5EEFF",
  purpleSnow: "#F7F1FF",
  purpleIce: "#F7F3FF",
  purpleLace: "#F8F4FF",
  skySoft: "#DDF4FF",
  iceSoft: "#F3F8FB",
  greenMist: "#ECFBE5",
  orangeBright: "#FF9600",
  orangeMist: "#FFF0E5",
  orangeCream: "#FFF8EF",
  peach: "#FFD7A3",
  apricot: "#FFE0A6",
  gold: "#FFB800",
  goldSoft: "#FFF2BA",
  goldMist: "#FFF7D6",
  goldCream: "#FFF7DA",
  cream: "#FFF8E6",
  silver: "#B9BDC5",
  silverLight: "#BFC3C9",
  bronze: "#CD7F32",
  bronzeSoft: "#FFE6D2",
  gray400: "#AFAFAF",
  gray250: "#DEDEDE",
  gray110: "#ECECEC",
  gray75: "#F0F1F3",
  gray25: "#F9FAFB",
  ink900: "#1F2937",
  ink800: "#242424",
  ink700: "#4B4B4B",
  ink600: "#5A5A5A",
  ink500: "#6B7280",
  ink400: "#777777",
  ink300: "#9CA3AF",
  gray300: "#D0D0D0",
  gray200: "#E5E5E5",
  gray150: "#E5E7EB",
  gray100: "#EEEEEE",
  gray50: "#F3F4F6",
  paper: "#FAFAFA",
} as const;

export const colors = {
  ...palette,

  // Semantic roles
  background: palette.white,
  surface: palette.white,
  surfaceMuted: palette.paper,
  text: palette.ink900,
  textBrand: palette.maroon,
  textMuted: palette.ink500,
  textSubtle: palette.ink400,
  textOnColor: palette.white,
  overlay: "rgba(0, 0, 0, 0.4)", // dimmed backdrop behind pop-ups
  border: palette.gray100,
  borderStrong: palette.gray200,
  disabled: palette.gray200,
  disabledBorder: palette.gray300,

  primary: palette.orange,
  primaryDark: palette.orangeDark,
  accent: palette.purple,
  accentDark: palette.purpleDark,
  accentSoft: palette.purpleSoft,
  success: palette.green,
  successDark: palette.greenDark,
  successSoft: palette.greenSoft,
  danger: palette.red,
  dangerSoft: palette.redSoft,
  dangerBorder: palette.redBorder,

  // Wallet
  streak: palette.amber,
  gems: palette.sky,
  stars: palette.gold,
  xp: palette.purple,
} as const;

// Badge tiers (badges.tier) and leaderboard podium places
export const tierColors = {
  bronze: { main: palette.bronze, soft: palette.bronzeSoft },
  silver: { main: palette.silver, soft: palette.gray75 },
  gold: { main: palette.gold, soft: palette.goldMist },
  platinum: { main: palette.violet, soft: palette.purpleSoft },
} as const;

// Subject colour pairs, referenced by `subjects.color_key` in the database
export const subjectColors = {
  math: { main: palette.blue, soft: palette.blueSoft },
  english: { main: palette.purple, soft: palette.purpleSoft },
  evs: { main: palette.lime, soft: palette.limeSoft },
  science: { main: palette.teal, soft: palette.tealSoft },
  gk: { main: palette.amber, soft: palette.amberSoft },
} as const;

export type SubjectColorKey = keyof typeof subjectColors;

export const subjectColor = (key: string) =>
  subjectColors[key as SubjectColorKey] ?? {
    main: palette.purple,
    soft: palette.purpleSoft,
  };

export const fonts = {
  light: "QuicksandLight",
  regular: "QuicksandRegular",
  medium: "QuicksandMedium",
  semibold: "QuicksandSemibold",
  bold: "QuicksandBold",
} as const;

export const fontSizes = {
  xs: 11,
  sm: 13,
  md: 15,
  base: 16,
  lg: 17,
  xl: 19,
  "2xl": 22,
  "3xl": 26,
  "4xl": 30,
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 18,
  "2xl": 22,
  "3xl": 28,
  "4xl": 40,
} as const;

export const radii = {
  sm: 10,
  md: 12,
  lg: 14,
  xl: 16,
  "2xl": 18,
  "3xl": 24,
  "4xl": 28,
  pill: 999,
} as const;

export const borders = {
  hairline: 1,
  thin: 2,
  // The raised "3D" bottom edge used on buttons and options
  raised: 4,
  raisedHeavy: 5,
} as const;

export const sizes = {
  control: 54,
  button: 58,
  option: 60,
  chip: 44,
  iconTile: 42,
  avatarSm: 42,
  avatarMd: 64,
  avatarLg: 84,
  avatarXl: 110,
  tabBar: 80,
} as const;

export const shadows = {
  card: {
    shadowColor: palette.black,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
} as const;

export const theme = {
  colors,
  subjectColors,
  fonts,
  fontSizes,
  spacing,
  radii,
  borders,
  sizes,
  shadows,
};

export type Theme = typeof theme;
