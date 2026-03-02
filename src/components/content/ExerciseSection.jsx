import React from 'react';

const ExerciseSection = ({ exercises }) => {
  if (!exercises || exercises.length === 0) {
    return null;
  }

  return (
    <div className="exercise-section">
      <h2>练习题</h2>
      <div className="exercises-content">
        {exercises.map((exercise, index) => (
          <div key={index} className="exercise-item">
            <h3>{exercise.title}</h3>
            <div
              className="exercise-content"
              dangerouslySetInnerHTML={{ __html: exercise.content }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExerciseSection;
