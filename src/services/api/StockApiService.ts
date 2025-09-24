export interface StockData {
  symbol: string;
  companyName: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  lastUpdated: Date;
}

export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
}

export class StockApiService {
  private baseUrl = 'https://www.alphavantage.co/query';
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  public async getStockQuote(symbol: string): Promise<StockData | null> {
    try {
      const url = `${this.baseUrl}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data['Error Message']) {
        throw new Error(data['Error Message']);
      }

      if (data['Note']) {
        throw new Error('API call frequency limit reached');
      }

      const quote = data['Global Quote'];
      if (!quote) {
        return null;
      }

      return {
        symbol: quote['01. symbol'],
        companyName: quote['01. symbol'], // Alpha Vantage doesn't provide company name in global quote
        currentPrice: parseFloat(quote['05. price']),
        change: parseFloat(quote['09. change']),
        changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
        dayHigh: parseFloat(quote['03. high']),
        dayLow: parseFloat(quote['04. low']),
        volume: parseInt(quote['06. volume']),
        lastUpdated: new Date(quote['07. latest trading day']),
      };
    } catch (error) {
      console.error(`Error fetching stock data for ${symbol}:`, error);
      return null;
    }
  }

  public async getMultipleStockQuotes(symbols: string[]): Promise<StockData[]> {
    const promises = symbols.map(symbol => this.getStockQuote(symbol));
    const results = await Promise.allSettled(promises);

    return results
      .filter(
        (result): result is PromiseFulfilledResult<StockData> =>
          result.status === 'fulfilled' && result.value !== null
      )
      .map(result => result.value);
  }

  public async searchStocks(keywords: string): Promise<StockQuote[]> {
    try {
      const url = `${this.baseUrl}?function=SYMBOL_SEARCH&keywords=${encodeURIComponent(keywords)}&apikey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data['Error Message']) {
        throw new Error(data['Error Message']);
      }

      if (data['Note']) {
        throw new Error('API call frequency limit reached');
      }

      const matches = data['bestMatches'] || [];

      return matches.slice(0, 10).map((match: any) => ({
        symbol: match['1. symbol'],
        price: 0, // Search doesn't include price
        change: 0,
        changePercent: 0,
      }));
    } catch (error) {
      console.error(`Error searching stocks for ${keywords}:`, error);
      return [];
    }
  }

  public async getIntradayData(
    symbol: string,
    interval: '1min' | '5min' | '15min' | '30min' | '60min' = '5min'
  ): Promise<any[]> {
    try {
      const url = `${this.baseUrl}?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=${interval}&apikey=${this.apiKey}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data['Error Message']) {
        throw new Error(data['Error Message']);
      }

      if (data['Note']) {
        throw new Error('API call frequency limit reached');
      }

      const timeSeries = data[`Time Series (${interval})`];
      if (!timeSeries) {
        return [];
      }

      return Object.entries(timeSeries)
        .slice(0, 20) // Last 20 data points
        .map(([timestamp, values]: [string, any]) => ({
          timestamp: new Date(timestamp),
          open: parseFloat(values['1. open']),
          high: parseFloat(values['2. high']),
          low: parseFloat(values['3. low']),
          close: parseFloat(values['4. close']),
          volume: parseInt(values['5. volume']),
        }))
        .reverse(); // Chronological order
    } catch (error) {
      console.error(`Error fetching intraday data for ${symbol}:`, error);
      return [];
    }
  }

  public validateApiKey(): boolean {
    return this.apiKey && this.apiKey.length > 0;
  }

  public updateApiKey(newApiKey: string): void {
    this.apiKey = newApiKey;
  }
}
