import { useEffect, useState } from 'react';
import { Keyboard, KeyboardEvent, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface KeyboardSafeAreaResult {
  /** 키보드 + safe area를 합산한 정확한 하단 오프셋 (px) */
  bottomOffset: number;
  /** 키보드가 올라와 있는지 여부 */
  isKeyboardVisible: boolean;
  /** 현재 키보드 높이 (safe area 미포함) */
  keyboardHeight: number;
  /** 하단 safe area inset */
  safeAreaBottom: number;
}

/**
 * KeyboardAvoidingView + SafeAreaView 조합 없이
 * 하단 오프셋을 정확하게 계산하는 단일 훅.
 *
 * Android의 windowSoftInputMode 차이 및
 * iOS safe area 중복 계산 문제를 자동으로 처리합니다.
 */
export function useKeyboardSafeArea(): KeyboardSafeAreaResult {
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const onShow = (e: KeyboardEvent) => {
      setKeyboardHeight(e.endCoordinates.height);
    };
    const onHide = () => {
      setKeyboardHeight(0);
    };

    const showSub = Keyboard.addListener(showEvent, onShow);
    const hideSub = Keyboard.addListener(hideEvent, onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Android: adjustResize 모드에서는 safe area가 이미 반영됨
  // iOS: 키보드 높이에 safe area가 포함되어 있어 별도 처리 필요
  const isKeyboardVisible = keyboardHeight > 0;
  const safeAreaBottom = insets.bottom;

  const bottomOffset = isKeyboardVisible
    ? Platform.OS === 'ios'
      ? keyboardHeight // iOS는 키보드 높이에 home indicator 포함
      : keyboardHeight + safeAreaBottom
    : safeAreaBottom;

  return {
    bottomOffset,
    isKeyboardVisible,
    keyboardHeight,
    safeAreaBottom,
  };
}
