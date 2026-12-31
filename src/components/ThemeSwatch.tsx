import { Pressable, View } from 'react-native';
import { themes } from '../theme/themes';
import type { ThemeId } from '../theme/themes';
import { useTheme } from '../theme/ThemeProvider';
import { AppText } from './ui';

export interface ThemeSwatchProps {
  themeId: ThemeId;
  label: string;
  selected: boolean;
  onPress(): void;
}

export function ThemeSwatch({
  themeId,
  label,
  selected,
  onPress,
}: ThemeSwatchProps) {
  const { tokens } = useTheme();
  const definition = themes[themeId];

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${label} theme`}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: tokens.spacing.sm,
        padding: tokens.spacing.md,
        borderRadius: tokens.radii.md,
        borderWidth: 1,
        borderColor: selected ? definition.accent : tokens.colors.border,
        backgroundColor: selected
          ? definition.surfaceElevated
          : tokens.colors.surfaceMuted,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        accessible={false}
        style={{
          width: 20,
          height: 20,
          borderRadius: tokens.radii.pill,
          backgroundColor: definition.accent,
        }}
      />
      <AppText variant="body">{label}</AppText>
    </Pressable>
  );
}
