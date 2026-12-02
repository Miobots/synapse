import type { ReactNode } from 'react'
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { X } from 'lucide-react-native'
import { useDesignTokens } from '../../design-system/DesignSystemProvider'
import { AppText } from './AppText'
import { IconButton } from './Buttons'

interface BottomSheetProps {
  visible: boolean
  title: string
  onClose: () => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function BottomSheet({
  visible,
  title,
  onClose,
  children,
  style,
}: BottomSheetProps) {
  const tokens = useDesignTokens()
  const insets = useSafeAreaInsets()

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          backgroundColor: tokens.colors.overlay,
        }}
      >
        <View
          accessibilityViewIsModal
          style={[
            {
              maxHeight: '91%',
              backgroundColor: tokens.colors.background,
              borderTopLeftRadius: tokens.shape.sheetRadius,
              borderTopRightRadius: tokens.shape.sheetRadius,
              paddingBottom: Math.max(insets.bottom, tokens.spacing.md),
              elevation: tokens.elevation.sheet,
            },
            style,
          ]}
        >
          <View
            accessible={false}
            style={{
              width: tokens.dimensions.sheetHandleWidth,
              height: tokens.dimensions.sheetHandleHeight,
              alignSelf: 'center',
              marginTop: tokens.spacing.sheetHandleTop,
              borderRadius: tokens.shape.sheetHandleRadius,
              backgroundColor: tokens.colors.border,
            }}
          />
          <View
            style={{
              minHeight: tokens.dimensions.touchTarget + tokens.spacing.sm,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: tokens.spacing.md,
              paddingHorizontal: tokens.spacing.sheetHorizontal,
              paddingVertical: tokens.spacing.sheetHeaderVertical,
            }}
          >
            <AppText variant="hero" weight={700} accessibilityRole="header">
              {title}
            </AppText>
            <IconButton
              accessibilityLabel="Close sheet"
              onPress={onClose}
              icon={<X size={tokens.icons.button} color={tokens.colors.text} />}
            />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: tokens.spacing.sheetHorizontal,
              paddingTop: tokens.spacing.sheetContentTop,
              gap: tokens.spacing.md,
            }}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
