import React, { useState, useEffect } from 'react';
import { Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import VirtualizedUserTable from '../project/VirtualizedUserTable';
import { api } from '../API/API';

const AdminUsers = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      navigate('/lab5');
      return;
    }
    loadUsers();
  }, [navigate]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      // ТЕСТОВЫЕ ДАННЫЕ, ЕСЛИ СЕРВЕР НЕ РАБОТАЕТ
      if (!token) {
        const mockUsers = Array.from({ length: 50 }, (_, i) => ({
          id: i + 2,
          username: `User${i + 1}`,
          email: `user${i + 1}@test.com`,
          role: i % 10 === 0 ? 'admin' : 'user',
          isActive: i % 4 !== 0
        }));
        setUsers(mockUsers);
        setLoading(false);
        return;
      }

      const data = await api.getUsers(token);
      const currentUser = JSON.parse(localStorage.getItem('user'));
      setUsers(data.filter(u => u.id !== currentUser.id));
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      // Фолбэк на мок данные
      const mockUsers = Array.from({ length: 50 }, (_, i) => ({
        id: i + 2,
        username: `User${i + 1}`,
        email: `user${i + 1}@test.com`,
        role: 'user',
        isActive: true
      }));
      setUsers(mockUsers);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const result = await api.toggleBlockUser(userId, token);
        if (result.success) {
          setUsers(prev => prev.map(u => 
            u.id === userId ? { ...u, isActive: result.user.isActive } : u
          ));
        }
      } else {
        // Мок блокировка
        setUsers(prev => prev.map(u => 
          u.id === userId ? { ...u, isActive: !u.isActive } : u
        ));
      }
    } catch (error) {
      console.error('Ошибка блокировки:', error);
    }
  };

  const handleDelete = (userId) => {
    if (window.confirm('Удалить пользователя?')) {
      setUsers(prev => prev.filter(u => u.id !== userId));
    }
  };

  return (
    <Container maxWidth="xl" style={{ padding: '20px 0' }}>
      <Typography variant="h4" style={{ marginBottom: '20px' }}>
        Пользователи ({users.length})
      </Typography>
      
      <VirtualizedUserTable
        users={users}
        loading={loading}
        onBlockToggle={handleToggleBlock}
        onDelete={handleDelete}
      />
      
      <button 
        onClick={() => navigate('/lab8')}
        style={{
          marginTop: '20px',
          padding: '10px 20px',
          background: '#9b59b6',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer'
        }}
      >
        ← Назад
      </button>
    </Container>
  );
};

export default AdminUsers;