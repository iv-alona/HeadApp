import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, StyleSheet, TextInput } from 'react-native';

import { AppText, Button, Screen } from '@/components/ui';
import { Colors, Fonts, Radius } from '@/constants/theme';
import { addNote } from '@/db/repository';
import { formatLongDay, parseDayKey, timestampForDay } from '@/lib/dates';

const MAX_LENGTH = 1000;

/** Quick note (Figma NT1): free text, date & time = now; no headache or BP needed. */
export default function LogNote() {
  const db = useSQLiteContext();
  const forDay = parseDayKey(useLocalSearchParams<{ date?: string }>().date);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await addNote(db, { notedAt: timestampForDay(forDay).toISOString(), text: trimmed });
      router.back();
    } catch (e) {
      Alert.alert('Could not save', String(e));
      setSaving(false);
    }
  };

  return (
    <Screen edges={['left', 'right']}>
      <AppText variant="caption">{forDay ? formatLongDay(forDay) : 'Now'}</AppText>
      <TextInput
        autoFocus
        multiline
        maxLength={MAX_LENGTH}
        placeholder="E.g. slept badly, long day at the screen"
        placeholderTextColor={Colors.textMuted}
        value={text}
        onChangeText={setText}
        style={styles.input}
        accessibilityLabel="Note"
      />
      <Button title="Save" disabled={!text.trim() || saving} onPress={save} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 160,
    textAlignVertical: 'top',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    padding: 14,
    color: Colors.text,
    fontFamily: Fonts.regular,
    fontSize: 16,
  },
});
