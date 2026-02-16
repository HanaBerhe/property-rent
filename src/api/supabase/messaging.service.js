import { supabase } from './client';

/**
 * Messaging Service
 * Handles direct messaging between users
 */

// ============================================
// CONVERSATION MANAGEMENT
// ============================================

/**
 * Get or create conversation between two users
 */
export const getOrCreateConversation = async (otherUserId, bookingId = null, equipmentId = null) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('get_or_create_conversation', {
      user1_id: user.id,
      user2_id: otherUserId,
      booking_id: bookingId,
      equipment_id: equipmentId,
    });

    if (error) throw error;

    return {
      success: true,
      conversationId: data,
    };
  } catch (error) {
    console.error('Get or create conversation error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get all conversations for current user
 */
export const getConversations = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        participant_1:profiles!conversations_participant_1_id_fkey(
          id, full_name, avatar_url, business_name
        ),
        participant_2:profiles!conversations_participant_2_id_fkey(
          id, full_name, avatar_url, business_name
        ),
        related_booking:bookings(
          id, 
          equipment:equipment(title, category)
        ),
        related_equipment:equipment(id, title, category, images)
      `)
      .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
      .order('last_message_at', { ascending: false, nullsFirst: false });

    if (error) throw error;

    // Get unread counts for each conversation
    const conversationsWithUnread = await Promise.all(
      data.map(async (conversation) => {
        const { data: participantData } = await supabase
          .from('conversation_participants')
          .select('unread_count')
          .eq('conversation_id', conversation.id)
          .eq('user_id', user.id)
          .single();

        // Determine the other participant
        const otherParticipant = conversation.participant_1_id === user.id
          ? conversation.participant_2
          : conversation.participant_1;

        return {
          ...conversation,
          otherParticipant,
          unreadCount: participantData?.unread_count || 0,
        };
      })
    );

    return {
      success: true,
      conversations: conversationsWithUnread,
    };
  } catch (error) {
    console.error('Get conversations error:', error);
    return {
      success: false,
      error: error.message,
      conversations: [],
    };
  }
};

/**
 * Get conversation by ID
 */
export const getConversation = async (conversationId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('conversations')
      .select(`
        *,
        participant_1:profiles!conversations_participant_1_id_fkey(
          id, full_name, avatar_url, business_name, phone
        ),
        participant_2:profiles!conversations_participant_2_id_fkey(
          id, full_name, avatar_url, business_name, phone
        ),
        related_booking:bookings(
          id, 
          start_date,
          end_date,
          status,
          equipment:equipment(title, category, images)
        ),
        related_equipment:equipment(id, title, category, images)
      `)
      .eq('id', conversationId)
      .single();

    if (error) throw error;

    // Determine the other participant
    const otherParticipant = data.participant_1_id === user.id
      ? data.participant_2
      : data.participant_1;

    return {
      success: true,
      conversation: {
        ...data,
        otherParticipant,
      },
    };
  } catch (error) {
    console.error('Get conversation error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Archive conversation
 */
export const archiveConversation = async (conversationId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('conversation_participants')
      .update({ is_archived: true })
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id);

    if (error) throw error;

    return {
      success: true,
      message: 'Conversation archived',
    };
  } catch (error) {
    console.error('Archive conversation error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Mute conversation
 */
export const muteConversation = async (conversationId, isMuted = true) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('conversation_participants')
      .update({ is_muted: isMuted })
      .eq('conversation_id', conversationId)
      .eq('user_id', user.id);

    if (error) throw error;

    return {
      success: true,
      message: isMuted ? 'Conversation muted' : 'Conversation unmuted',
    };
  } catch (error) {
    console.error('Mute conversation error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// MESSAGE MANAGEMENT
// ============================================

/**
 * Send message
 */
export const sendMessage = async (conversationId, messageText, attachmentData = null) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const messageData = {
      conversation_id: conversationId,
      sender_id: user.id,
      message_text: messageText,
      message_type: attachmentData ? attachmentData.type : 'text',
      attachment_url: attachmentData?.url || null,
      attachment_type: attachmentData?.attachmentType || null,
      attachment_name: attachmentData?.name || null,
    };

    const { data, error } = await supabase
      .from('messages')
      .insert([messageData])
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      message: data,
    };
  } catch (error) {
    console.error('Send message error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Get messages for a conversation
 */
export const getMessages = async (conversationId, limit = 50, offset = 0) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(
          id, full_name, avatar_url, business_name
        )
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      success: true,
      messages: data.reverse(), // Reverse to show oldest first
    };
  } catch (error) {
    console.error('Get messages error:', error);
    return {
      success: false,
      error: error.message,
      messages: [],
    };
  }
};

/**
 * Mark messages as read
 */
export const markMessagesAsRead = async (conversationId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('mark_messages_as_read', {
      p_conversation_id: conversationId,
      p_user_id: user.id,
    });

    if (error) throw error;

    return {
      success: true,
      markedCount: data,
    };
  } catch (error) {
    console.error('Mark messages as read error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Delete message (soft delete by updating text)
 */
export const deleteMessage = async (messageId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('messages')
      .update({ 
        message_text: 'This message was deleted',
        message_type: 'system',
      })
      .eq('id', messageId)
      .eq('sender_id', user.id);

    if (error) throw error;

    return {
      success: true,
      message: 'Message deleted',
    };
  } catch (error) {
    console.error('Delete message error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// REAL-TIME SUBSCRIPTIONS
// ============================================

/**
 * Subscribe to new messages in a conversation
 */
export const subscribeToMessages = (conversationId, callback) => {
  const subscription = supabase
    .channel(`messages:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      async (payload) => {
        // Fetch sender details
        const { data: sender } = await supabase
          .from('profiles')
          .select('id, full_name, avatar_url, business_name')
          .eq('id', payload.new.sender_id)
          .single();

        callback({
          ...payload.new,
          sender,
        });
      }
    )
    .subscribe();

  return subscription;
};

