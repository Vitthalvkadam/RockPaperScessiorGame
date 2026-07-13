import React from 'react';

const HistoryLog = ({ history, onClearHistory }) => {
  if (!history || history.length === 0) {
    return (
      <div className="history-card empty">
        <h3>Match History</h3>
        <p className="empty-text">No matches played yet. Start playing to see your history!</p>
      </div>
    );
  }

  return (
    <div className="history-card">
      <div className="history-header">
        <h3>Match History</h3>
        <button className="clear-history-btn" onClick={onClearHistory} title="Clear history log">
          Clear Log
        </button>
      </div>

      <div className="history-list-wrapper">
        <ul className="history-list">
          {history.map((match, idx) => {
            const isPvpMatch = match.mode === 'pvp';
            let badgeText = '';

            if (match.result === 'win') {
              badgeText = isPvpMatch ? 'P1 Win' : 'Win';
            } else if (match.result === 'lose') {
              badgeText = isPvpMatch ? 'P2 Win' : 'Loss';
            } else {
              badgeText = 'Draw';
            }

            return (
              <li key={match.id || idx} className={`history-item ${match.result} ${match.mode || 'pvc'}`}>
                <div className="match-meta">
                  <span className="match-num">#{history.length - idx}</span>
                  <span className={`mode-badge ${match.mode || 'pvc'}`}>
                    {isPvpMatch ? 'PVP' : 'PVC'}
                  </span>
                </div>
                <span className="match-choices">
                  <span className="choice-indicator player-ch">{match.userChoice}</span>
                  <span className="vs-divider">vs</span>
                  <span className="choice-indicator computer-ch">{match.computerChoice}</span>
                </span>
                <span className={`match-badge ${match.result}`}>
                  {badgeText}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default HistoryLog;
