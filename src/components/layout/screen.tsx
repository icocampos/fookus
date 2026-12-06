import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useTheme } from '@/theme'

import type { PropsWithChildren } from 'react'
import type { ScrollViewProps, ViewStyle } from 'react-native'
import type { Edge } from 'react-native-safe-area-context'

export interface ScreenProps extends PropsWithChildren {
  readonly scroll?: boolean
  readonly edges?: readonly Edge[]
  readonly contentContainerStyle?: ScrollViewProps['contentContainerStyle']
  readonly style?: ViewStyle
  readonly testID?: string
  readonly className?: string
}

export function Screen({
  scroll = false,
  edges = ['top', 'right', 'bottom', 'left'],
  contentContainerStyle,
  style,
  children,
  testID,
  className,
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
          contentContainerStyle={[
            styles.scrollContent,
            { maxWidth: theme.sizes.contentMaxWidth },
            contentContainerStyle,
          ]}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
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
  safeArea: {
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
