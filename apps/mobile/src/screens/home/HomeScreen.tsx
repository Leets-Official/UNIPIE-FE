import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SetupStatusSection } from './sections/SetupStatusSection';

export function HomeScreen({
  confirmed,
  onConfirm,
}: {
  confirmed: boolean;
  onConfirm: () => void;
}) {
  return (
    <SafeAreaView style={styles.container}>
      <SetupStatusSection confirmed={confirmed} onConfirm={onConfirm} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
});
