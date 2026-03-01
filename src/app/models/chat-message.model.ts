export type ChatSenderRole = 'student' | 'instructor';

export interface ChatMessage {
  id: string;
  studentId: number;
  instructorId: number;
  senderId: number;
  senderRole: ChatSenderRole;
  message: string;
  timestamp: string;
}

export interface ChatConversationPreview {
  studentId: number;
  lastMessage: string;
  lastTimestamp: string;
}
