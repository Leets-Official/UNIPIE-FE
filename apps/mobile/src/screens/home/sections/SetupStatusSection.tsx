import { Button, StyleSheet, Text, View } from 'react-native';

export function SetupStatusSection({
  confirmed,
  onConfirm,
}: {
  confirmed: boolean;
  onConfirm: () => void;
}) {
  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Unipie
      </Text>
      <Text accessibilityLiveRegion="polite">
        {confirmed ? '실행을 확인했어요.' : '앱 개발 환경이 준비됐어요.'}
      </Text>
      <Button title="실행 확인" onPress={onConfirm} />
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
});
