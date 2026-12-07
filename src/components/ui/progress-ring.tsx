import { useEffect, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'

import { useReducedMotion, useTheme } from '@/theme'

import type { ReactNode } from 'react'

const AnimatedCircle = Animated.createAnimatedComponent(Circle)

export interface ProgressRingProps {
  readonly progress: number
  readonly size?: number
  readonly strokeWidth?: number
  readonly children?: ReactNode
  readonly accessibilityLabel: string
  readonly accessibilityValueText?: string
  readonly color?: string
  readonly trackColor?: string
  readonly className?: string
}

export function ProgressRing({
  progress,
  size = 256,
  strokeWidth = 12,
  children,
  accessibilityLabel,
  accessibilityValueText,
  color,
  trackColor,
  className,
}: ProgressRingProps) {
  const { theme } = useTheme()
  const reducedMotion = useReducedMotion()
  const clampedProgress = Math.min(1, Math.max(0, progress))
  const [animatedProgress] = useState(() => new Animated.Value(clampedProgress))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = animatedProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  })

  useEffect(() => {
    if (reducedMotion) {
      animatedProgress.setValue(clampedProgress)
      return
    }

    const animation = Animated.timing(animatedProgress, {
      toValue: clampedProgress,
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })
    animation.start()

    return () => animation.stop()
  }, [animatedProgress, clampedProgress, reducedMotion])

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clampedProgress * 100),
        ...(accessibilityValueText ? { text: accessibilityValueText } : {}),
      }}
      {...(className ? { className } : {})}
      style={[styles.container, { height: size, width: size }]}
    >
      <Svg height={size} style={styles.ring} width={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          r={radius}
          stroke={trackColor ?? theme.colors.border}
          strokeWidth={strokeWidth}
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          fill="transparent"
          r={radius}
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
          stroke={color ?? theme.colors.primary}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          strokeWidth={strokeWidth}
        />
      </Svg>
      <View pointerEvents="box-none" style={styles.content}>
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  content: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  ring: {
    transform: [{ rotate: '0deg' }],
  },
})
