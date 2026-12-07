import { Text as NativeText } from 'react-native'

import { useTheme } from '@/theme'

import type { SemanticColors } from '@/theme'
import type { ReactNode } from 'react'
import type { TextProps, TextStyle } from 'react-native'

export type TypographyVariant =
  | 'display'
  | 'titleLarge'
  | 'title'
  | 'heading'
  | 'bodyLarge'
  | 'body'
  | 'label'
  | 'caption'
  | 'timer'

export type TextColor = keyof Pick<
  SemanticColors,
  | 'textPrimary'
  | 'textSecondary'
  | 'textMuted'
  | 'textOnPrimary'
  | 'primary'
  | 'secondary'
  | 'break'
  | 'blocker'
  | 'error'
  | 'success'
  | 'warning'
>

export interface TypographyProps extends TextProps {
  readonly children?: ReactNode
  readonly variant?: TypographyVariant
  readonly color?: TextColor
  readonly align?: TextStyle['textAlign']
  readonly tabularNumbers?: boolean
  readonly className?: string
}

export function Typography({
  variant = 'body',
  color = 'textPrimary',
  align,
  tabularNumbers = false,
  allowFontScaling = true,
  style,
  children,
  ...props
}: TypographyProps) {
  const { theme } = useTheme()

  return (
    <NativeText
      allowFontScaling={allowFontScaling}
      style={[
        theme.typography[variant],
        { color: theme.colors[color], textAlign: align },
        tabularNumbers && { fontVariant: ['tabular-nums'] },
        style,
      ]}
      {...props}
    >
      {children}
    </NativeText>
  )
}

export const AppText = Typography
