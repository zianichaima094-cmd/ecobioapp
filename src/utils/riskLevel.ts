@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-eco-50: #f1f8f2;
  --color-eco-100: #e8f5e9;
  --color-eco-200: #c8e6c9;
  --color-eco-300: #a5d6a7;
  --color-eco-400: #66bb6a;
  --color-eco-500: #43a047;
  --color-eco-600: #2e7d32;
  --color-eco-700: #256628;
  --color-eco-800: #1b5e20;
  --color-eco-900: #123e16;
  --color-eco-950: #0a240c;
  --color-critical-50: #f6effa;
  --color-critical-100: #ebd8f5;
  --color-critical-300: #ce93d8;
  --color-critical-400: #ba68c8;
  --color-critical-500: #8e24aa;
  --color-critical-600: #6a1b9a;
  --color-critical-700: #4a148c;
  --color-critical-800: #38006b;
  --color-critical-950: #24043d;
}

@layer base {
  :root {
    --font-display: 'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif;
    --font-sans: 'DM Sans', 'IBM Plex Sans Arabic', sans-serif;
    --font-mono: 'IBM Plex Mono', monospace;
  }

  html {
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  h1, h2, h3, .font-display {
    font-family: var(--font-display);
  }

  code, pre, .font-mono {
    font-family: var(--font-mono);
    font-variant-numeric: tabular-nums;
  }
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* Clean custom scrollbar */
.eco-scroll::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.eco-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.eco-scroll::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.35);
  border-radius: 9999px;
}

.eco-scroll::-webkit-scrollbar-thumb:hover {
  background: rgba(148, 163, 184, 0.55);
}

/* Markdown prose typography for Eco AI scientific responses */
.eco-prose {
  font-size: 0.96875rem;
  line-height: 1.68;
}

.eco-prose > :first-child {
  margin-top: 0;
}

.eco-prose > :last-child {
  margin-bottom: 0;
}

.eco-prose h1,
.eco-prose h2,
.eco-prose h3,
.eco-prose h4 {
  font-family: var(--font-display);
  font-weight: 600;
  letter-spacing: -0.015em;
  margin-top: 1.25rem;
  margin-bottom: 0.5rem;
  color: inherit;
}

.eco-prose h2 {
  font-size: 1.125rem;
}

.eco-prose h3 {
  font-size: 1rem;
}

.eco-prose p {
  margin-top: 0.625rem;
  margin-bottom: 0.625rem;
}

.eco-prose ul,
.eco-prose ol {
  margin-top: 0.5rem;
  margin-bottom: 0.75rem;
  padding-inline-start: 1.375rem;
}

.eco-prose ul {
  list-style-type: disc;
}

.eco-prose ol {
  list-style-type: decimal;
}

.eco-prose li {
  margin-top: 0.25rem;
  margin-bottom: 0.25rem;
}

.eco-prose strong {
  font-weight: 600;
}

.eco-prose code {
  font-family: var(--font-mono);
  font-size: 0.85em;
  padding: 0.125rem 0.375rem;
  border-radius: 0.375rem;
  background: rgba(148, 163, 184, 0.14);
}

.eco-prose pre {
  margin-top: 0.75rem;
  margin-bottom: 0.75rem;
  padding: 0.875rem 1rem;
  border-radius: 0.75rem;
  overflow-x: auto;
  background: #0f172a;
  color: #e2e8f0;
  font-size: 0.8125rem;
  line-height: 1.55;
}

.eco-prose pre code {
  background: transparent;
  padding: 0;
  color: inherit;
}

.eco-prose blockquote {
  margin-top: 0.75rem;
  margin-bottom: 0.75rem;
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  border: 1px solid rgba(148, 163, 184, 0.25);
  background: rgba(148, 163, 184, 0.07);
}

.eco-prose table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 0.875rem;
  margin-bottom: 0.875rem;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.eco-prose thead th {
  text-align: start;
  font-weight: 600;
  padding: 0.55rem 0.75rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.35);
  background: rgba(148, 163, 184, 0.08);
}

.eco-prose tbody td {
  padding: 0.55rem 0.75rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
  vertical-align: top;
}

.eco-prose tbody tr:last-child td {
  border-bottom: none;
}

@keyframes splashProgress {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
