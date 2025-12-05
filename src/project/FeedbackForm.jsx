import React from 'react';
import { useForm } from 'react-hook-form';
import { useCallback } from 'react';
import './FeedbackForm.css';
import { api } from '../API/API'; 

const FeedbackForm = ({ onAddFeedback, currentUser }) => {  
  const { 
    register, 
    handleSubmit, 
    formState: { errors },
    setValue,
    reset
  } = useForm();

  React.useEffect(() => {
    if (currentUser) {
      setValue('name', currentUser.username);
    }
  }, [currentUser, setValue]);

  const onSubmit = useCallback(async (data) => {
    try {
      const token = localStorage.getItem('token');
      const feedbackWithMeta = {
        ...data,
        date: new Date().toLocaleDateString()
      };
      
      const result = await api.createFeedback(feedbackWithMeta, token); 
      onAddFeedback(result); 
    } catch (error) {
      console.error('Ошибка отправки отзыва:', error);
      alert('Не удалось отправить отзыв');
    }
  }, [onAddFeedback, reset]);

  return (
    <div className="feedback-form">
      <h3>Форма обратной связи</h3>
      
      <form onSubmit={handleSubmit(onSubmit)}>
        {!currentUser ? (
          <div className="form-group">
            <label>Ваше имя</label>
            <input
              type="text"
              {...register('name', {
                required: 'Имя обязательно'
              })}
            />
            {errors.name && <span className="error">{errors.name.message}</span>}
          </div>
        ) : (
          <div className="form-group">
            <label>Ваше имя</label>
            <div className='user-name-display'>
              <strong>{currentUser.username}</strong>
            </div>
            <input type="hidden" {...register('name')} />
          </div>
        )}
        
        <div className="form-group">
          <label>Ваш отзыв</label>
          <textarea
            rows="3"
            {...register('message', {
              required: 'Отзыв обязателен'
            })}
          />
          {errors.message && <span className="error">{errors.message.message}</span>}
        </div>

        <button type="submit" className="submit-btn">
          Отправить отзыв
        </button>
      </form>
    </div>
  );
};

export default FeedbackForm;