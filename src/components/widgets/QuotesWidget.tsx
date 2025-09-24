import React, { useState, useEffect } from 'react';
import { Widget } from '../../models/Widget';
import { QuotesConfig } from '../../models/WidgetConfig';
import {
  Quote,
  QuotesApiService,
  QuoteType,
} from '../../services/api/QuotesApiService';
import { BaseWidget, BaseWidgetProps } from './BaseWidget';

interface QuotesWidgetProps extends Omit<BaseWidgetProps, 'children'> {
  widget: Widget & { config: QuotesConfig };
}

export const QuotesWidget: React.FC<QuotesWidgetProps> = ({
  widget,
  ...baseProps
}) => {
  const [currentQuote, setCurrentQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [quoteIndex, setQuoteIndex] = useState(0);

  const config = widget.config;
  const quotesService = new QuotesApiService();

  useEffect(() => {
    if (config.types.length > 0) {
      fetchQuote();

      // Set up refresh interval
      const interval = setInterval(
        fetchQuote,
        config.changeInterval * 60 * 1000
      );
      return () => clearInterval(interval);
    }
  }, [config.types, config.changeInterval, config.categories]);

  const fetchQuote = async () => {
    if (config.types.length === 0) {
      setError('No quote types configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let quote: Quote | null = null;

      // Try to get a quote based on configuration
      if (config.categories && config.categories.length > 0) {
        // Try motivational quotes with specific categories
        const category =
          config.categories[
            Math.floor(Math.random() * config.categories.length)
          ];
        quote = await quotesService.getMotivationalQuote(category);
      }

      // Fallback to random quote by type
      if (!quote) {
        quote = await quotesService.getRandomQuote(config.types);
      }

      if (quote) {
        setCurrentQuote(quote);
        setLastUpdated(new Date());
        setQuoteIndex(prev => prev + 1);
      } else {
        setError('No quotes available');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch quote');
    } finally {
      setLoading(false);
    }
  };

  const getQuoteTypeIcon = (type: QuoteType): string => {
    return type === 'motivational' ? '💪' : '😄';
  };

  const getQuoteTypeColor = (type: QuoteType): string => {
    return type === 'motivational'
      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
  };

  const handleNextQuote = () => {
    fetchQuote();
  };

  const handleCopyQuote = () => {
    if (currentQuote) {
      const shareText = quotesService.getQuoteShareText(currentQuote);
      navigator.clipboard.writeText(shareText).catch(() => {
        // Fallback for older browsers
        console.log('Copy failed, but quote would be:', shareText);
      });
    }
  };

  const renderQuoteControls = () => (
    <div className="flex items-center justify-between mb-3">
      <div className="flex items-center gap-2">
        {currentQuote && (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${getQuoteTypeColor(currentQuote.type)}`}
          >
            {getQuoteTypeIcon(currentQuote.type)} {currentQuote.type}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={handleCopyQuote}
          disabled={!currentQuote}
          className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-50"
          title="Copy quote"
        >
          📋
        </button>
        <button
          onClick={handleNextQuote}
          disabled={loading}
          className="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-50"
          title="Get new quote"
        >
          🔄
        </button>
      </div>
    </div>
  );

  const renderQuote = () => {
    if (!currentQuote) return null;

    return (
      <div className="text-center space-y-3">
        {/* Quote text */}
        <div className="relative">
          <div className="text-4xl text-gray-300 dark:text-gray-600 absolute -top-2 -left-2">
            &ldquo;
          </div>
          <div className="text-sm leading-relaxed text-gray-900 dark:text-gray-100 px-4">
            {currentQuote.text}
          </div>
          <div className="text-4xl text-gray-300 dark:text-gray-600 absolute -bottom-2 -right-2 rotate-180">
            &rdquo;
          </div>
        </div>

        {/* Author */}
        {config.showAuthor && currentQuote.author && (
          <div className="text-xs text-gray-600 dark:text-gray-400">
            — {currentQuote.author}
          </div>
        )}

        {/* Source and category */}
        <div className="flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-500">
          {currentQuote.source && <span>via {currentQuote.source}</span>}
          {currentQuote.category && (
            <>
              <span>•</span>
              <span className="capitalize">{currentQuote.category}</span>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (config.types.length === 0) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">💭</div>
          <div className="text-sm">No quote types configured</div>
        </div>
      );
    }

    if (loading && !currentQuote) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">💭</div>
          <div className="text-sm">Loading quote...</div>
        </div>
      );
    }

    if (error && !currentQuote) {
      return (
        <div className="text-center text-red-500 dark:text-red-400">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="text-sm">{error}</div>
          <button
            onClick={fetchQuote}
            className="mt-2 px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      );
    }

    if (!currentQuote) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">💭</div>
          <div className="text-sm">No quotes available</div>
          <button
            onClick={fetchQuote}
            className="mt-2 px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
          >
            Get Quote
          </button>
        </div>
      );
    }

    return renderQuote();
  };

  return (
    <BaseWidget {...baseProps} widget={widget}>
      <div className="h-full flex flex-col">
        {/* Controls */}
        {renderQuoteControls()}

        {/* Quote Content */}
        <div className="flex-1 flex items-center justify-center">
          {renderContent()}
        </div>

        {/* Footer */}
        <div className="mt-3 pt-2 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-2">
              {lastUpdated && (
                <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
              )}
              {quoteIndex > 0 && <span>#{quoteIndex}</span>}
            </div>
            {loading && (
              <div className="flex items-center">
                <div className="w-3 h-3 border border-gray-300 border-t-blue-500 rounded-full animate-spin mr-1" />
                Loading...
              </div>
            )}
          </div>

          {/* Next auto-refresh indicator */}
          {currentQuote && config.changeInterval > 0 && (
            <div className="mt-1 text-xs text-gray-400 dark:text-gray-500">
              Next quote in {config.changeInterval} min
            </div>
          )}
        </div>
      </div>
    </BaseWidget>
  );
};

export default QuotesWidget;
