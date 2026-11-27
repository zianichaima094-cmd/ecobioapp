import { useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import type { TranslationBundle } from '../i18n/translations';
import type { ChatMessage } from '../types/chat';
import { EcoAiIcon } from './EcoAiIcon';

interface ChatMessageItemProps {
  message: ChatMessage;
  isStreaming?: boolean;
  canRegenerate?: boolean;
  onRegenerate?: () => void;
  t: TranslationBundle;
}

export function ChatMessageItem({
  message,
  isStreaming = false,
  canRegenerate = false,
  onRegenerate,
  t,
}: ChatMessageItemProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-[75%] space-y-2">
          {message.image && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
              <img
                src={message.image.data}
                alt={message.image.name || 'Uploaded water quality sample'}
                referrerPolicy="no-referrer"
                className="max-h-64 w-auto object-contain"
              />
            </div>
          )}
          <div className="rounded-2xl rounded-ee-md bg-slate-100 px-4 py-3 text-[15px] leading-relaxed text-slate-900 dark:bg-slate-800 dark:text-slate-100 whitespace-pre-wrap break-words">
            {message.content}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3.5">
      <EcoAiIcon size={32} className="mt-0.5" />

      <div className="min-w-0 flex-1">
        {message.isError ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/35 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <p className="leading-relaxed">{message.content}</p>
          </div>
        ) : message.content.length === 0 && isStreaming ? (
          <div className="flex items-center gap-2 py-1.5 text-sm text-slate-500 dark:text-slate-400">
            <span>{t.thinking}</span>
          </div>
        ) : (
          <div className="eco-prose text-slate-800 dark:text-slate-100">
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={{
                table: ({ children }) => (
                  <div className="my-3 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                    <table>{children}</table>
                  </div>
                ),
                a: ({ href, children }) => (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-eco-600 underline decoration-eco-500/40 underline-offset-2 hover:text-eco-700 dark:text-eco-400 dark:hover:text-eco-300"
                  >
                    {children}
                  </a>
                ),
              }}
            >
              {message.content}
            </Markdown>
          </div>
        )}

        {!isStreaming && message.content.length > 0 && !message.isError && (
          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-eco-600 dark:text-eco-400" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>

            {canRegenerate && onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-eco-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.regenerate}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
