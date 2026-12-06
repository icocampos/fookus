import { StyleSheet, View } from 'react-native'

import { Card } from '@/components/ui/card'
import { Typography } from '@/components/ui/typography'

import type { ReactNode } from 'react'

export interface StatCardProps {
  readonly label: string
  readonly value: string
  readonly helperText?: string
  readonly icon?: ReactNode
  readonly className?: string
}

export function StatCard({
  label,
  value,
  helperText,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card {...(className ? { className } : {})} style={styles.card}>
      <View style={styles.header}>
        <Typography color="textSecondary" variant="caption">
          {label}
        </Typography>
        {icon}
      </View>
      <Typography tabularNumbers variant="title">
        {value}
      </Typography>
      {helperText ? (
        <Typography color="textMuted" variant="caption">
          {helperText}
        </Typography>
      ) : null}
    </Card>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 6,
    minWidth: 144,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
})
