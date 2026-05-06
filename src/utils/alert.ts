import { Alert } from 'react-native';

type AlertType = 'success' | 'error' | 'warning' | 'info';

export const showAlert = (
  title: string,
  message: string,
  _type: AlertType = 'info'
) => {
  Alert.alert(title, message, [{ text: 'OK' }]);
};

export const showConfirmation = (
  title: string,
  message: string,
  onConfirm: () => void,
  onCancel?: () => void,
  confirmText = 'Confirm',
  cancelText = 'Cancel'
) =>
  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel', onPress: onCancel },
    { text: confirmText, style: 'destructive', onPress: onConfirm },
  ]);