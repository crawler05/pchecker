import { Pressable } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { AppText } from './AppText';

export interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected,
  onPress,
  disabled = false,
  style,
}: ChipProps) {
  const { tokens } = useTheme();
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          paddingHorizontal: tokens.spacing.md,
          paddingVertical: tokens.spacing.sm,
          borderRadius: tokens.radii.pill,
          borderWidth: 1,
          borderColor: selected ? tokens.colors.primary : tokens.colors.border,
          backgroundColor: selected
            ? tokens.colors.primary
            : tokens.colors.surfaceMuted,
          opacity: pressed ? 0.75 : disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <AppText
        variant="caption"
        color={selected ? 'primaryText' : 'text'}
        style={{ fontWeight: selected ? '600' : '400' }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
