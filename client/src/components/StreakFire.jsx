/*
 * From Uiverse.io by Admin12121 - https://uiverse.io/Admin12121/selfish-starfish-81
 * MIT License, Copyright (c) Admin12121 (Admin12121)
 */
import "./StreakFire.css";

function StreakFire({ streak }) {
  return (
    <div
      aria-label={`${streak} day streak`}
      className="streak-fire"
      role="img"
    >
      <div className="streak-fire-left">
        <div className="streak-fire-main" />
        <div className="streak-fire-particle" />
      </div>
      <div className="streak-fire-center">
        <div className="streak-fire-main" />
        <div className="streak-fire-particle" />
      </div>
      <div className="streak-fire-right">
        <div className="streak-fire-main" />
        <div className="streak-fire-particle" />
      </div>
      <div className="streak-fire-bottom">
        <div className="streak-fire-main" />
      </div>
      <span aria-hidden="true" className="streak-fire-count">
        {streak}
      </span>
    </div>
  );
}

export default StreakFire;
