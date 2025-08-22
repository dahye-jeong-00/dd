import React from 'react';

const Obstacle = ({ obstacle }) => {
  return (
    <div
      className="obstacle"
      style={{
        left: `${obstacle.x}px`,
        top: `${obstacle.y}px`,
      }}
    ></div>
  );
};

export default Obstacle;
