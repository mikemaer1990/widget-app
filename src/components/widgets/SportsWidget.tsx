import React, { useState, useEffect } from 'react';
import { Widget } from '../../models/Widget';
import { SportsConfig } from '../../models/WidgetConfig';
import {
  GameScore,
  SportsApiService,
  LeagueType,
} from '../../services/api/SportsApiService';
import { BaseWidget, BaseWidgetProps } from './BaseWidget';

interface SportsWidgetProps extends Omit<BaseWidgetProps, 'children'> {
  widget: Widget & { config: SportsConfig };
}

export const SportsWidget: React.FC<SportsWidgetProps> = ({
  widget,
  ...baseProps
}) => {
  const [games, setGames] = useState<GameScore[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [selectedLeague, setSelectedLeague] = useState<LeagueType>(
    widget.config.leagues[0] || 'nhl'
  );

  const config = widget.config;
  const sportsService = new SportsApiService();

  useEffect(() => {
    if (config.leagues.length > 0) {
      fetchGameData();

      // Set up refresh interval (15 minutes default)
      const interval = setInterval(fetchGameData, 15 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [selectedLeague, config.leagues]);

  const fetchGameData = async () => {
    if (config.leagues.length === 0) {
      setError('No leagues configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const gameData = await sportsService.getGameScores(selectedLeague);

      // Filter by favorite teams if configured
      let filteredGames = gameData;
      if (config.favoriteTeams.length > 0) {
        filteredGames = gameData.filter(
          game =>
            config.favoriteTeams.includes(game.homeTeam.id) ||
            config.favoriteTeams.includes(game.awayTeam.id)
        );
      }

      // Sort games: live games first, then by game time
      filteredGames.sort((a, b) => {
        if (a.status === 'live' && b.status !== 'live') return -1;
        if (b.status === 'live' && a.status !== 'live') return 1;
        return a.gameTime.getTime() - b.gameTime.getTime();
      });

      setGames(filteredGames.slice(0, 10)); // Show max 10 games
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch sports data'
      );
    } finally {
      setLoading(false);
    }
  };

  const getLeagueIcon = (league: LeagueType): string => {
    const icons: Record<LeagueType, string> = {
      nhl: '🏒',
      mlb: '⚾',
      'champions-league': '⚽',
    };
    return icons[league] || '🏆';
  };

  const getStatusColor = (status: GameScore['status']): string => {
    switch (status) {
      case 'live':
        return 'text-red-600 dark:text-red-400';
      case 'final':
        return 'text-gray-600 dark:text-gray-400';
      case 'postponed':
        return 'text-yellow-600 dark:text-yellow-400';
      default:
        return 'text-blue-600 dark:text-blue-400';
    }
  };

  const getStatusText = (game: GameScore): string => {
    switch (game.status) {
      case 'live':
        return game.period && game.timeRemaining
          ? `${game.period} ${game.timeRemaining}`
          : 'LIVE';
      case 'final':
        return 'FINAL';
      case 'postponed':
        return 'POSTPONED';
      case 'scheduled':
        return game.gameTime.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
      default:
        return game.status.toUpperCase();
    }
  };

  const getWinnerTeam = (game: GameScore): 'home' | 'away' | 'tie' | null => {
    if (game.status !== 'final') return null;
    if (game.homeScore > game.awayScore) return 'home';
    if (game.awayScore > game.homeScore) return 'away';
    return 'tie';
  };

  const renderGame = (game: GameScore) => {
    const winner = getWinnerTeam(game);
    const isLive = game.status === 'live';

    return (
      <div
        key={game.gameId}
        className={`p-2 rounded border ${isLive ? 'border-red-300 bg-red-50 dark:bg-red-900/20' : 'border-gray-200 dark:border-gray-700'}`}
      >
        {/* Game Status */}
        <div
          className={`text-xs font-medium text-center mb-2 ${getStatusColor(game.status)}`}
        >
          {getStatusText(game)}
          {isLive && <span className="ml-1 animate-pulse">🔴</span>}
        </div>

        {/* Teams and Scores */}
        <div className="space-y-1">
          {/* Away Team */}
          <div className="flex items-center justify-between">
            <div className="flex items-center flex-1">
              <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-xs mr-2">
                {game.awayTeam.abbreviation}
              </div>
              <div
                className={`text-sm ${winner === 'away' ? 'font-bold' : 'font-normal'} text-gray-900 dark:text-gray-100 truncate`}
              >
                {game.awayTeam.name}
              </div>
            </div>
            <div
              className={`text-lg font-bold ${winner === 'away' ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}`}
            >
              {game.awayScore}
            </div>
          </div>

          {/* Home Team */}
          <div className="flex items-center justify-between">
            <div className="flex items-center flex-1">
              <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center text-xs mr-2">
                {game.homeTeam.abbreviation}
              </div>
              <div
                className={`text-sm ${winner === 'home' ? 'font-bold' : 'font-normal'} text-gray-900 dark:text-gray-100 truncate`}
              >
                {game.homeTeam.name}
              </div>
            </div>
            <div
              className={`text-lg font-bold ${winner === 'home' ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}`}
            >
              {game.homeScore}
            </div>
          </div>
        </div>

        {/* Venue */}
        {game.venue && (
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center mt-1 truncate">
            📍 {game.venue}
          </div>
        )}
      </div>
    );
  };

  const renderContent = () => {
    if (config.leagues.length === 0) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">🏆</div>
          <div className="text-sm">No leagues configured</div>
        </div>
      );
    }

    if (loading && games.length === 0) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">{getLeagueIcon(selectedLeague)}</div>
          <div className="text-sm">Loading games...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center text-red-500 dark:text-red-400">
          <div className="text-2xl mb-2">⚠️</div>
          <div className="text-sm">{error}</div>
          <button
            onClick={fetchGameData}
            className="mt-2 px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      );
    }

    if (games.length === 0) {
      return (
        <div className="text-center text-gray-500 dark:text-gray-400">
          <div className="text-2xl mb-2">{getLeagueIcon(selectedLeague)}</div>
          <div className="text-sm">No games today</div>
          {config.favoriteTeams.length > 0 && (
            <div className="text-xs mt-1">Check back later for your teams</div>
          )}
        </div>
      );
    }

    return <div className="space-y-2">{games.map(renderGame)}</div>;
  };

  return (
    <BaseWidget {...baseProps} widget={widget}>
      <div className="h-full flex flex-col">
        {/* League Selector */}
        {config.leagues.length > 1 && (
          <div className="mb-3">
            <div className="flex gap-1">
              {config.leagues.map(league => (
                <button
                  key={league}
                  onClick={() => setSelectedLeague(league)}
                  className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 ${
                    selectedLeague === league
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                  }`}
                >
                  {getLeagueIcon(league)}
                  {league.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Games List */}
        <div className="flex-1 overflow-y-auto">{renderContent()}</div>

        {/* Footer */}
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

export default SportsWidget;
