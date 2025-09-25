import React, { useState, useEffect } from 'react';
import { Widget } from '../../models/Widget';
import { StockConfig } from '../../models/WidgetConfig';
import { StockData, StockApiService } from '../../services/api/StockApiService';
import { BaseWidget, BaseWidgetProps } from './BaseWidget';

interface StockWidgetProps extends Omit<BaseWidgetProps, 'children'> {
  widget: Widget & { config: StockConfig };
  apiKey?: string;
}

export const StockWidget: React.FC<StockWidgetProps> = ({
  widget,
  apiKey,
  ...baseProps
}) => {
  // Debug: Log drag props
  console.log(`🔧 StockWidget ${widget.id} drag props:`, {
    onDragStart: !!baseProps.onDragStart,
    onDragEnd: !!baseProps.onDragEnd,
    draggedWidget: baseProps.draggedWidget
  });

  const [stockData, setStockData] = useState<StockData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const config = widget.config;
  const stockService = apiKey ? new StockApiService(apiKey) : null;

  useEffect(() => {
    if (stockService && config.symbols.length > 0) {
      fetchStockData();

      // Set up refresh interval
      const interval = setInterval(
        fetchStockData,
        config.refreshInterval * 60 * 1000
      );
      return () => clearInterval(interval);
    }
  }, [config.symbols, config.refreshInterval, apiKey]);

  const fetchStockData = async () => {
    if (!stockService) {
      setError('API key not configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await stockService.getMultipleStockQuotes(config.symbols);
      setStockData(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch stock data'
      );
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price: number): string => {
    return price.toFixed(2);
  };

  const formatChange = (change: number, changePercent: number): string => {
    const sign = change >= 0 ? '+' : '';
    return `${sign}${change.toFixed(2)} (${sign}${changePercent.toFixed(2)}%)`;
  };

  const getChangeColor = (change: number): string => {
    if (change > 0) return 'text-green-600 dark:text-green-400';
    if (change < 0) return 'text-red-600 dark:text-red-400';
    return 'text-gray-600 dark:text-gray-400';
  };

  const renderCompactView = () => (
    <div className="space-y-2">
      {stockData.map(stock => (
        <div key={stock.symbol} className="flex items-center justify-between">
          <div className="flex-1">
            <div className="font-medium text-sm text-gray-900 dark:text-gray-100">
              {stock.symbol}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {stock.companyName}
            </div>
          </div>
          <div className="text-right">
            <div className="font-semibold text-gray-900 dark:text-gray-100">
              ${formatPrice(stock.currentPrice)}
            </div>
            <div className={`text-xs ${getChangeColor(stock.change)}`}>
              {formatChange(stock.change, stock.changePercent)}
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderDetailedView = () => (
    <div className="space-y-3">
      {stockData.map(stock => (
        <div
          key={stock.symbol}
          className="border-b border-gray-200 dark:border-gray-700 pb-3 last:border-b-0"
        >
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="font-medium text-gray-900 dark:text-gray-100">
                {stock.symbol}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {stock.companyName}
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-gray-900 dark:text-gray-100">
                ${formatPrice(stock.currentPrice)}
              </div>
              <div className={`text-sm ${getChangeColor(stock.change)}`}>
                {formatChange(stock.change, stock.changePercent)}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400">
            <div>High: ${formatPrice(stock.dayHigh)}</div>
            <div>Low: ${formatPrice(stock.dayLow)}</div>
            <div>Volume: {stock.volume.toLocaleString()}</div>
            <div>Updated: {stock.lastUpdated.toLocaleTimeString()}</div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderContent = () => {
    if (!apiKey) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">📈</div>
          <div className="text-sm">API key required</div>
        </div>
      );
    }

    if (config.symbols.length === 0) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">📊</div>
          <div className="text-sm">No stocks configured</div>
        </div>
      );
    }

    if (loading && stockData.length === 0) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">📈</div>
          <div className="text-sm">Loading stock data...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-500 dark:text-red-400">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="text-sm">{error}</div>
          <button
            onClick={fetchStockData}
            className="mt-2 px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      );
    }

    if (stockData.length === 0) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">📈</div>
          <div className="text-sm">No data available</div>
        </div>
      );
    }

    return config.displayMode === 'compact'
      ? renderCompactView()
      : renderDetailedView();
  };

  return (
    <BaseWidget {...baseProps} widget={widget}>
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-y-auto">{renderContent()}</div>

        {lastUpdated && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span>Updated: {lastUpdated.toLocaleTimeString()}</span>
              {loading && (
                <div className="flex items-center">
                  <div className="w-3 h-3 border border-gray-300 border-t-blue-500 rounded-full animate-spin mr-1" />
                  Updating...
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </BaseWidget>
  );
};

export default StockWidget;
