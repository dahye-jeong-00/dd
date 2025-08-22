'''import React, { useState, useEffect, useRef, useCallback } from 'react';
import Player from './Player';
import Obstacle from './Obstacle';

const GAME_WIDTH = window.innerWidth;
const GAME_HEIGHT = window.innerHeight;
const PLAYER_WIDTH = 50;
const OBSTACLE_WIDTH = 50;
const PLAYER_SPEED = 10;
const OBSTACLE_SPEED = 5;
const OBSTACLE_INTERVAL = 1000;

const Game = () => {
  const [playerPosition, setPlayerPosition] = useState(GAME_WIDTH / 2);
  const [obstacles, setObstacles] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const requestRef = useRef();
  const obstacleIntervalRef = useRef();
  const moveLeftRef = useRef(false);
  const moveRightRef = useRef(false);

  const togglePause = useCallback(() => {
    if (gameOver) return;
    setIsPaused(prev => !prev);
  }, [gameOver]);

  const handleRestart = () => {
    setPlayerPosition(GAME_WIDTH / 2);
    setObstacles([]);
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
  };

  // Game Loop
  const gameLoop = useCallback(() => {
    if (isPaused || gameOver) {
      requestRef.current = requestAnimationFrame(gameLoop);
      return;
    }

    // Move Player
    setPlayerPosition(prev => {
      if (moveLeftRef.current && prev > 0) {
        return Math.max(0, prev - PLAYER_SPEED);
      }
      if (moveRightRef.current && prev < GAME_WIDTH - PLAYER_WIDTH) {
        return Math.min(GAME_WIDTH - PLAYER_WIDTH, prev + PLAYER_SPEED);
      }
      return prev;
    });

    // Move Obstacles & Check Collision/Score
    setObstacles(prevObstacles => {
      const newObstacles = [];
      let collisionDetected = false;

      prevObstacles.forEach(obstacle => {
        const newY = obstacle.y + OBSTACLE_SPEED;

        // Collision check
        const playerX = playerPosition + PLAYER_WIDTH / 2;
        const obstacleX = obstacle.x + OBSTACLE_WIDTH / 2;
        const distance = Math.sqrt(Math.pow(playerX - obstacleX, 2) + Math.pow((GAME_HEIGHT - PLAYER_WIDTH) - (newY + OBSTACLE_WIDTH/2), 2));
        
        if (distance < (PLAYER_WIDTH / 2) + (OBSTACLE_WIDTH / 2)) {
          collisionDetected = true;
        }

        if (newY < GAME_HEIGHT) {
          newObstacles.push({ ...obstacle, y: newY });
        } else {
          setScore(prevScore => prevScore + 1);
        }
      });

      if (collisionDetected) {
        setGameOver(true);
      }

      return newObstacles;
    });

    requestRef.current = requestAnimationFrame(gameLoop);
  }, [isPaused, gameOver, playerPosition]);

  // Obstacle Generation
  useEffect(() => {
    if (isPaused || gameOver) {
      clearInterval(obstacleIntervalRef.current);
      return;
    }
    obstacleIntervalRef.current = setInterval(() => {
      const newObstacle = {
        id: Date.now(),
        x: Math.random() * (GAME_WIDTH - OBSTACLE_WIDTH),
        y: 0,
      };
      setObstacles(prev => [...prev, newObstacle]);
    }, OBSTACLE_INTERVAL);

    return () => clearInterval(obstacleIntervalRef.current);
  }, [isPaused, gameOver]);

  // Start Game Loop
  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameLoop]);

  // Event Listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') moveLeftRef.current = true;
      if (e.key === 'ArrowRight') moveRightRef.current = true;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      }
    };
    const handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft') moveLeftRef.current = false;
      if (e.key === 'ArrowRight') moveRightRef.current = false;
    };

    const handleTouchStart = (e) => {
        const touchX = e.touches[0].clientX;
        if (touchX < window.innerWidth / 2) {
            moveLeftRef.current = true;
        } else {
            moveRightRef.current = true;
        }
    };

    const handleTouchEnd = () => {
        moveLeftRef.current = false;
        moveRightRef.current = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [togglePause]);

  return (
    <div className="game-container">
      <div className="score">Score: {score}</div>
      <button className="pause-button" onClick={togglePause}>
        {isPaused ? 'Resume' : 'Pause'}
      </button>
      <Player playerPosition={playerPosition} />
      {obstacles.map(obstacle => (
        <Obstacle key={obstacle.id} obstacle={obstacle} />
      ))}
      {gameOver && (
        <div className="game-over">
          <h2>Game Over</h2>
          <button onClick={handleRestart}>다시 시작하기</button>
        </div>
      )}
    </div>
  );
};

export default Game;
''