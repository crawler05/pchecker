import { Text } from 'react-native';
import type { TextProps, TextStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

type AppTextVariant = 'display' | 'title' | 'headline' | 'body' | 'caption';
type AppTextColor =
  | 'text'
  | 'muted'
  | 'primary'
  | 'primaryText'
  | 'danger'
  | 'warning'
  | 'success';

export interface AppTextProps extends TextProps {
  variant?: AppTextVariant;
  color?: AppTextColor;
}

export function AppText({
  variant = 'body',
  color = 'text',
  style,
  ...props
}: AppTextProps) {
  const { tokens } = useTheme();
  const fontSize = tokens.typography[variant];
  const fontWeight: TextStyle['fontWeight'] =
    variant === 'display' || variant === 'title'
      ? '700'
      : variant === 'headline'
        ? '600'
        : '400';
  const colorValue =
    color === 'muted'
      ? tokens.colors.textMuted
      : color === 'primaryText'
        ? tokens.colors.primaryText
        : tokens.colors[color];

  return (
    <Text
      {...props}
      style={[
        {
          color: colorValue,
          fontSize,
          fontWeight,
          lineHeight: Math.round(fontSize * 1.35),
        },
        style,
      ]}
    />
  );
}
