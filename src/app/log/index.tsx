import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { Colors, Spacing } from '@/constants/theme';

/** Sheet opened by the "+" button: choose what to log. */
export default function NewRecord() {
  return (
    <View style={{ flex: 1, padding: Spacing.md, gap: Spacing.md, backgroundColor: Colors.background }}>
      <AppText variant="subtitle">What would you like to log?</AppText>
      <Button title="Headache" onPress={() => router.replace('/log/headache')} />
      <Button title="Blood pressure" onPress={() => router.replace('/log/pressure')} />
    </View>
  );
}
