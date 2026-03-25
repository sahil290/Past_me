import { Tabs, usePathname, useRouter } from 'expo-router';
import { Colors } from '../../constants/theme';
import { View, Text, Pressable, Animated, StyleSheet, Dimensions } from 'react-native';
import { useRef, useEffect } from 'react';

const WIDTH = Dimensions.get('window').width;

const TABS = [
  { key: 'index', href: '/(tabs)', label: 'TODAY', iconActive: '◉', iconInactive: '○' },
  { key: 'progress', href: '/(tabs)/progress', label: 'PROGRESS', iconActive: '▮▮', iconInactive: '▯▯' },
  { key: 'profile', href: '/(tabs)/profile', label: 'PROFILE', iconActive: '◈', iconInactive: '◇' },
];

function TabItem({ tab, focused }: { tab: typeof TABS[0]; focused: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(focused ? 1 : 0.35)).current;
  const router = useRouter();

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: focused ? 1.12 : 1, useNativeDriver: true, tension: 120, friction: 8 }),
      Animated.timing(opacity, { toValue: focused ? 1 : 0.35, duration: 180, useNativeDriver: true }),
    ]).start();
  }, [focused]);

  return (
    <Pressable
      onPress={() => router.push(tab.href as any)}
      style={styles.tabItem}
    >
      <Animated.View style={[styles.tabContent, { transform: [{ scale }], opacity }]}>
        <Text style={[styles.icon, { color: focused ? Colors.text.primary : Colors.text.muted }]}>
          {focused ? tab.iconActive : tab.iconInactive}
        </Text>
        <Text style={[styles.label, { color: focused ? Colors.text.primary : Colors.text.muted }]}>
          {tab.label}
        </Text>
        {focused && <View style={styles.dot} />}
      </Animated.View>
    </Pressable>
  );
}

function CustomTabBar() {
  const pathname = usePathname();

  return (
    <View style={styles.bar}>
      {TABS.map(tab => {
        const focused =
          tab.key === 'index' ? pathname === '/' || pathname === '/index' || pathname === '/(tabs)'
          : pathname.includes(tab.key);
        return <TabItem key={tab.key} tab={tab} focused={focused} />;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    width: WIDTH,
    backgroundColor: Colors.background,
    borderTopWidth: 0.5,
    borderTopColor: Colors.border.rule,
    height: 88,
    paddingBottom: 10,
    paddingTop: 10,
  },
  tabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContent: {
    alignItems: 'center',
  },
  icon: {
    fontSize: 18,
    lineHeight: 22,
  },
  label: {
    fontSize: 9,
    fontWeight: '400',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginTop: 4,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.text.primary,
    marginTop: 5,
  },
});

export default function TabLayout() {
  return (
    <Tabs
      tabBar={() => <CustomTabBar />}
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="progress" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
