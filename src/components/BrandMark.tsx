import { Image } from 'react-native';
import type {
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
} from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeId } from '../theme/themes';

const LOGO_SOURCES: Record<ThemeId, ImageSourcePropType> = {
  rose: require('../../assets/logo-pink.png'),
  lavender: require('../../assets/logo-lavender.png'),
  cocoa: require('../../assets/logo-cocoa.png'),
};

export interface BrandMarkProps {
  size?: number;
  style?: StyleProp<ImageStyle>;
}

export function BrandMark({ size = 160, style }: BrandMarkProps) {
  const { theme } = useTheme();

  return (
    <Image
      accessible
      accessibilityRole="image"
      accessibilityLabel="Cadence logo"
      source={LOGO_SOURCES[theme]}
      resizeMode="contain"
      style={[{ width: size, height: size }, style]}
    />
  );
}

export const AppLogo = BrandMark;
