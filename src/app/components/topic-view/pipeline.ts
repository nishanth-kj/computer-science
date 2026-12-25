import { Component, input } from "@angular/core";

@Component({
  selector: "cs-pipeline",
  template: `
    <ol>
      @for (step of steps(); track $index) {
        <li [class.active]="active() === $index">{{ step }}</li>
      }
    </ol>
  `,
  styles: `
    :host {
      display: block;
      margin-top: 1rem;
    }
    ol {
      margin: 0;
      padding: 0;
      list-style: none;
      counter-reset: step;
    }
    li {
      position: relative;
      padding: 0 0 1.1rem 2.75rem;
      counter-increment: step;
    }
    li:last-child {
      padding-bottom: 0;
    }
    li::before {
      content: counter(step);
      position: absolute;
      top: 0;
      left: 0;
      display: grid;
      place-items: center;
      width: 1.75rem;
      height: 1.75rem;
      border: 1px solid var(--border-strong);
      border-radius: 999px;
      background: var(--surface);
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--link);
    }
    .active::before {
      border-color: var(--primary);
      background: var(--primary);
      color: var(--primary-fg);
    }
    li:not(:last-child)::after {
      content: "";
      position: absolute;
      top: 1.75rem;
      bottom: 0;
      left: 0.875rem;
      width: 1px;
      background: var(--border-strong);
    }
  `,
})
export class Pipeline {
  readonly steps = input.required<string[]>();
  readonly active = input<number>();
}
