import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { finalize, catchError, map } from 'rxjs';
import { environment } from '../../environments/environment';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ChatResponse {
  response: string;
}

@Component({
  selector: 'app-aichat',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './aichat.component.html',
  styleUrl: './aichat.component.scss'
})
export class AichatComponent {
  private http = inject(HttpClient);
  private readonly API_URL = `${environment.apiUrl}/chat`;

  messages: ChatMessage[] = [];
  newMessage = '';
  isLoading = false;

  private createMessage(role: ChatMessage['role'], content: string): ChatMessage {
    return {
      role,
      content,
      timestamp: new Date()
    };
  }

  private handleError(error: HttpErrorResponse): string {
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      return 'Network error occurred. Please check your connection.';
    }
    // Only treat non-200 status codes as errors
    if (error.status !== 200) {
      return `Server error: ${error.status}. Please try again later.`;
    }
    return 'An unexpected error occurred. Please try again.';
  }

  sendMessage(): void {
    const userInput = this.newMessage.trim();
    if (!userInput) return;

    // Reset input and set loading state
    this.newMessage = '';
    this.isLoading = true;

    // Add user message
    const userMessage = this.createMessage('user', userInput);
    this.messages.push(userMessage);

    // Get AI response
    const params = new HttpParams().set('prompt', userInput);

    this.http.get(this.API_URL, {
      params,
      observe: 'response',
      responseType: 'text'
    }).pipe(
      map(response => {
        try {
          // Try to parse the response as JSON
          const jsonResponse = JSON.parse(response.body || '{}');
          return { response: jsonResponse.response || response.body };
        } catch {
          // If parsing fails, use the raw response
          return { response: response.body || '' };
        }
      }),
      catchError((error: HttpErrorResponse) => {
        throw this.handleError(error);
      }),
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: (response) => {
        const assistantMessage = this.createMessage('assistant', response.response);
        this.messages.push(assistantMessage);
      },
      error: (errorMessage: string) => {
        const errorResponse = this.createMessage('assistant', errorMessage);
        this.messages.push(errorResponse);
      }
    });
  }
}
