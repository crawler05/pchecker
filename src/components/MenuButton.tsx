import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigationDrawer } from '../navigation/NavigationDrawerContext';
import { useTheme } from '../theme/ThemeProvider';

export function MenuButton() {
  const { openDrawer } = useNavigationDrawer();
  const { tokens } = useTheme();

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel="Open navigation menu"
      hitSlop={10}
      onPress={openDrawer}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: tokens.radii.md,
        backgroundColor: tokens.colors.surfaceMuted,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name="menu-outline" size={24} color={tokens.colors.text} />
    </Pressable>
  );
}
