import { Pressable, StyleSheet, View } from 'react-native'

import { useTheme } from '@/theme'

import { Typography } from './typography'

import type { PressableProps } from 'react-native'

export interface SegmentedControlOption<T extends string> {
  readonly value: T
  readonly label: string
  readonly accessibilityLabel?: string
  readonly disabled?: boolean
}

export interface SegmentedControlProps<T extends string> {
  readonly value: T
  readonly options: readonly SegmentedControlOption<T>[]
  readonly onValueChange: (value: T) => void
  readonly accessibilityLabel: string
  readonly testID?: string
  readonly className?: string
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onValueChange,
  accessibilityLabel,
  testID,
  className,
}: SegmentedControlProps<T>) {
  const { theme } = useTheme()

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radiogroup"
      {...(className ? { className } : {})}
      style={[
        styles.container,
        {
          backgroundColor: theme.colors.surfaceSubtle,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
        },
      ]}
      {...(testID ? { testID } : {})}
    >
      {options.map((option) => {
        const selected = option.value === value

        return (
          <Segment
            key={option.value}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            disabled={option.disabled}
            label={option.label}
            onPress={() => onValueChange(option.value)}
            selected={selected}
          />
        )
      })}
    </View>
  )
}

interface SegmentProps extends Pick<PressableProps, 'disabled' | 'onPress'> {
  readonly label: string
  readonly accessibilityLabel: string
  readonly selected: boolean
}

function Segment({
  label,
  accessibilityLabel,
  selected,
  disabled,
  onPress,
}: SegmentProps) {
  const { theme } = useTheme()

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.segment,
        {
          backgroundColor: selected
            ? theme.colors.surfaceElevated
            : 'transparent',
          borderColor: selected ? theme.colors.borderStrong : 'transparent',
          borderRadius: theme.radii.sm,
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
        selected && theme.shadows.subtle,
      ]}
    >
      <Typography
        align="center"
        color={selected ? 'textPrimary' : 'textSecondary'}
        numberOfLines={2}
        variant="label"
      >
        {label}
      </Typography>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'stretch',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
  },
  segment: {
    alignItems: 'center',
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
})
