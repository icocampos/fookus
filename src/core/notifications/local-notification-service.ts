import * as Notifications from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'
import { Platform } from 'react-native'

const FOCUS_CHANNEL_ID = 'focus-sessions'
const SESSION_DATA_KEY = 'focusSessionId'

export interface FocusNotificationContent {
  readonly title: string
  readonly body: string
}

export interface LocalNotificationService {
  initialize(): Promise<void>
  requestPermission(): Promise<boolean>
  scheduleSessionEnd(
    sessionId: string,
    triggerAtMs: number,
    content: FocusNotificationContent,
  ): Promise<string | null>
  cancelForSession(sessionId: string): Promise<void>
}

export class ExpoLocalNotificationService implements LocalNotificationService {
  public async initialize(): Promise<void> {
    if (Platform.OS === 'web') {
      return
    }

    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    })

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(FOCUS_CHANNEL_ID, {
        name: 'Focus sessions',
        importance: AndroidImportance.HIGH,
        vibrationPattern: [0, 180, 120, 180],
      })
    }
  }

  public async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'web') {
      return false
    }

    const existing = await Notifications.getPermissionsAsync()

    if (existing.granted) {
      return true
    }

    const requested = await Notifications.requestPermissionsAsync()

    return requested.granted
  }

  public async scheduleSessionEnd(
    sessionId: string,
    triggerAtMs: number,
    content: FocusNotificationContent,
  ): Promise<string | null> {
    if (Platform.OS === 'web') {
      return null
    }

    await this.cancelForSession(sessionId)

    if (triggerAtMs <= Date.now()) {
      return null
    }

    const permission = await Notifications.getPermissionsAsync()

    if (!permission.granted) {
      return null
    }

    return Notifications.scheduleNotificationAsync({
      content: {
        ...content,
        data: { [SESSION_DATA_KEY]: sessionId },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(triggerAtMs),
        ...(Platform.OS === 'android' ? { channelId: FOCUS_CHANNEL_ID } : {}),
      },
    })
  }

  public async cancelForSession(sessionId: string): Promise<void> {
    if (Platform.OS === 'web') {
      return
    }

    const scheduled = await Notifications.getAllScheduledNotificationsAsync()
    const matching = scheduled.filter(
      ({ content }) => content.data?.[SESSION_DATA_KEY] === sessionId,
    )

    await Promise.all(
      matching.map(({ identifier }) =>
        Notifications.cancelScheduledNotificationAsync(identifier),
      ),
    )
  }
}

export const localNotificationService = new ExpoLocalNotificationService()
