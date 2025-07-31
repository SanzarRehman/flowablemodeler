import { Component } from '@angular/core';

@Component({
  selector: 'app-dmn-modeler',
  standalone: false,
  template: `
    <div class="modeler-container">
      <div class="modeler-header">
        <h2>DMN Modeler</h2>
        <p>Decision Model and Notation Designer</p>
      </div>
      <div class="modeler-canvas">
        <div class="placeholder-content">
          <div class="placeholder-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 3h18v18H3V3zm16 16V5H5v14h14zM7 7h10v2H7V7zm0 4h10v2H7v-2zm0 4h7v2H7v-2z"/>
            </svg>
          </div>
          <h3>DMN Canvas</h3>
          <p>The DMN modeler will be integrated here with dmn-js library</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modeler-container {
      display: flex;
      flex-direction: column;
      height: 100%;
      background-color: #ffffff;
    }

    .modeler-header {
      padding: 1.5rem 2rem;
      background-color: #f8f9fa;
      border-bottom: 1px solid #e9ecef;
    }

    .modeler-header h2 {
      margin: 0 0 0.5rem 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #212529;
    }

    .modeler-header p {
      margin: 0;
      font-size: 0.875rem;
      color: #6c757d;
    }

    .modeler-canvas {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #f8f9fa;
      background-image: 
        radial-gradient(circle, #dee2e6 1px, transparent 1px);
      background-size: 20px 20px;
    }

    .placeholder-content {
      text-align: center;
      padding: 2rem;
      background-color: white;
      border-radius: 0.5rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      max-width: 400px;
    }

    .placeholder-icon {
      width: 4rem;
      height: 4rem;
      margin: 0 auto 1rem;
      color: #764ba2;
    }

    .placeholder-icon svg {
      width: 100%;
      height: 100%;
    }

    .placeholder-content h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.125rem;
      font-weight: 600;
      color: #212529;
    }

    .placeholder-content p {
      margin: 0;
      font-size: 0.875rem;
      color: #6c757d;
      line-height: 1.5;
    }

    @media (max-width: 768px) {
      .modeler-header {
        padding: 1rem;
      }

      .placeholder-content {
        margin: 1rem;
        padding: 1.5rem;
      }
    }
  `]
})
export class DmnModelerComponent {}