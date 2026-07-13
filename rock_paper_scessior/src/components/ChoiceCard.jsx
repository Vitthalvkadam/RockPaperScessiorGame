import React from 'react';
import { playHoverSound } from '../utils/audio';

// Rock: Faceted gem structure
export const RockIcon = () => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="choice-icon">
    <path d="M32 6L54 22L44 54H20L10 22L32 6Z" fill="var(--color-bg-opacity, rgba(249, 115, 22, 0.1))" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M32 6V54" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
    <path d="M10 22H54" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7"/>
    <path d="M20 54L32 22L44 54" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8"/>
  </svg>
);

// Paper: Folded document sheet
export const PaperIcon = () => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="choice-icon">
    <path d="M16 8V56C16 58.2 17.8 60 20 60H44C46.2 60 48 58.2 48 56V20L36 8H20C17.8 8 16 9.8 16 12Z" fill="var(--color-bg-opacity, rgba(6, 182, 212, 0.1))" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M36 8V20H48" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M24 30H40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8"/>
    <path d="M24 38H40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8"/>
    <path d="M24 46H34" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8"/>
  </svg>
);

// Scissors: Crossed cutting shears
export const ScissorsIcon = () => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="choice-icon">
    <circle cx="22" cy="46" r="7" fill="var(--color-bg-opacity, rgba(139, 92, 246, 0.1))" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="42" cy="46" r="7" fill="var(--color-bg-opacity, rgba(139, 92, 246, 0.1))" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M27 40L48 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M37 40L16 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="32" cy="32" r="2.5" fill="currentColor"/>
  </svg>
);

export const getIcon = (choice) => {
  switch (choice) {
    case 'rock':
      return <RockIcon />;
    case 'paper':
      return <PaperIcon />;
    case 'scissors':
      return <ScissorsIcon />;
    default:
      return null;
  }
};

const ChoiceCard = ({ choice, onClick, disabled, selected, isMuted }) => {
  const label = choice.charAt(0).toUpperCase() + choice.slice(1);
  const shortcutKey = choice.charAt(0).toUpperCase();

  return (
    <button
      id={`choice-${choice}`}
      type="button"
      className={`choice-card ${choice} ${selected ? 'selected' : ''}`}
      onClick={() => onClick(choice)}
      onMouseEnter={() => playHoverSound(isMuted)}
      disabled={disabled}
      aria-label={label}
    >
      <span className="kbd-badge" title={`Press keyboard key ${shortcutKey}`}>
        {shortcutKey}
      </span>
      <div className="icon-wrapper">
        {getIcon(choice)}
      </div>
      <span className="choice-label">{label}</span>
    </button>
  );
};

export default ChoiceCard;
