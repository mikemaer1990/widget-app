export type QuoteType = 'motivational' | 'funny';

export interface Quote {
  id: string;
  text: string;
  author: string;
  type: QuoteType;
  category?: string;
  source: string;
  fetchedAt: Date;
}

export interface JokeData {
  id: number;
  setup?: string;
  delivery?: string;
  joke?: string;
  category: string;
}

export class QuotesApiService {
  private quotableUrl = 'https://api.quotable.io';
  private jokeApiUrl = 'https://v2.jokeapi.dev/joke';

  public async getMotivationalQuote(category?: string): Promise<Quote | null> {
    try {
      let url = `${this.quotableUrl}/random`;

      if (category) {
        url += `?tags=${encodeURIComponent(category)}`;
      } else {
        // Default to motivational categories
        url += '?tags=motivational|inspirational|wisdom|success';
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return {
        id: data._id,
        text: data.content,
        author: data.author,
        type: 'motivational',
        category: data.tags?.[0],
        source: 'Quotable',
        fetchedAt: new Date(),
      };
    } catch (error) {
      console.error('Error fetching motivational quote:', error);
      return null;
    }
  }

  public async getFunnyQuote(): Promise<Quote | null> {
    try {
      const url = `${this.jokeApiUrl}/Any?blacklistFlags=nsfw,religious,political,racist,sexist,explicit&type=single,twopart`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: JokeData = await response.json();

      if (data.type === 'twopart' && data.setup && data.delivery) {
        return {
          id: data.id.toString(),
          text: `${data.setup} ${data.delivery}`,
          author: 'Anonymous',
          type: 'funny',
          category: data.category,
          source: 'JokeAPI',
          fetchedAt: new Date(),
        };
      } else if (data.type === 'single' && data.joke) {
        return {
          id: data.id.toString(),
          text: data.joke,
          author: 'Anonymous',
          type: 'funny',
          category: data.category,
          source: 'JokeAPI',
          fetchedAt: new Date(),
        };
      }

      return null;
    } catch (error) {
      console.error('Error fetching funny quote:', error);
      return null;
    }
  }

  public async getQuoteByType(
    type: QuoteType,
    category?: string
  ): Promise<Quote | null> {
    if (type === 'motivational') {
      return this.getMotivationalQuote(category);
    } else if (type === 'funny') {
      return this.getFunnyQuote();
    }

    return null;
  }

  public async getRandomQuote(
    allowedTypes: QuoteType[] = ['motivational', 'funny']
  ): Promise<Quote | null> {
    if (allowedTypes.length === 0) {
      return null;
    }

    const randomType =
      allowedTypes[Math.floor(Math.random() * allowedTypes.length)];
    return this.getQuoteByType(randomType);
  }

  public async getMultipleQuotes(
    types: QuoteType[],
    count: number = 5
  ): Promise<Quote[]> {
    const promises: Promise<Quote | null>[] = [];

    for (let i = 0; i < count; i++) {
      const randomType = types[Math.floor(Math.random() * types.length)];
      promises.push(this.getQuoteByType(randomType));
    }

    const results = await Promise.allSettled(promises);

    return results
      .filter(
        (result): result is PromiseFulfilledResult<Quote> =>
          result.status === 'fulfilled' && result.value !== null
      )
      .map(result => result.value);
  }

  public async getQuoteCategories(): Promise<string[]> {
    try {
      const url = `${this.quotableUrl}/tags`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data
        .filter((tag: any) => tag.quoteCount > 10) // Filter popular categories
        .slice(0, 20) // Limit to 20 categories
        .map((tag: any) => tag.name);
    } catch (error) {
      console.error('Error fetching quote categories:', error);
      return [
        'motivational',
        'inspirational',
        'wisdom',
        'success',
        'life',
        'happiness',
        'love',
        'friendship',
        'technology',
        'science',
      ];
    }
  }

  public async searchQuotes(
    query: string,
    limit: number = 10
  ): Promise<Quote[]> {
    try {
      const url = `${this.quotableUrl}/search/quotes?query=${encodeURIComponent(query)}&limit=${limit}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data.results.map((quote: any) => ({
        id: quote._id,
        text: quote.content,
        author: quote.author,
        type: 'motivational' as QuoteType,
        category: quote.tags?.[0],
        source: 'Quotable',
        fetchedAt: new Date(),
      }));
    } catch (error) {
      console.error('Error searching quotes:', error);
      return [];
    }
  }

  public getQuoteShareText(quote: Quote): string {
    return `"${quote.text}" - ${quote.author}`;
  }

  public validateQuoteContent(quote: Quote): boolean {
    return (
      quote.text.length > 10 &&
      quote.text.length < 500 &&
      quote.author.length > 0 &&
      quote.author.length < 100
    );
  }
}
