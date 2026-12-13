import { colors, radius, fontFamily, fontSize, spacing } from '@kiyumoo/tokens';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onFilterPress?: () => void;
}

export function SearchBar({ value, onChangeText, placeholder = 'Search brands, products…', onSubmit, onFilterPress }: SearchBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.inputWrap}>
        <View style={styles.searchIcon}>
          <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: colors.textSecondary }} />
          <View style={{ width: 6, height: 2, backgroundColor: colors.textSecondary, transform: [{ rotate: '45deg' }], marginLeft: -2, marginTop: 2 }} />
        </View>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmit}
          placeholder={placeholder}
          placeholderTextColor={colors.textTertiary}
          returnKeyType="search"
          style={styles.input}
        />
      </View>
      {onFilterPress && (
        <TouchableOpacity onPress={onFilterPress} style={styles.filterBtn} accessibilityLabel="Filter">
          <View style={styles.filterIcon}>
            <View style={styles.filterLine} />
            <View style={[styles.filterLine, { width: 12 }]} />
            <View style={[styles.filterLine, { width: 8 }]} />
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgSurface,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    paddingHorizontal: spacing[4],
    height: 48,
    gap: 10,
  },
  searchIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    color: colors.textPrimary,
    height: 48,
  },
  filterBtn: {
    width: 48,
    height: 48,
    backgroundColor: colors.bgSurface,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIcon: { gap: 3, alignItems: 'center' },
  filterLine: { width: 16, height: 1.5, backgroundColor: colors.textPrimary, borderRadius: 1 },
});
