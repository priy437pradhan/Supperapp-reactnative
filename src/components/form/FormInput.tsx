import React from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface Props extends TextInputProps {
  label: string;
  required?: boolean;
  error?: string;
}

export default function FormInput({
  label,
  required,
  error,
  multiline,
  ...rest
}: Props) {
  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-2">
        {label}
        {required ? <Text className="text-red-500"> *</Text> : null}
      </Text>
      <TextInput
        placeholderTextColor="#9ca3af"
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'auto'}
        className={`border rounded-lg px-3 py-3 text-base text-gray-900 bg-white ${
          error ? 'border-red-300' : 'border-gray-300'
        } ${multiline ? 'min-h-[120px]' : ''}`}
        {...rest}
      />
      {error ? (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      ) : null}
    </View>
  );
}