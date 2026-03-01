import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, map } from 'rxjs';
import { ChatConversationPreview, ChatMessage, ChatSenderRole } from '../models/chat-message.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private readonly storageKey = 'edusmart_chat_messages';
  private readonly messagesSubject = new BehaviorSubject<ChatMessage[]>(this.loadMessages());

  getConversation(studentId: number, instructorId: number): Observable<ChatMessage[]> {
    return this.messagesSubject.asObservable().pipe(
      map(messages => messages
        .filter(message => message.studentId === studentId && message.instructorId === instructorId)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      )
    );
  }

  getInstructorConversations(instructorId: number): Observable<ChatConversationPreview[]> {
    return this.messagesSubject.asObservable().pipe(
      map(messages => {
        const grouped = messages
          .filter(message => message.instructorId === instructorId)
          .reduce((acc, message) => {
            const current = acc.get(message.studentId);
            if (!current || new Date(message.timestamp).getTime() > new Date(current.lastTimestamp).getTime()) {
              acc.set(message.studentId, {
                studentId: message.studentId,
                lastMessage: message.message,
                lastTimestamp: message.timestamp
              });
            }
            return acc;
          }, new Map<number, ChatConversationPreview>());

        return Array.from(grouped.values())
          .sort((a, b) => new Date(b.lastTimestamp).getTime() - new Date(a.lastTimestamp).getTime());
      })
    );
  }

  sendMessage(
    studentId: number,
    instructorId: number,
    senderId: number,
    senderRole: ChatSenderRole,
    message: string
  ): void {
    const text = message.trim();
    if (!text) {
      return;
    }

    const nextMessage: ChatMessage = {
      id: this.createId(),
      studentId,
      instructorId,
      senderId,
      senderRole,
      message: text,
      timestamp: new Date().toISOString()
    };

    const updated = [...this.messagesSubject.value, nextMessage];
    this.messagesSubject.next(updated);
    this.persistMessages(updated);
  }

  private createId(): string {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  private loadMessages(): ChatMessage[] {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private persistMessages(messages: ChatMessage[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(messages));
  }
}
