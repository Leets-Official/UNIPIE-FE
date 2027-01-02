import { StyleSheet, Text } from 'react-native';
import type { TextProps } from 'react-native';

export const appFontFamily = 'Pretendard Variable';

export function AppText({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.text, style]} />;
}

const styles = StyleSheet.create({
  text: { fontFamily: appFontFamily },
});
