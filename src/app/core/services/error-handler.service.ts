import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  duration: number;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  handleError(error: any): void {
    console.error('Error:', error);
    
    const message = this.getUserMessage(error);
    const severity = this.getSeverity(error);
    
    this.showToast({
      id: crypto.randomUUID(),
      message,
      severity,
      duration: 5000
    });
  }

  private getUserMessage(error: any): string {
    const errorMessage = error?.message?.toLowerCase() || '';
    
    if (errorMessage.includes('file too large') || errorMessage.includes('10mb') || errorMessage.includes('100mb')) {
      return 'File exceeds 100MB limit. Please upload a smaller file.';
    }
    
    if (errorMessage.includes('unsupported') || errorMessage.includes('pdf') || errorMessage.includes('pptx')) {
      return 'Only PDF and PPTX files are supported.';
    }
    
    if (errorMessage.includes('no text') || errorMessage.includes('extraction')) {
      return 'No text could be extracted. Please check the file content.';
    }
    
    if (errorMessage.includes('generation') || errorMessage.includes('api')) {
      return 'Unable to generate quiz. Please try again.';
    }
    
    if (errorMessage.includes('network') || errorMessage.includes('offline')) {
      return 'You appear to be offline. Some features may be unavailable.';
    }
    
    if (errorMessage.includes('validation') || errorMessage.includes('invalid')) {
      return 'Generated quiz is invalid. Please try again.';
    }
    
    return 'Something went wrong. Please try again.';
  }

  private getSeverity(error: any): 'error' | 'warning' | 'info' {
    const errorMessage = error?.message?.toLowerCase() || '';
    
    if (errorMessage.includes('file too large') || errorMessage.includes('unsupported')) {
      return 'warning';
    }
    
    if (errorMessage.includes('network') || errorMessage.includes('offline')) {
      return 'warning';
    }
    
    return 'error';
  }

  showToast(toast: Toast): void {
    this._toasts.update(toasts => [...toasts, toast]);
    
    setTimeout(() => {
      this.dismissToast(toast.id);
    }, toast.duration);
  }

  dismissToast(id: string): void {
    this._toasts.update(toasts => toasts.filter(t => t.id !== id));
  }
}
