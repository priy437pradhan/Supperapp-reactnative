import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
} from 'react-native';
import { ChevronDown, Check, X, Search } from 'lucide-react-native';

interface DropdownOption {
  value: string;
  label: string;
}

interface Props {
  label: string;
  required?: boolean;
  placeholder?: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  searchable?: boolean;
  loading?: boolean;
}

export default function Dropdown({
  label,
  required,
  placeholder = 'Select...',
  value,
  options,
  onChange,
  searchable,
  loading,
}: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selected = options.find((o) => o.value === value);

  const filtered = searchable
    ? options.filter((o) =>
        o.label.toLowerCase().includes(search.toLowerCase())
      )
    : options;

  return (
    <View className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-2">
        {label}
        {required ? <Text className="text-red-500"> *</Text> : null}
      </Text>

      <TouchableOpacity
        onPress={() => setOpen(true)}
        disabled={loading}
        activeOpacity={0.7}
        className="flex-row items-center justify-between border border-gray-300 rounded-lg px-3 py-3 bg-white"
      >
        <Text className={selected ? 'text-gray-900' : 'text-gray-400'}>
          {loading
            ? 'Loading...'
            : selected
            ? selected.label
            : placeholder}
        </Text>
        <ChevronDown size={18} color="#9ca3af" />
      </TouchableOpacity>

      <Modal
        visible={open}
        animationType="slide"
        transparent
        onRequestClose={() => setOpen(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white rounded-t-3xl max-h-[70%]">
            <View className="flex-row items-center justify-between p-4 border-b border-gray-100">
              <Text className="text-lg font-semibold text-gray-900">
                {label}
              </Text>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={22} color="#374151" />
              </TouchableOpacity>
            </View>

            {searchable ? (
              <View className="px-4 py-3 border-b border-gray-100">
                <View className="flex-row items-center border border-gray-200 rounded-lg px-3">
                  <Search size={16} color="#9ca3af" />
                  <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search..."
                    placeholderTextColor="#9ca3af"
                    className="flex-1 py-2 px-2 text-base"
                  />
                </View>
              </View>
            ) : null}

            <FlatList
              data={filtered}
              keyExtractor={(item) => item.value}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text className="text-center text-gray-400 py-8">
                  No options
                </Text>
              }
              renderItem={({ item }) => {
                const isSelected = item.value === value;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                      setSearch('');
                    }}
                    className="flex-row items-center justify-between px-5 py-4 border-b border-gray-50"
                  >
                    <Text
                      className={
                        isSelected
                          ? 'text-orange-600 font-semibold'
                          : 'text-gray-800'
                      }
                    >
                      {item.label}
                    </Text>
                    {isSelected && <Check size={18} color="#f97316" />}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}