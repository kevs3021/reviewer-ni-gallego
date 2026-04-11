import { Component, Input, Output, EventEmitter, signal, OnInit, OnDestroy } from '@angular/core';

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  rotation: number;
  scale: number;
}

@Component({
  selector: 'app-confetti',
  standalone: true,
  template: `
    @if (isActive()) {
      <div class="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        @for (piece of pieces(); track piece.id) {
          <div 
            class="absolute w-3 h-3 rounded-sm"
            [style.left.px]="piece.x"
            [style.top.px]="piece.y"
            [style.background]="piece.color"
            [style.transform]="'rotate(' + piece.rotation + 'deg) scale(' + piece.scale + ')'"
            [style.animation]="'confetti-fall 3s ease-out forwards'"
          ></div>
        }
      </div>
    }
  `,
  styles: [`
    @keyframes confetti-fall {
      0% {
        transform: translateY(0) rotate(0deg) scale(1);
        opacity: 1;
      }
      100% {
        transform: translateY(100vh) rotate(720deg) scale(0.5);
        opacity: 0;
      }
    }
  `]
})
export class ConfettiComponent implements OnInit, OnDestroy {
  @Input() trigger = false;
  @Input() duration = 3000;
  @Output() complete = new EventEmitter<void>();
  
  isActive = signal(false);
  pieces = signal<ConfettiPiece[]>([]);
  
  private colors = ['#EC4899', '#8B5CF6', '#F472B6', '#FCD34D', '#FBCFE8'];
  private animationFrame: any;
  private timeoutId: any;

  ngOnInit() {
    if (this.trigger) {
      this.triggerConfetti();
    }
  }

  ngOnDestroy() {
    this.cleanup();
  }

  triggerConfetti() {
    this.cleanup();
    
    const pieceCount = 50;
    const newPieces: ConfettiPiece[] = [];
    
    for (let i = 0; i < pieceCount; i++) {
      newPieces.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: -20,
        color: this.colors[Math.floor(Math.random() * this.colors.length)],
        rotation: Math.random() * 360,
        scale: 0.5 + Math.random() * 0.5
      });
    }
    
    this.pieces.set(newPieces);
    this.isActive.set(true);
    
    this.startAnimation();
    
    this.timeoutId = setTimeout(() => {
      this.isActive.set(false);
      this.complete.emit();
    }, this.duration);
  }

  private startAnimation() {
    const startTime = Date.now();
    const duration = this.duration;
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;
      
      if (progress < 1) {
        this.pieces.update(pieces => 
          pieces.map(piece => ({
            ...piece,
            y: piece.y + (8 + Math.random() * 4),
            x: piece.x + (Math.random() - 0.5) * 4,
            rotation: piece.rotation + (Math.random() - 0.5) * 20
          }))
        );
        this.animationFrame = requestAnimationFrame(animate);
      }
    };
    
    this.animationFrame = requestAnimationFrame(animate);
  }

  private cleanup() {
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
  }
}