import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/shared/ui/AppText';

export function SetupStatusSection({
  confirmed,
  onConfirm,
}: {
  confirmed: boolean;
  onConfirm: () => void;
}) {
  return (
    <View style={styles.container}>
      <AppText accessibilityRole="header" style={styles.title}>
        Unipie
      </AppText>
      <AppText accessibilityLiveRegion="polite">
        {confirmed ? '실행을 확인했어요.' : '앱 개발 환경이 준비됐어요.'}
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={onConfirm}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <AppText style={styles.buttonLabel}>실행 확인</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonLabel: {
    color: '#0059b3',
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.7,
  },
});
