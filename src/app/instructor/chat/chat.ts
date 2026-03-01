import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ChatConversationPreview, ChatMessage } from '../../models/chat-message.model';
import { ChatService } from '../../services/chat.service';

@Component({
  selector: 'app-instructor-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrls: ['./chat.css']
})
export class InstructorChat implements OnInit, OnDestroy {
  instructorId = 0;
  instructorName = 'Instructor';
  manualStudentId: number | null = null;
  selectedStudentId: number | null = null;
  newMessage = '';
  errorMessage = '';

  conversations: ChatConversationPreview[] = [];
  messages: ChatMessage[] = [];

  private listSub?: Subscription;
  private conversationSub?: Subscription;

  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.instructorId = Number(user.id) || 0;
    this.instructorName = user.name || user.email || 'Instructor';

    if (!this.instructorId) {
      this.errorMessage = 'Instructor session not found. Please log in again.';
      return;
    }

    this.listSub = this.chatService.getInstructorConversations(this.instructorId).subscribe(list => {
      this.conversations = list;
    });
  }

  ngOnDestroy(): void {
    this.listSub?.unsubscribe();
    this.conversationSub?.unsubscribe();
  }

  selectConversation(studentId: number): void {
    this.selectedStudentId = studentId;
    this.errorMessage = '';

    this.conversationSub?.unsubscribe();
    this.conversationSub = this.chatService
      .getConversation(studentId, this.instructorId)
      .subscribe(messages => {
        this.messages = messages;
      });
  }

  openManualConversation(): void {
    const studentId = Number(this.manualStudentId);
    if (!studentId || studentId <= 0) {
      this.errorMessage = 'Please enter a valid student ID.';
      return;
    }

    this.selectConversation(studentId);
  }

  sendMessage(): void {
    if (!this.selectedStudentId || !this.instructorId) {
      this.errorMessage = 'Select a student conversation first.';
      return;
    }

    this.chatService.sendMessage(
      this.selectedStudentId,
      this.instructorId,
      this.instructorId,
      'instructor',
      this.newMessage
    );

    this.newMessage = '';
  }
}
