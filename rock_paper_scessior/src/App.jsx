import React, { useState, useEffect } from 'react';
import ScoreBoard from './components/ScoreBoard';
import ChoiceCard from './components/ChoiceCard';
import GameResult from './components/GameResult';
import HistoryLog from './components/HistoryLog';
import ConfettiCanvas from './components/ConfettiCanvas';
import {
  playSelectSound,
  playWinSound,
  playLoseSound,
  playDrawSound,
  playChampionshipWinSound,
} from './utils/audio';
import './App.css';

const CHOICES = ['rock', 'paper', 'scissors'];

function App() {
  // Game settings
  const [gameMode, setGameMode] = useState(() => {
    return localStorage.getItem('rps_gameMode') || 'pvc';
  });
  const [matchCap, setMatchCap] = useState(() => {
    const saved = localStorage.getItem('rps_matchCap');
    return saved ? parseInt(saved, 10) : 0; // default 0 is Endless
  });
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('rps_isMuted') === 'true';
  });

  // Score states - PvC Mode
  const [userScore, setUserScore] = useState(() => {
    const saved = localStorage.getItem('rps_userScore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [computerScore, setComputerScore] = useState(() => {
    const saved = localStorage.getItem('rps_computerScore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [drawsCount, setDrawsCount] = useState(() => {
    const saved = localStorage.getItem('rps_drawsCount');
    return saved ? parseInt(saved, 10) : 0;
  });

  // Score states - PvP Mode
  const [p1Score, setP1Score] = useState(() => {
    const saved = localStorage.getItem('rps_p1Score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [p2Score, setP2Score] = useState(() => {
    const saved = localStorage.getItem('rps_p2Score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [pvpDraws, setPvpDraws] = useState(() => {
    const saved = localStorage.getItem('rps_pvpDraws');
    return saved ? parseInt(saved, 10) : 0;
  });

  // History log
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('rps_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Active round selection states
  const [userChoice, setUserChoice] = useState(null); 
  const [computerChoice, setComputerChoice] = useState(null); 
  const [gameResult, setGameResult] = useState(null); 

  // Turn tracking for PvP
  const [pvpTurn, setPvpTurn] = useState(1);
  const [p1TempChoice, setP1TempChoice] = useState(null);

  // Audio/Visual Feedback states
  const [isShake, setIsShake] = useState(false);
  const [showChampionModal, setShowChampionModal] = useState(false);
  const [championWinner, setChampionWinner] = useState(null); // 'player', 'computer', 'p1', 'p2'

  // Sync settings
  useEffect(() => {
    localStorage.setItem('rps_gameMode', gameMode);
  }, [gameMode]);

  useEffect(() => {
    localStorage.setItem('rps_matchCap', matchCap);
  }, [matchCap]);

  useEffect(() => {
    localStorage.setItem('rps_isMuted', isMuted);
  }, [isMuted]);

  useEffect(() => {
    localStorage.setItem('rps_userScore', userScore);
    localStorage.setItem('rps_computerScore', computerScore);
    localStorage.setItem('rps_drawsCount', drawsCount);
  }, [userScore, computerScore, drawsCount]);

  useEffect(() => {
    localStorage.setItem('rps_p1Score', p1Score);
    localStorage.setItem('rps_p2Score', p2Score);
    localStorage.setItem('rps_pvpDraws', pvpDraws);
  }, [p1Score, p2Score, pvpDraws]);

  useEffect(() => {
    localStorage.setItem('rps_history', JSON.stringify(history));
  }, [history]);

  // Keyboard Event Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showChampionModal) return;

      const key = e.key.toLowerCase();
      
      // Spacebar to play next round
      if (key === ' ' && userChoice) {
        e.preventDefault();
        handlePlayAgain();
        return;
      }

      // Block choices if already resolved
      if (userChoice) return;

      if (key === 'r') handleSelectChoice('rock');
      if (key === 'p') handleSelectChoice('paper');
      if (key === 's') handleSelectChoice('scissors');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [userChoice, pvpTurn, p1TempChoice, gameMode, showChampionModal, isMuted]);

  // Determine winner helper
  const determineWinner = (player1, player2) => {
    if (player1 === player2) return 'draw';
    if (
      (player1 === 'rock' && player2 === 'scissors') ||
      (player1 === 'paper' && player2 === 'rock') ||
      (player1 === 'scissors' && player2 === 'paper')
    ) {
      return 'win'; // Player 1 / You win
    }
    return 'lose'; // Player 2 / Computer wins
  };

  // Switch game modes
  const handleSwitchMode = (mode) => {
    if (mode !== gameMode) {
      setGameMode(mode);
      handlePlayAgain();
    }
  };

  // Handle cap selector changes
  const handleSetMatchCap = (cap) => {
    setMatchCap(cap);
    handlePlayAgain();
    // Reset score counts when target changes to prevent instant triggers
    resetScoresOnly();
  };

  // Trigger feedback based on outcome
  const triggerRoundFeedback = (result, nextUserScore, nextComputerScore, nextP1Score, nextP2Score) => {
    const isPvc = gameMode === 'pvc';
    
    // Check if round win meets matchCap limit
    if (matchCap > 0) {
      if (isPvc) {
        if (nextUserScore === matchCap) {
          triggerChampionship('player');
          return;
        } else if (nextComputerScore === matchCap) {
          triggerChampionship('computer');
          return;
        }
      } else {
        if (nextP1Score === matchCap) {
          triggerChampionship('p1');
          return;
        } else if (nextP2Score === matchCap) {
          triggerChampionship('p2');
          return;
        }
      }
    }

    // Play standard audio and shake screen on loss/draw
    if (result === 'win') {
      playWinSound(isMuted);
    } else if (result === 'lose') {
      playLoseSound(isMuted);
      triggerScreenShake();
    } else {
      playDrawSound(isMuted);
      triggerScreenShake();
    }
  };

  const triggerScreenShake = () => {
    setIsShake(true);
    setTimeout(() => setIsShake(false), 350);
  };

  const triggerChampionship = (winner) => {
    setChampionWinner(winner);
    setShowChampionModal(true);
    playChampionshipWinSound(isMuted);
  };

  // Handle active choices
  const handleSelectChoice = (choice) => {
    playSelectSound(isMuted);

    if (gameMode === 'pvc') {
      const randomCompChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];
      const result = determineWinner(choice, randomCompChoice);

      setUserChoice(choice);
      setComputerChoice(randomCompChoice);
      setGameResult(result);

      let nextUserScore = userScore;
      let nextComputerScore = computerScore;

      if (result === 'win') {
        nextUserScore += 1;
        setUserScore(nextUserScore);
      } else if (result === 'lose') {
        nextComputerScore += 1;
        setComputerScore(nextComputerScore);
      } else {
        setDrawsCount((prev) => prev + 1);
      }

      const newMatch = {
        id: Date.now().toString(),
        mode: 'pvc',
        userChoice: choice,
        computerChoice: randomCompChoice,
        result: result,
      };
      setHistory((prev) => [newMatch, ...prev].slice(0, 50));

      triggerRoundFeedback(result, nextUserScore, nextComputerScore, p1Score, p2Score);
    } else {
      // PvP Turn-Based Mode
      if (pvpTurn === 1) {
        setP1TempChoice(choice);
        setPvpTurn(2);
      } else if (pvpTurn === 2) {
        const result = determineWinner(p1TempChoice, choice);

        setUserChoice(p1TempChoice);
        setComputerChoice(choice);
        setGameResult(result);
        setPvpTurn(0);

        let nextP1Score = p1Score;
        let nextP2Score = p2Score;

        if (result === 'win') {
          nextP1Score += 1;
          setP1Score(nextP1Score);
        } else if (result === 'lose') {
          nextP2Score += 1;
          setP2Score(nextP2Score);
        } else {
          setPvpDraws((prev) => prev + 1);
        }

        const newMatch = {
          id: Date.now().toString(),
          mode: 'pvp',
          userChoice: p1TempChoice,
          computerChoice: choice,
          result: result,
      };
        setHistory((prev) => [newMatch, ...prev].slice(0, 50));

        triggerRoundFeedback(result, userScore, computerScore, nextP1Score, nextP2Score);
      }
    }
  };

  // Play Again trigger (next round)
  const handlePlayAgain = () => {
    setUserChoice(null);
    setComputerChoice(null);
    setGameResult(null);
    setPvpTurn(1);
    setP1TempChoice(null);
  };

  const resetScoresOnly = () => {
    setUserScore(0);
    setComputerScore(0);
    setDrawsCount(0);
    setP1Score(0);
    setP2Score(0);
    setPvpDraws(0);
  };

  // Reset core game states
  const handleResetGame = () => {
    const hasPvCScores = userScore > 0 || computerScore > 0 || drawsCount > 0;
    const hasPvPScores = p1Score > 0 || p2Score > 0 || pvpDraws > 0;
    
    if (hasPvCScores || hasPvPScores || history.length > 0) {
      const confirmReset = window.confirm(
        `Are you sure you want to reset all scores and the match history log?`
      );
      if (!confirmReset) return;
    }

    resetScoresOnly();
    setHistory([]);
    handlePlayAgain();
  };

  const handleStartNewChampionship = () => {
    resetScoresOnly();
    setShowChampionModal(false);
    setChampionWinner(null);
    handlePlayAgain();
  };

  const handleClearHistory = () => {
    const confirmClear = window.confirm('Clear your match history log? (Scores will be preserved)');
    if (confirmClear) {
      setHistory([]);
    }
  };

  return (
    <div className={`app-wrapper ${isShake ? 'shake-screen' : ''}`}>
      {/* Fullscreen Champion Victory Confetti */}
      {showChampionModal && <ConfettiCanvas />}

      <header className="app-header">
        {/* Audio Mute controls */}
        <button
          type="button"
          className={`mute-btn ${isMuted ? 'muted' : ''}`}
          onClick={() => setIsMuted(!isMuted)}
          title={isMuted ? 'Unmute sounds' : 'Mute sounds'}
        >
          {isMuted ? (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M3.63 3.63L2.05 5.21 7.84 11H5v4h4l5 5v-5.83l4.28 4.28c-.37.26-.77.47-1.21.61v2.05c1-.21 1.91-.67 2.68-1.31l1.63 1.63 1.58-1.58L3.63 3.63zM12 15.17l-3.17-3.17H9v-1h.17l-2-2H5v1h1v1.17l-2-2H4v1H3v1h1v.17l-2-2H2v1h1v1H2v3.17l1.17-1.17H3.63z M19 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm-2.5-6.97v2.05c2.94.73 5 3.39 5 6.92 0 1.25-.33 2.42-.9 3.44l1.49 1.49C23.23 17.21 24 14.7 24 12c0-5.52-4.03-10.05-9.5-10.97zM14 3.23v4.47l-4-4L14 3.23z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.03zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
            </svg>
          )}
        </button>

        <h1 className="game-title">
          ROCK <span className="title-divider">•</span> PAPER <span className="title-divider">•</span> SCISSORS
        </h1>
        <p className="game-subtitle">Play against the AI or challenge a friend locally</p>

        {/* Configurations grid (Mode tabs + goal selector) */}
        <div className="configs-layout">
          <div className="mode-selector-container">
            <button
              type="button"
              className={`mode-tab-btn ${gameMode === 'pvc' ? 'active' : ''}`}
              onClick={() => handleSwitchMode('pvc')}
            >
              Player vs Computer
            </button>
            <button
              type="button"
              className={`mode-tab-btn ${gameMode === 'pvp' ? 'active' : ''}`}
              onClick={() => handleSwitchMode('pvp')}
            >
              Player vs Player
            </button>
          </div>

          <div className="cap-selector-container">
            <label htmlFor="goal-select" className="goal-select-label">GOAL</label>
            <select
              id="goal-select"
              value={matchCap}
              onChange={(e) => handleSetMatchCap(parseInt(e.target.value, 10))}
              className="goal-dropdown"
            >
              <option value={0}>Endless</option>
              <option value={3}>First to 3</option>
              <option value={5}>First to 5</option>
              <option value={10}>First to 10</option>
            </select>
          </div>
        </div>
      </header>

      <main className="app-content">
        <ScoreBoard
          gameMode={gameMode}
          userScore={userScore}
          computerScore={computerScore}
          drawsCount={drawsCount}
          p1Score={p1Score}
          p2Score={p2Score}
          pvpDraws={pvpDraws}
          matchCap={matchCap}
        />

        <div className="game-grid-layout">
          {/* Active play arena */}
          <div className="play-arena">
            {!userChoice ? (
              <div className="selection-screen">
                {gameMode === 'pvc' ? (
                  <>
                    <h2 className="section-title animate-fade-in">MAKE YOUR MOVE</h2>
                    <div className="choices-grid animate-fade-in">
                      {CHOICES.map((choice) => (
                        <ChoiceCard
                          key={choice}
                          choice={choice}
                          onClick={handleSelectChoice}
                          disabled={false}
                          selected={false}
                          isMuted={isMuted}
                        />
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="pvp-screen-transition">
                    {pvpTurn === 1 ? (
                      <>
                        <h2 className="section-title">PLAYER 1: MAKE YOUR MOVE</h2>
                        <p className="pvp-instructions">Player 2, look away! Selection will be hidden.</p>
                        <div className="choices-grid">
                          {CHOICES.map((choice) => (
                            <ChoiceCard
                              key={choice}
                              choice={choice}
                              onClick={handleSelectChoice}
                              disabled={false}
                              selected={false}
                              isMuted={isMuted}
                            />
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <h2 className="section-title">PLAYER 2: MAKE YOUR MOVE</h2>
                        <p className="pvp-instructions player2-prompt">
                          Player 1 has locked their choice. Player 2, pick your counter!
                        </p>
                        <div className="choices-grid">
                          {CHOICES.map((choice) => (
                            <ChoiceCard
                              key={choice}
                              choice={choice}
                              onClick={handleSelectChoice}
                              disabled={false}
                              selected={false}
                              isMuted={isMuted}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <GameResult
                gameMode={gameMode}
                userChoice={userChoice}
                computerChoice={computerChoice}
                result={gameResult}
                onPlayAgain={handlePlayAgain}
              />
            )}
          </div>

          {/* History Panel */}
          <div className="history-sidebar">
            <HistoryLog
              history={history}
              onClearHistory={handleClearHistory}
            />
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <button
          type="button"
          className="reset-btn"
          onClick={handleResetGame}
          title="Reset all scores and match history"
        >
          Reset Game
        </button>
      </footer>

      {/* Championship Winner Fullscreen Modal */}
      {showChampionModal && (
        <div className="champion-modal-overlay">
          <div className="champion-modal-card animate-pop">
            <div className="trophy-container">
              <svg viewBox="0 0 64 64" className="gold-trophy">
                <path d="M12 12h40v12c0 11-9 20-20 20s-20-9-20-20V12z" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
                <path d="M32 44v10M20 54h24" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
                <path d="M12 16H4c-2.2 0-4 1.8-4 4v4c0 4.4 3.6 8 8 8h4v-16zM52 16h8c2.2 0 4 1.8 4 4v4c0 4.4-3.6 8-8 8h-4v-16z" fill="#f59e0b" stroke="#d97706" strokeWidth="2.5" />
                <path d="M26 24h12" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
              </svg>
            </div>
            <h2 className="champion-title">CHAMPIONSHIP VICTORY!</h2>
            <p className="champion-subtitle">
              {championWinner === 'player' && 'You have defeated the AI and claimed the crown! 👑'}
              {championWinner === 'computer' && 'The AI has dominated the arena. Try again! 🤖'}
              {championWinner === 'p1' && 'Player 1 is the Grand Champion! 👑'}
              {championWinner === 'p2' && 'Player 2 is the Grand Champion! 👑'}
            </p>
            <div className="champion-stats">
              <div className="stat-row">
                <span>Goal Target</span>
                <strong>{matchCap} wins</strong>
              </div>
              <div className="stat-row">
                <span>Final Score</span>
                {gameMode === 'pvc' ? (
                  <strong>{userScore} - {computerScore}</strong>
                ) : (
                  <strong>{p1Score} - {p2Score}</strong>
                )}
              </div>
            </div>
            <button className="champion-action-btn" onClick={handleStartNewChampionship}>
              START NEW CHAMPIONSHIP
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
