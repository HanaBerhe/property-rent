import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { getOrCreateConversation } from '../../api/supabase/messaging.service';

/**
 * Button component to start a conversation with another user
 * Can be used in equipment details, booking screens, etc.
 */
const StartConversationButton = ({ 
  otherUserId, 
  otherUserName,
  bookingId = null,
  equipmentId = null,
  style,
  variant = 'primary', // 'primary', 'secondary', 'icon'
}) => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  const handlePress = async () => {
    if (!otherUserId) {
      Alert.alert('Error', 'User information not available');
      return;
    }

    setLoading(true);

    try {
      const result = await getOrCreateConversation(otherUserId, bookingId, equipmentId);
      
      if (result.success) {
        navigation.navigate('MessagesTab', {
          screen: 'ChatScreen',
          params: {
            conversationId: result.conversationId,
            otherUser: {
              id: otherUserId,
              full_name: otherUserName,
            },
          },
        });
      } else {
        Alert.alert('Error', 'Failed to start conversation');
      }
    } catch (error) {
      console.error('Start conversation error:', error);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'icon') {
    return (
      <TouchableOpacity
        style={[styles.iconButton, style]}
        onPress={handlePress}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#007AFF" />
        ) : (
          <Ionicons name="chatbubble-outline" size={24} color="#007AFF" />
        )}
      </TouchableOpacity>
    );
  }

  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        style={[styles.secondaryButton, style]}
        onPress={handlePress}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#007AFF" />
        ) : (
          <>
            <Ionicons name="chatbubble-outline" size={18} color="#007AFF" />
            <Text style={styles.secondaryButtonText}>Message</Text>
          </>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      style={[styles.primaryButton, style]}
      onPress={handlePress}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#fff" />
      ) : (
        <>
          <Ionicons name="chatbubble-outline" size={18} color="#fff" />
          <Text style={styles.primaryButtonText}>Send Message</Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    gap: 8,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#007AFF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 6,
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default StartConversationButton;
