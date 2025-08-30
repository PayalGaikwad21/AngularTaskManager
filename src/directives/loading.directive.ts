import { Directive, ElementRef, Input, Renderer2, OnChanges } from '@angular/core';

@Directive({
  selector: '[appLoading]',
  standalone: true
})
export class LoadingDirective implements OnChanges {
  @Input('appLoading') isLoading: boolean = false;
  @Input() loadingText: string = 'Loading...';

  private originalContent: string = '';
  private loadingElement: HTMLElement | null = null;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnChanges() {
    if (this.isLoading) {
      this.showLoading();
    } else {
      this.hideLoading();
    }
  }

  private showLoading() {
    const element = this.el.nativeElement;
    
    // Store original content
    this.originalContent = element.innerHTML;
    
    // Create loading element
    this.loadingElement = this.renderer.createElement('div');
    this.renderer.addClass(this.loadingElement, 'loading-container');
    this.renderer.setStyle(this.loadingElement, 'display', 'flex');
    this.renderer.setStyle(this.loadingElement, 'align-items', 'center');
    this.renderer.setStyle(this.loadingElement, 'justify-content', 'center');
    this.renderer.setStyle(this.loadingElement, 'gap', '0.5rem');
    
    // Create spinner
    const spinner = this.renderer.createElement('div');
    this.renderer.addClass(spinner, 'spinner');
    this.renderer.setStyle(spinner, 'width', '1rem');
    this.renderer.setStyle(spinner, 'height', '1rem');
    this.renderer.setStyle(spinner, 'border', '2px solid var(--gray-200)');
    this.renderer.setStyle(spinner, 'border-top', '2px solid var(--primary)');
    this.renderer.setStyle(spinner, 'border-radius', '50%');
    this.renderer.setStyle(spinner, 'animation', 'spin 1s linear infinite');
    
    // Create text
    const text = this.renderer.createText(this.loadingText);
    
    // Append elements
    this.renderer.appendChild(this.loadingElement, spinner);
    this.renderer.appendChild(this.loadingElement, text);
    
    // Clear original content and add loading
    element.innerHTML = '';
    this.renderer.appendChild(element, this.loadingElement);
    
    // Add spinner animation CSS if not exists
    this.addSpinnerStyles();
  }

  private hideLoading() {
    const element = this.el.nativeElement;
    
    if (this.loadingElement) {
      this.renderer.removeChild(element, this.loadingElement);
      this.loadingElement = null;
    }
    
    // Restore original content
    element.innerHTML = this.originalContent;
  }

  private addSpinnerStyles() {
    const styleId = 'loading-directive-styles';
    
    if (!document.getElementById(styleId)) {
      const style = this.renderer.createElement('style');
      this.renderer.setAttribute(style, 'id', styleId);
      
      const css = `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `;
      
      const textNode = this.renderer.createText(css);
      this.renderer.appendChild(style, textNode);
      this.renderer.appendChild(document.head, style);
    }
  }
}