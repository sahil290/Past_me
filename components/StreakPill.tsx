import { View, Text, StyleSheet } from 'react-native';
import { Colors, Typography } from '../constants/theme';

export function StreakPill({ streak }: { streak: number }) {
  return (
    <View style={styles.container}>
      <Text style={Typography.streakPill}>{streak} DAYS</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.backgrounds.pill,
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  }
});
