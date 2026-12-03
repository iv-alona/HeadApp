import { Ionicons } from '@expo/vector-icons';
import { router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View, type ColorValue } from 'react-native';

import { Logo } from '@/components/ui';
import { Colors } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const tabIcon =
  (name: IconName) =>
  ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={name} color={color as string} size={size} />;

/** Bottom navigation from Figma: Home, Records, "+", Calendar, Profile. */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: Colors.surface },
        headerTintColor: Colors.text,
        headerTitle: () => <Logo size="small" />,
        headerTitleAlign: 'left',
        tabBarStyle: { backgroundColor: Colors.surface, borderTopWidth: 0, height: 64 },
        tabBarActiveTintColor: Colors.text,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarShowLabel: false,
      }}>
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: tabIcon('home-outline') }} />
      <Tabs.Screen name="records" options={{ title: 'Records', tabBarIcon: tabIcon('document-text-outline') }} />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add record',
          tabBarButton: () => (
            <View style={styles.plusWrap}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add a record"
                onPress={() => router.push('/log')}
                style={({ pressed }) => [styles.plus, pressed && { opacity: 0.85 }]}>
                <Ionicons name="add" size={36} color="#fff" />
              </Pressable>
            </View>
          ),
        }}
      />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar', tabBarIcon: tabIcon('calendar-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon('person-outline') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  plusWrap: { flex: 1, alignItems: 'center' },
  plus: {
    marginTop: -24,
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: Colors.accent,
    borderWidth: 5,
    borderColor: '#3B33B5',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
