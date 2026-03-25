import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/theme';

export function ProgressBar({ current, total }: { current: number; total: number }) {
  const percentage = total > 0 ? (current / total) * 100 : 0;
  
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${percentage}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 1,
    width: '100%',
    backgroundColor: Colors.border.rule,
  },
  fill: {
    height: '100%',
    backgroundColor: Colors.text.primary,
  }
});