/**
 * Subscribe to conversation updates
 */
export const subscribeToConversations = (userId, callback) => {
  const subscription = supabase
    .channel(`conversations:${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'conversations',
        filter: `participant_1_id=eq.${userId}`,
      },
      callback
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'conversations',
        filter: `participant_2_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();

  return subscription;
};

/**
 * Unsubscribe from real-time updates
 */
export const unsubscribe = (subscription) => {
  if (subscription) {
    supabase.removeChannel(subscription);
  }
};

// ============================================
// ATTACHMENT UPLOAD
// ============================================

/**
 * Upload message attachment
 */
export const uploadAttachment = async (file, conversationId) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.id}/${conversationId}/${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('message-attachments')
      .upload(fileName, file);

    if (error) throw error;

    const { data: urlData } = supabase.storage
      .from('message-attachments')
      .getPublicUrl(fileName);

    return {
      success: true,
      url: urlData.publicUrl,
      name: file.name,
      type: file.type.startsWith('image/') ? 'image' : 'file',
      attachmentType: file.type,
    };
  } catch (error) {
    console.error('Upload attachment error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

// ============================================
// STATISTICS
// ============================================

/**
 * Get total unread message count
 */
export const getTotalUnreadCount = async () => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('conversation_participants')
      .select('unread_count')
      .eq('user_id', user.id);

    if (error) throw error;

    const totalUnread = data.reduce((sum, item) => sum + (item.unread_count || 0), 0);

    return {
      success: true,
      totalUnread,
    };
  } catch (error) {
    console.error('Get total unread count error:', error);
    return {
      success: false,
      totalUnread: 0,
    };
  }
};

export default {
  getOrCreateConversation,
  getConversations,
  getConversation,
  archiveConversation,
  muteConversation,
  sendMessage,
  getMessages,
  markMessagesAsRead,
  deleteMessage,
  subscribeToMessages,
  subscribeToConversations,
  unsubscribe,
  uploadAttachment,
  getTotalUnreadCount,
};
