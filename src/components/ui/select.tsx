import { Check, ChevronDown, X } from 'lucide-react-native'
import { useState } from 'react'
import { Modal, Pressable, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useTheme } from '@/theme'

import { Typography } from './typography'

import type { ReactNode } from 'react'

export interface SelectOption<T extends string> {
  readonly value: T
  readonly label: string
  readonly description?: string
  readonly icon?: ReactNode
}

export interface SelectProps<T extends string> {
  readonly value: T
  readonly options: readonly SelectOption<T>[]
  readonly onValueChange: (value: T) => void
  readonly label: string
}

export function Select<T extends string>({
  value,
  options,
  onValueChange,
  label,
}: SelectProps<T>) {
  const { theme } = useTheme()
  const [open, setOpen] = useState(false)
  const selected = options.find((option) => option.value === value)

  const choose = (nextValue: T) => {
    onValueChange(nextValue)
    setOpen(false)
  }

  return (
    <>
      <View style={styles.field}>
        <Typography color="textSecondary" variant="label">
          {label}
        </Typography>
        <Pressable
          accessibilityLabel={`${label}: ${selected?.label ?? ''}`}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(true)}
          style={({ pressed }) => [
            styles.trigger,
            {
              backgroundColor: pressed
                ? theme.colors.border
                : theme.colors.surfaceSubtle,
              borderColor: open ? theme.colors.primary : theme.colors.border,
              borderRadius: theme.radii.full,
            },
          ]}
        >
          <View style={styles.triggerRow}>
            {selected?.icon ? (
              <View style={styles.triggerIcon}>{selected.icon}</View>
            ) : null}
            <Typography
              numberOfLines={1}
              style={styles.triggerLabel}
              variant="label"
            >
              {selected?.label}
            </Typography>
            <ChevronDown color={theme.colors.textPrimary} size={20} />
          </View>
        </Pressable>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setOpen(false)}
        transparent
        visible={open}
      >
        <SafeAreaView style={styles.modalRoot}>
          <Pressable
            accessibilityLabel="Close"
            onPress={() => setOpen(false)}
            style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]}
          />
          <View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              {
                backgroundColor: theme.colors.surfaceElevated,
                borderColor: theme.colors.border,
                borderRadius: theme.radii.xl,
              },
              theme.shadows.elevated,
            ]}
          >
            <View
              style={[
                styles.handle,
                { backgroundColor: theme.colors.borderStrong },
              ]}
            />
            <View style={styles.sheetHeader}>
              <Typography variant="heading">{label}</Typography>
              <Pressable
                accessibilityLabel="Close"
                accessibilityRole="button"
                hitSlop={10}
                onPress={() => setOpen(false)}
              >
                <X color={theme.colors.textSecondary} size={22} />
              </Pressable>
            </View>
            <View style={styles.options}>
              {options.map((option) => {
                const checked = option.value === value
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="radio"
                    accessibilityState={{ checked }}
                    onPress={() => choose(option.value)}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        backgroundColor: checked
                          ? theme.colors.primarySubtle
                          : pressed
                            ? theme.colors.surfaceSubtle
                            : 'transparent',
                        borderColor: checked
                          ? theme.colors.primary
                          : theme.colors.border,
                        borderRadius: theme.radii.md,
                      },
                    ]}
                  >
                    <View style={styles.optionRow}>
                      {option.icon ? (
                        <View
                          style={[
                            styles.optionIcon,
                            {
                              backgroundColor: checked
                                ? theme.colors.primarySubtle
                                : theme.colors.surfaceSubtle,
                              borderRadius: theme.radii.sm,
                            },
                          ]}
                        >
                          {option.icon}
                        </View>
                      ) : null}
                      <View style={styles.optionCopy}>
                        <Typography numberOfLines={1} variant="label">
                          {option.label}
                        </Typography>
                        {option.description ? (
                          <Typography
                            color="textSecondary"
                            numberOfLines={2}
                            variant="caption"
                          >
                            {option.description}
                          </Typography>
                        ) : null}
                      </View>
                      {checked ? (
                        <Check
                          color={theme.colors.primary}
                          size={24}
                          strokeWidth={3}
                        />
                      ) : null}
                    </View>
                  </Pressable>
                )
              })}
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  field: { gap: 8 },
  handle: { alignSelf: 'center', borderRadius: 999, height: 4, width: 40 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  option: {
    borderWidth: 1,
    minHeight: 72,
    overflow: 'hidden',
  },
  optionCopy: { flex: 1, gap: 2, minWidth: 0 },
  optionIcon: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  optionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 14,
    minHeight: 72,
    paddingHorizontal: 14,
    paddingVertical: 10,
    width: '100%',
  },
  options: { gap: 8 },
  sheet: {
    borderWidth: 1,
    gap: 18,
    margin: 16,
    paddingBottom: 24,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sheetHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trigger: {
    borderWidth: 1,
    alignSelf: 'flex-start',
    minHeight: 44,
    minWidth: 156,
    overflow: 'hidden',
  },
  triggerIcon: { alignItems: 'center', justifyContent: 'center' },
  triggerLabel: { flex: 1, minWidth: 0 },
  triggerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 16,
    width: '100%',
  },
})
