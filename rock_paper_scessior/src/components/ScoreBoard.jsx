import React from 'react';

const ScoreBoard = ({
  gameMode,
  userScore,
  computerScore,
  drawsCount,
  p1Score,
  p2Score,
  pvpDraws,
  matchCap,
}) => {
  const isPvp = gameMode === 'pvp';

  const score1 = isPvp ? p1Score : userScore;
  const score2 = isPvp ? p2Score : computerScore;
  const draws = isPvp ? pvpDraws : drawsCount;

  const label1 = isPvp ? 'PLAYER 1' : 'PLAYER';
  const label2 = isPvp ? 'PLAYER 2' : 'COMPUTER';

  const renderProgressBar = (score) => {
    if (!matchCap || matchCap <= 0) return null;
    const percentage = Math.min((score / matchCap) * 100, 100);
    return (
      <div className="score-progress-container">
        <div className="score-progress-track">
          <div className="score-progress-fill" style={{ width: `${percentage}%` }} />
        </div>
        <span className="score-progress-label">Goal: {matchCap}</span>
      </div>
    );
  };

  return (
    <div className={`scoreboard-container ${gameMode} ${matchCap > 0 ? 'championship-active' : ''}`}>
      <div className="score-card player">
        <span className="score-label">{label1}</span>
        <span key={score1} className="score-value player-score animate-pop">
          {score1}
        </span>
        {renderProgressBar(score1)}
      </div>

      <div className="score-card draws">
        <span className="score-label">DRAWS</span>
        <span key={draws} className="score-value draws-score animate-pop">
          {draws}
        </span>
      </div>

      <div className="score-card computer">
        <span className="score-label">{label2}</span>
        <span key={score2} className="score-value computer-score animate-pop">
          {score2}
        </span>
        {renderProgressBar(score2)}
      </div>
    </div>
  );
};

export default ScoreBoard;
