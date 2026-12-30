import { Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigationDrawer } from '../navigation/NavigationDrawerContext';

export function MenuButton() {
  const { openDrawer } = useNavigationDrawer();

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
        borderRadius: 12,
        backgroundColor: '#1C1C24',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name="menu-outline" size={24} color="#E8E8F0" />
    </Pressable>
  );
}
