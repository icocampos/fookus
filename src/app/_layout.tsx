import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { AppProvider } from '@/providers/app-provider'
import { useAuthStore } from '@/stores/auth-store'
import { useTheme } from '@/theme'

import '../../global.css'

const RootNavigator = () => {
  const { colorScheme, theme } = useTheme()
  const status = useAuthStore((state) => state.status)

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: theme.colors.background },
          headerShown: false,
        }}
      >
        <Stack.Protected guard={status !== 'authenticated'}>
          <Stack.Screen name="auth/index" />
        </Stack.Protected>
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="auth/update-password" />
      </Stack>
    </>
  )
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <RootNavigator />
      </AppProvider>
    </GestureHandlerRootView>
  )
}
