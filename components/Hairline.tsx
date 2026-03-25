import { View } from 'react-native';
import { Colors } from '../constants/theme';

export function Hairline({ style }: { style?: any }) {
  return (
    <View style={[{ height: 0.5, backgroundColor: Colors.border.rule, width: '100%' }, style]} />
  );
}
