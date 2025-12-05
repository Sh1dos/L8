import React from 'react';
import './FeedbackList.css';

const FeedbackList = ({ feedbacks, onDeleteFeedback, currentUser }) => {
  const isAdmin = currentUser?.role === 'admin';
  
  if (feedbacks.length === 0) {
    return (
      <div className="feedback-list">
        <h3>Список отзывов</h3>
        <p>Пока нет отзывов</p>
      </div>
    );
  }

  return (
    <div className="feedback-list">
      <h3>Список отзывов ({feedbacks.length})</h3>
      
      <div className="feedbacks-container">
        {feedbacks.map(feedback => (
          <div key={feedback.id} className="feedback-item">
            <div className="feedback-header">
              <strong>{feedback.name || "Без имени"}</strong>
              <span>{feedback.date}</span>
            </div>
            
            <div className="feedback-message">
              {feedback.message || "Пустой отзыв"}
            </div>
            
            {/* Кнопка удаления ТОЛЬКО для админа */}
            {isAdmin && (
              <button 
                onClick={() => onDeleteFeedback(feedback.id)}
                className="delete-btn"
              >
                Удалить
              </button>
            )}
            
            {/* Для обычных пользователей - только просмотр */}
            {!isAdmin && currentUser && (
              <div className="readonly-note">
                Только для просмотра
              </div>
            )}

            <div style={{display: 'none'}}>
              {JSON.stringify(feedback)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeedbackList;