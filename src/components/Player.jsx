import React from 'react';

const Player = ({ playerPosition }) => {
  return (
    <div
      className="player"
      style={{ left: `${playerPosition}px` }}
    ></div>
  );
};

export default Player;
