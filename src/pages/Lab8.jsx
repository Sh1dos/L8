import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Container from '../project/Container';
import { api } from '../API/API';

const Lab8 = () => {
  const [notification, setNotification] = useState('');
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setNotification('Переключились на Лаб 8');
    const timer = setTimeout(() => setNotification(''), 2000);
    
    const checkAdmin = async () => {
      const savedUser = JSON.parse(localStorage.getItem('user'));
      const token = localStorage.getItem('token');
      
      if (!savedUser || !token) {
        navigate('/lab5');
        return;
      }
      
      // Проверяем роль админа
      if (savedUser.role === 'admin') {
        setIsAdmin(true);
        setUser(savedUser);
      } else {
        setNotification('Требуется роль администратора');
      }
    };
    
    checkAdmin();
    
    return () => clearTimeout(timer);
  }, [location.pathname, navigate]);

  return (
    <div>
      {notification && <div className="page-notification">{notification}</div>}
      
      <Container>
        <div className="card" style={{
          background: '#435f7aff',
          color: 'white',
          padding: '30px'
        }}>
          <h2 style={{ textAlign: 'center' }}>Лабораторная 8: Таблицы + Администрирование</h2>
          
          <div style={{ textAlign: 'left', marginTop: '20px' }}>
            {isAdmin ? (
              <div>
                <p><strong>Вы вошли как администратор</strong></p>
                <p>Доступные функции:</p>
                <ul>
                  <li>Управление пользователями (таблица)</li>
                  <li>Управление отзывами (таблица)</li>
                  <li>Сортировка и перетаскивание колонок</li>
                  <li>Действия: Удалить, Заблокировать</li>
                  <li>Динамическая подгрузка данных</li>
                  <li>Адаптивность для мобильных</li>
                </ul>
                
                <div style={{ marginTop: '20px' }}>
                  <button 
                    onClick={() => navigate('/admin/users')}
                    style={{
                      background: '#3498db',
                      color: 'white',
                      padding: '10px 20px',
                      border: 'none',
                      borderRadius: '5px',
                      marginRight: '10px',
                      cursor: 'pointer'
                    }}
                  >
                    Таблица пользователей
                  </button>
                  <button 
                    onClick={() => navigate('/admin/feedbacks')}
                    style={{
                      background: '#9b59b6',
                      color: 'white',
                      padding: '10px 20px',
                      border: 'none',
                      borderRadius: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    Таблица отзывов
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p><strong>Требуется роль администратора</strong></p>
                <p>Войдите под администратором (admin@test.com / Admin)</p>
                <button 
                  onClick={() => navigate('/lab5')}
                  style={{
                    background: '#e74c3c',
                    color: 'white',
                    padding: '10px 20px',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Перейти к авторизации
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Lab8;