import { Pressable } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  accessibilityLabel?: string;
  textColor?: string;
  textStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  accessibilityLabel,
  textColor,
  textStyle,
  style,
}: ButtonProps) {
  const { tokens } = useTheme();
  const backgroundColor =
    variant === 'primary'
      ? tokens.colors.primary
      : variant === 'secondary'
        ? tokens.colors.surfaceMuted
        : 'transparent';
  const borderColor =
    variant === 'danger'
      ? tokens.colors.danger
      : variant === 'secondary'
        ? tokens.colors.border
        : 'transparent';
  const textColorRole =
    variant === 'primary'
      ? 'primaryText'
      : variant === 'danger'
        ? 'danger'
        : variant === 'ghost'
          ? 'primary'
          : 'text';

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 48,
          paddingHorizontal: tokens.spacing.lg,
          paddingVertical: tokens.spacing.md,
          borderRadius: tokens.radii.md,
          borderWidth: 1,
          backgroundColor,
          borderColor,
        },
        pressed && { opacity: 0.75 },
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <AppText
        color={textColorRole}
        style={[
          { fontWeight: '600' },
          textStyle,
          textColor ? { color: textColor } : null,
        ]}
      >
        {title}
      </AppText>
    </Pressable>
  );
}
