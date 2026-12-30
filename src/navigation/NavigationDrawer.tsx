import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button } from '../components/ui';
import { useTheme } from '../theme/ThemeProvider';
import { PRIMARY_ROUTES } from './routes';
import type { PrimaryRoute } from './types';

const ANIMATION_DURATION = 220;

export interface NavigationDrawerProps {
  visible: boolean;
  activeRoute: PrimaryRoute;
  onClose: () => void;
  onSelect: (route: PrimaryRoute) => void;
}

export function NavigationDrawer({
  visible,
  activeRoute,
  onClose,
  onSelect,
}: NavigationDrawerProps) {
  const { tokens } = useTheme();
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(320, Math.max(240, width * 0.82));
  const [modalVisible, setModalVisible] = useState(visible);
  const modalVisibleRef = useRef(visible);
  const translateX = useRef(new Animated.Value(-drawerWidth)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    modalVisibleRef.current = modalVisible;
  }, [modalVisible]);

  useEffect(() => {
    if (visible) {
      setModalVisible(true);
      translateX.setValue(-drawerWidth);
      backdropOpacity.setValue(0);
      const animation = Animated.parallel([
        Animated.timing(translateX, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]);
      animation.start();
      return () => animation.stop();
    }

    if (!modalVisibleRef.current) {
      return;
    }
    const animation = Animated.parallel([
      Animated.timing(translateX, {
        toValue: -drawerWidth,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }),
    ]);
    animation.start(({ finished }) => {
      if (finished) {
        setModalVisible(false);
      }
    });
    return () => animation.stop();
  }, [backdropOpacity, drawerWidth, translateX, visible]);

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1 }}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: tokens.colors.overlay,
              opacity: backdropOpacity,
            },
          ]}
        />
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel="Close navigation menu"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel="Navigation menu"
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            width: drawerWidth,
            transform: [{ translateX }],
          }}
        >
          <SafeAreaView
            style={{ flex: 1, backgroundColor: tokens.colors.surface }}
          >
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: tokens.spacing.md,
                padding: tokens.spacing.lg,
                borderBottomWidth: 1,
                borderBottomColor: tokens.colors.border,
              }}
            >
              <AppText
                variant="title"
                accessibilityRole="header"
                accessibilityLabel="Cadence navigation"
              >
                Cadence
              </AppText>
              <Button
                title="Close"
                variant="ghost"
                accessibilityLabel="Close navigation menu"
                onPress={onClose}
              />
            </View>
            <View style={{ paddingVertical: tokens.spacing.md }}>
              {PRIMARY_ROUTES.map((item) => {
                const active = activeRoute === item.key;
                return (
                  <Pressable
                    key={item.key}
                    accessible
                    accessibilityRole="button"
                    accessibilityLabel={item.label}
                    accessibilityState={{ selected: active }}
                    onPress={() => onSelect(item.key)}
                    style={({ pressed }) => [
                      {
                        minHeight: 52,
                        justifyContent: 'center',
                        paddingHorizontal: tokens.spacing.lg,
                        borderLeftWidth: 4,
                        borderLeftColor: active
                          ? tokens.colors.primary
                          : 'transparent',
                        backgroundColor: active
                          ? tokens.colors.surfaceMuted
                          : 'transparent',
                      },
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    <AppText
                      variant="body"
                      color={active ? 'primary' : 'text'}
                      style={{ fontWeight: active ? '600' : '400' }}
                    >
                      {item.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </SafeAreaView>
        </Animated.View>
      </View>
    </Modal>
  );
}
