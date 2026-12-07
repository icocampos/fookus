import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useTheme } from '@/theme'

import type { PropsWithChildren, ReactNode } from 'react'
import type { ScrollViewProps, ViewStyle } from 'react-native'
import type { Edge } from 'react-native-safe-area-context'

export interface ScreenProps extends PropsWithChildren {
  readonly scroll?: boolean
  readonly edges?: readonly Edge[]
  readonly contentContainerStyle?: ScrollViewProps['contentContainerStyle']
  readonly style?: ViewStyle
  readonly testID?: string
  readonly className?: string
  readonly footer?: ReactNode
}

export function Screen({
  scroll = false,
  edges = ['top', 'right', 'bottom', 'left'],
  contentContainerStyle,
  style,
  children,
  testID,
  className,
  footer,
}: ScreenProps) {
  const { theme } = useTheme()

  return (
    <SafeAreaView
      edges={edges}
      {...(className ? { className } : {})}
      style={[
        styles.safeArea,
        { backgroundColor: theme.colors.background },
        style,
      ]}
      {...(testID ? { testID } : {})}
    >
      {scroll ? (
        <ScrollView
          alwaysBounceVertical={false}
          automaticallyAdjustContentInsets={false}
          bounces={false}
          contentInsetAdjustmentBehavior="never"
          contentContainerStyle={[
            styles.scrollContent,
            { maxWidth: theme.sizes.contentMaxWidth },
            contentContainerStyle,
          ]}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
          style={styles.scroll}
        >
          {children}
        </ScrollView>
      ) : (
        <View
          style={[
            styles.content,
            { maxWidth: theme.sizes.contentMaxWidth },
            contentContainerStyle,
          ]}
        >
          {children}
        </View>
      )}
      {footer ? (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: theme.colors.background,
              borderTopColor: theme.colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.footerContent,
              { maxWidth: theme.sizes.contentMaxWidth },
            ]}
          >
            {footer}
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    flex: 1,
    paddingHorizontal: 20,
    width: '100%',
  },
  footer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingBottom: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  footerContent: {
    alignSelf: 'center',
    width: '100%',
  },
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    alignSelf: 'center',
    flexGrow: 1,
    paddingBottom: 32,
    paddingHorizontal: 20,
    width: '100%',
  },
})
