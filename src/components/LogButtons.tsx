import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Colors, Radius, Spacing } from '@/constants/theme';

type IconName = keyof typeof Ionicons.glyphMap;

function LogButton({
  title,
  subtitle,
  icon,
  color,
  onPress,
}: {
  title: string;
  subtitle: string;
  icon: IconName;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}: ${subtitle}`}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: color }, pressed && { opacity: 0.9 }]}>
      <View style={styles.iconRow}>
        <Ionicons name={icon} size={28} color={Colors.onPrimary} />
        <Ionicons name="add" size={28} color={Colors.onPrimary} />
      </View>
      <View>
        <AppText variant="subtitle" style={styles.title}>
          {title}
        </AppText>
        <AppText variant="caption" style={{ color: Colors.onPrimary }}>
          {subtitle}
        </AppText>
      </View>
    </Pressable>
  );
}

/** The two log buttons from Home: Headache (plum) and Blood pressure (green). Open the forms directly. */
export function LogButtons({ day }: { day?: string }) {
  const params = day ? { date: day } : undefined;
  return (
    <View style={styles.row}>
      <LogButton
        title="Headache"
        subtitle="Log pain"
        icon="sad-outline"
        color={Colors.plum}
        onPress={() => router.push({ pathname: '/log/headache', params })}
      />
      <LogButton
        title="Blood pressure"
        subtitle="Log a reading"
        icon="heart-outline"
        color={Colors.primary}
        onPress={() => router.push({ pathname: '/log/pressure', params })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.sm },
  button: { flex: 1, minHeight: 124, borderRadius: Radius.xl, padding: Spacing.md, justifyContent: 'space-between' },
  iconRow: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { color: Colors.onPrimary, fontSize: 18 },
});
