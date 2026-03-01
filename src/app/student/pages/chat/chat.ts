import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ChatMessage } from '../../../models/chat-message.model';
import { ChatService } from '../../../services/chat.service';

@Component({
  selector: 'app-student-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.html',
  styleUrls: ['./chat.css']
})
export class StudentChat implements OnInit, OnDestroy {
  studentId = 0;
  studentName = 'Student';
  instructorIdInput: number | null = null;
  activeInstructorId: number | null = null;
  newMessage = '';
  messages: ChatMessage[] = [];
  errorMessage = '';

  private conversationSub?: Subscription;

  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    this.studentId = Number(user.id) || 0;
    this.studentName = user.name || user.email || 'Student';

    if (!this.studentId) {
      this.errorMessage = 'Student session not found. Please log in again.';
    }
  }

  ngOnDestroy(): void {
    this.conversationSub?.unsubscribe();
  }

  openConversation(): void {
    if (!this.studentId) {
      this.errorMessage = 'Student session not found. Please log in again.';
      return;
    }

    const instructorId = Number(this.instructorIdInput);
    if (!instructorId || instructorId <= 0) {
      this.errorMessage = 'Please enter a valid instructor ID.';
      return;
    }

    this.errorMessage = '';
    this.activeInstructorId = instructorId;

    this.conversationSub?.unsubscribe();
    this.conversationSub = this.chatService
      .getConversation(this.studentId, instructorId)
      .subscribe(messages => {
        this.messages = messages;
      });
  }

  sendMessage(): void {
    if (!this.activeInstructorId || !this.studentId) {
      this.errorMessage = 'Open a conversation with an instructor first.';
      return;
    }

    this.chatService.sendMessage(
      this.studentId,
      this.activeInstructorId,
      this.studentId,
      'student',
      this.newMessage
    );

    this.newMessage = '';
  }
}
