import { Check } from 'lucide-react-native'
import { Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '@/theme'

import { Typography } from './typography'

export interface ChoiceOption<T extends string> {
  readonly value: T
  readonly label: string
}

interface ChoiceListProps<T extends string> {
  readonly value: T
  readonly options: readonly ChoiceOption<T>[]
  readonly onValueChange: (value: T) => void
  readonly accessibilityLabel: string
}

export function ChoiceList<T extends string>({
  value,
  options,
  onValueChange,
  accessibilityLabel,
}: ChoiceListProps<T>) {
  const { theme } = useTheme()

  return (
    <View accessibilityLabel={accessibilityLabel} style={styles.list}>
      {options.map((option) => {
        const checked = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => onValueChange(option.value)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: checked
                  ? theme.colors.primarySubtle
                  : theme.colors.surface,
                borderColor: checked
                  ? theme.colors.primary
                  : theme.colors.border,
                borderRadius: theme.radii.md,
                opacity: pressed ? 0.74 : 1,
              },
            ]}
          >
            <View style={styles.rowContent}>
              <View
                style={[
                  styles.checkbox,
                  {
                    backgroundColor: checked
                      ? theme.colors.primary
                      : 'transparent',
                    borderColor: checked
                      ? theme.colors.primary
                      : theme.colors.borderStrong,
                    borderRadius: theme.radii.sm,
                  },
                ]}
              >
                {checked ? (
                  <Check
                    color={theme.colors.textOnPrimary}
                    size={16}
                    strokeWidth={3}
                  />
                ) : null}
              </View>
              <Typography
                numberOfLines={2}
                style={styles.label}
                variant="label"
              >
                {option.label}
              </Typography>
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  checkbox: {
    alignItems: 'center',
    borderWidth: 1.5,
    height: 26,
    justifyContent: 'center',
    width: 26,
  },
  label: { flex: 1 },
  list: { gap: 10 },
  row: {
    borderWidth: 1,
    minHeight: 58,
    overflow: 'hidden',
  },
  rowContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    minHeight: 58,
    paddingHorizontal: 18,
    paddingVertical: 10,
    width: '100%',
  },
})
