import { colors, fontFamily, fontSize, fontWeight, radius } from '@kiyumoo/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type NavTab = 'home' | 'explore' | 'bag' | 'orders' | 'profile';

interface BottomNavProps {
  active: NavTab;
  onTabPress: (tab: NavTab) => void;
  bagCount?: number;
}

const tabs: { id: NavTab; label: string; icon: string; iconActive: string }[] = [
  { id: 'home',    label: 'Home',    icon: '⌂',  iconActive: '⌂'  },
  { id: 'explore', label: 'Explore', icon: '◎',  iconActive: '◉'  },
  { id: 'bag',     label: 'Bag',     icon: '⊕',  iconActive: '⊕'  },
  { id: 'orders',  label: 'Orders',  icon: '☰',  iconActive: '☰'  },
  { id: 'profile', label: 'Profile', icon: '○',  iconActive: '●'  },
];

export function BottomNav({ active, onTabPress, bagCount }: BottomNavProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 8 }]}>
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onTabPress(tab.id)}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
          >
            <View style={[styles.iconWrap, isActive && styles.iconWrapActive]}>
              <Text style={{ fontSize: 20, color: isActive ? colors.navActive : colors.navInactive }}>
                {isActive ? tab.iconActive : tab.icon}
              </Text>
              {tab.id === 'bag' && bagCount != null && bagCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{bagCount > 9 ? '9+' : bagCount}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.navBg,
    borderTopWidth: 1,
    borderTopColor: colors.borderDefault,
    paddingTop: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  iconWrap: {
    width: 44,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    position: 'relative',
  },
  iconWrapActive: {
    backgroundColor: colors.accentMuted,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 4,
    minWidth: 16,
    height: 16,
    backgroundColor: colors.error,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: fontFamily.body,
    fontSize: 9,
    fontWeight: fontWeight.bold,
    color: '#fff',
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    color: colors.navInactive,
    fontWeight: fontWeight.medium,
  },
  labelActive: {
    color: colors.navActive,
    fontWeight: fontWeight.semibold,
  },
});
