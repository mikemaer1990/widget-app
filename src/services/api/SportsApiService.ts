export type LeagueType = 'nhl' | 'mlb' | 'champions-league';

export interface Team {
  id: string;
  name: string;
  abbreviation: string;
  logo: string;
  location: string;
}

export interface GameScore {
  gameId: string;
  league: LeagueType;
  homeTeam: Team;
  awayTeam: Team;
  homeScore: number;
  awayScore: number;
  status: 'scheduled' | 'live' | 'final' | 'postponed';
  gameTime: Date;
  period?: string;
  timeRemaining?: string;
  venue?: string;
}

export interface GameHighlight {
  gameId: string;
  title: string;
  description: string;
  videoUrl?: string;
  thumbnailUrl?: string;
  duration?: number;
}

export interface LeagueStandings {
  league: LeagueType;
  teams: {
    team: Team;
    wins: number;
    losses: number;
    ties?: number;
    points?: number;
    position: number;
  }[];
}

export class SportsApiService {
  private baseUrl = 'https://site.api.espn.com/apis/site/v2/sports';

  public async getGameScores(
    league: LeagueType,
    date?: Date
  ): Promise<GameScore[]> {
    try {
      const leagueEndpoint = this.getLeagueEndpoint(league);
      const dateStr = date
        ? this.formatDate(date)
        : this.formatDate(new Date());

      const url = `${this.baseUrl}/${leagueEndpoint}/scoreboard?dates=${dateStr}`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.events || data.events.length === 0) {
        return [];
      }

      return data.events.map((event: any) =>
        this.mapEventToGameScore(event, league)
      );
    } catch (error) {
      console.error(`Error fetching ${league} scores:`, error);
      return [];
    }
  }

  public async getLiveGames(league: LeagueType): Promise<GameScore[]> {
    const games = await this.getGameScores(league);
    return games.filter(game => game.status === 'live');
  }

  public async getTeamSchedule(
    league: LeagueType,
    teamId: string,
    limit: number = 10
  ): Promise<GameScore[]> {
    try {
      const leagueEndpoint = this.getLeagueEndpoint(league);
      const url = `${this.baseUrl}/${leagueEndpoint}/teams/${teamId}/schedule`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.events || data.events.length === 0) {
        return [];
      }

      return data.events
        .slice(0, limit)
        .map((event: any) => this.mapEventToGameScore(event, league));
    } catch (error) {
      console.error(`Error fetching team schedule for ${teamId}:`, error);
      return [];
    }
  }

  public async searchTeams(league: LeagueType, query: string): Promise<Team[]> {
    try {
      const leagueEndpoint = this.getLeagueEndpoint(league);
      const url = `${this.baseUrl}/${leagueEndpoint}/teams`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.sports?.[0]?.leagues?.[0]?.teams) {
        return [];
      }

      const teams = data.sports[0].leagues[0].teams;
      const searchTerm = query.toLowerCase();

      return teams
        .filter((teamData: any) => {
          const team = teamData.team;
          return (
            team.name.toLowerCase().includes(searchTerm) ||
            team.location?.toLowerCase().includes(searchTerm) ||
            team.abbreviation?.toLowerCase().includes(searchTerm)
          );
        })
        .slice(0, 10)
        .map((teamData: any) => this.mapTeamData(teamData.team));
    } catch (error) {
      console.error(`Error searching teams in ${league}:`, error);
      return [];
    }
  }

  public async getGameHighlights(gameId: string): Promise<GameHighlight[]> {
    // ESPN doesn't always provide highlights in the public API
    // This is a placeholder implementation
    console.log(`Fetching highlights for game ${gameId}`);
    return [];
  }

  public async getLeagueStandings(
    league: LeagueType
  ): Promise<LeagueStandings | null> {
    try {
      const leagueEndpoint = this.getLeagueEndpoint(league);
      const url = `${this.baseUrl}/${leagueEndpoint}/standings`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (!data.children?.[0]?.standings?.entries) {
        return null;
      }

      const entries = data.children[0].standings.entries;

      return {
        league,
        teams: entries.map((entry: any, index: number) => ({
          team: this.mapTeamData(entry.team),
          wins: parseInt(
            entry.stats.find((s: any) => s.name === 'wins')?.value || '0'
          ),
          losses: parseInt(
            entry.stats.find((s: any) => s.name === 'losses')?.value || '0'
          ),
          ties: parseInt(
            entry.stats.find((s: any) => s.name === 'ties')?.value || '0'
          ),
          points: parseInt(
            entry.stats.find((s: any) => s.name === 'points')?.value || '0'
          ),
          position: index + 1,
        })),
      };
    } catch (error) {
      console.error(`Error fetching ${league} standings:`, error);
      return null;
    }
  }

  private getLeagueEndpoint(league: LeagueType): string {
    switch (league) {
      case 'nhl':
        return 'hockey/nhl';
      case 'mlb':
        return 'baseball/mlb';
      case 'champions-league':
        return 'soccer/uefa.champions';
      default:
        throw new Error(`Unsupported league: ${league}`);
    }
  }

  private mapEventToGameScore(event: any, league: LeagueType): GameScore {
    const competition = event.competitions[0];
    const homeTeam = competition.competitors.find(
      (c: any) => c.homeAway === 'home'
    );
    const awayTeam = competition.competitors.find(
      (c: any) => c.homeAway === 'away'
    );

    return {
      gameId: event.id,
      league,
      homeTeam: this.mapTeamData(homeTeam.team),
      awayTeam: this.mapTeamData(awayTeam.team),
      homeScore: parseInt(homeTeam.score || '0'),
      awayScore: parseInt(awayTeam.score || '0'),
      status: this.mapGameStatus(competition.status.type.name),
      gameTime: new Date(event.date),
      period: competition.status.period
        ? `Period ${competition.status.period}`
        : undefined,
      timeRemaining: competition.status.displayClock || undefined,
      venue: competition.venue?.fullName,
    };
  }

  private mapTeamData(team: any): Team {
    return {
      id: team.id,
      name: team.name || team.displayName,
      abbreviation: team.abbreviation,
      logo: team.logo || team.logos?.[0]?.href || '',
      location: team.location || '',
    };
  }

  private mapGameStatus(statusName: string): GameScore['status'] {
    const status = statusName.toLowerCase();

    if (status.includes('final')) return 'final';
    if (status.includes('live') || status.includes('in progress'))
      return 'live';
    if (status.includes('postponed') || status.includes('delayed'))
      return 'postponed';

    return 'scheduled';
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0].replace(/-/g, '');
  }
}
