import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { Alert } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { deleteAllHealthData } from '@/db/repository';

export default function Profile() {
  const db = useSQLiteContext();

  const confirmDeleteAll = () =>
    Alert.alert('Delete all data?', 'All headache episodes, blood pressure readings and notes on this device will be removed. This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete everything', style: 'destructive', onPress: () => deleteAllHealthData(db) },
    ]);

  return (
    <Screen>
      <AppText variant="title">Profile</AppText>

      <Card>
        <AppText variant="subtitle">Your data</AppText>
        <AppText>Everything you log (headaches, blood pressure, notes) is stored only on this phone. Nothing is sent to a server.</AppText>
        <Button title="Delete all data" variant="danger" onPress={confirmDeleteAll} />
      </Card>

      <Card>
        <AppText variant="subtitle">About</AppText>
        <AppText>
          Your personal health companion: a simple way to track headaches and blood pressure and share the trends with
          your doctor.
        </AppText>
        <Button title="Privacy Policy & Terms" variant="outline" onPress={() => router.push('/legal')} />
        <AppText variant="caption">Version {Constants.expoConfig?.version ?? '1.0.0'}</AppText>
      </Card>
    </Screen>
  );
}
