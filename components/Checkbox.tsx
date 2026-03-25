import { View, StyleSheet } from 'react-native';
import { Colors } from '../constants/theme';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export function Checkbox({ checked }: { checked: boolean }) {
  return (
    <View style={[styles.box, checked && styles.checkedBox]}>
      {checked && <FontAwesome name="check" size={10} color={Colors.text.inverted} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: Colors.border.checkbox,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkedBox: {
    backgroundColor: Colors.text.primary,
    borderColor: Colors.text.primary,
  }
});
