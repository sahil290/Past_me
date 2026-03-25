import { useState } from 'react';
import { View, Text, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors, Typography, Layout } from '../../constants/theme';
import { Hairline } from '../../components/Hairline';

export default function Step2() {
  const { pastGoal } = useLocalSearchParams();
  const [text, setText] = useState('');
  const router = useRouter();

  const handleNext = () => {
    if (text.trim().length === 0) return;
    router.push({ pathname: '/onboarding/step3', params: { pastGoal, currentState: text.trim() } });
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={{ flex: 1, padding: Layout.padding, paddingTop: 80, backgroundColor: Colors.background }}>
        <Text style={Typography.subLabel}>02 / 04</Text>
        <Text style={[Typography.headline, { marginTop: 20 }]}>What are you doing right now?</Text>
        
        <TextInput
          style={[Typography.headline, { marginTop: 40, borderBottomWidth: 0.5, borderBottomColor: Colors.border.rule, paddingBottom: 10 }]}
          placeholder="Currently, I am..."
          placeholderTextColor={Colors.text.muted}
          value={text}
          onChangeText={setText}
          autoFocus
          multiline
        />

        <View style={{ flex: 1 }} />
        <Hairline style={{ marginBottom: 20 }} />
        <Pressable onPress={handleNext} style={{ alignSelf: 'flex-start', paddingBottom: 40 }}>
          <Text style={[Typography.headline, { color: text.trim().length > 0 ? Colors.text.primary : Colors.text.muted }]}>NEXT</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
