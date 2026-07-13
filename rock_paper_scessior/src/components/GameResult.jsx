import React from 'react';
import { getIcon } from './ChoiceCard';

const GameResult = ({
  gameMode,
  userChoice,
  computerChoice,
  result,
  onPlayAgain,
}) => {
  const isPvp = gameMode === 'pvp';

  let resultMessage = '';
  let resultClass = '';

  if (result === 'win') {
    resultMessage = isPvp ? 'PLAYER 1 WINS!' : 'YOU WIN!';
    resultClass = 'win';
  } else if (result === 'lose') {
    resultMessage = isPvp ? 'PLAYER 2 WINS!' : 'YOU LOSE';
    resultClass = 'lose';
  } else {
    resultMessage = "IT'S A DRAW";
    resultClass = 'draw';
  }

  const title1 = isPvp ? 'PLAYER 1 PICKED' : 'YOU PICKED';
  const title2 = isPvp ? 'PLAYER 2 PICKED' : 'COMPUTER PICKED';

  return (
    <div className={`results-screen ${resultClass}`}>
      <div className="choices-comparison">
        {/* User / Player 1 Choice */}
        <div className={`choice-view user-view ${result === 'win' ? 'winner' : ''}`}>
          <span className="view-title">{title1}</span>
          <div className={`result-icon-circle ${userChoice}`}>
            {getIcon(userChoice)}
          </div>
          <span className="choice-name">{userChoice}</span>
        </div>

        {/* VS / Result Middle Section */}
        <div className="result-center-panel">
          <div className="vs-badge">VS</div>
          <h2 className="result-title-text animate-fade-in">{resultMessage}</h2>
          <button className="play-again-btn" onClick={onPlayAgain}>
            PLAY AGAIN
          </button>
        </div>

        {/* Computer / Player 2 Choice */}
        <div className={`choice-view computer-view ${result === 'lose' ? 'winner' : ''}`}>
          <span className="view-title">{title2}</span>
          <div className={`result-icon-circle ${computerChoice}`}>
            {getIcon(computerChoice)}
          </div>
          <span className="choice-name">{computerChoice}</span>
        </div>
      </div>
    </div>
  );
};

export default GameResult;
