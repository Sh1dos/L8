import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';

const VirtualizedUserTable = ({ users = [], loading, onBlockToggle, onDelete }) => {
  const [orderBy, setOrderBy] = useState('id');
  const [order, setOrder] = useState('asc');
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef(null);
  
  const ROW_HEIGHT = 60;
  const VISIBLE_BUFFER = 5;

  // БЕЗОПАСНАЯ СОРТИРОВКА
  const sortedUsers = useMemo(() => {
    if (!Array.isArray(users) || users.length === 0) return [];
    
    return [...users].sort((a, b) => {
      if (orderBy === 'isActive') {
        const aVal = a.isActive ? 1 : 0;
        const bVal = b.isActive ? 1 : 0;
        return order === 'asc' ? aVal - bVal : bVal - aVal;
      }
      if (typeof a[orderBy] === 'string') {
        return order === 'asc' 
          ? a[orderBy].localeCompare(b[orderBy])
          : b[orderBy].localeCompare(a[orderBy]);
      }
      return order === 'asc' ? a[orderBy] - b[orderBy] : b[orderBy] - a[orderBy];
    });
  }, [users, orderBy, order]);

  // РАСЧЕТ ВИДИМЫХ СТРОК
  const { startIndex, endIndex, visibleRows } = useMemo(() => {
    if (!containerRef.current || sortedUsers.length === 0) {
      return { startIndex: 0, endIndex: 0, visibleRows: [] };
    }

    const containerHeight = containerRef.current.clientHeight;
    const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - VISIBLE_BUFFER);
    const endIndex = Math.min(
      sortedUsers.length,
      startIndex + Math.ceil(containerHeight / ROW_HEIGHT) + (VISIBLE_BUFFER * 2)
    );

    const visibleRows = [];
    for (let i = startIndex; i < endIndex; i++) {
      visibleRows.push({
        index: i,
        user: sortedUsers[i],
        top: i * ROW_HEIGHT
      });
    }

    return { startIndex, endIndex, visibleRows };
  }, [scrollTop, sortedUsers]);

  // ОБРАБОТЧИК СКРОЛЛА
  const handleScroll = useCallback((e) => {
    setScrollTop(e.target.scrollTop);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  // ЗАГРУЗКА
  if (loading) {
    return (
      <div style={{ 
        padding: '40px', 
        textAlign: 'center',
        background: '#f8f9fa',
        borderRadius: '8px'
      }}>
        <div style={{ fontSize: '18px', color: '#6c757d' }}>Загрузка пользователей...</div>
      </div>
    );
  }

  // НЕТ ДАННЫХ
  if (sortedUsers.length === 0) {
    return (
      <div style={{ 
        padding: '40px', 
        textAlign: 'center',
        background: '#fff3cd',
        borderRadius: '8px',
        border: '1px solid #ffeaa7'
      }}>
        <div style={{ fontSize: '18px', color: '#856404' }}>Нет пользователей для отображения</div>
      </div>
    );
  }

  // КОЛОНКИ
  const columns = [
    { id: 'id', label: 'ID', width: 80, sortable: true },
    { id: 'username', label: 'Имя', width: 150, sortable: true },
    { id: 'email', label: 'Email', width: 200, sortable: true },
    { id: 'role', label: 'Роль', width: 100, sortable: false },
    { id: 'isActive', label: 'Статус', width: 120, sortable: true },
    { id: 'actions', label: 'Действия', width: 120, sortable: false }
  ];

  // ОБЩАЯ ШИРИНА
  const totalWidth = columns.reduce((sum, col) => sum + col.width, 0);

  return (
    <div style={{ 
      background: 'white',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '1px solid #dee2e6',
      boxShadow: '0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)'
    }}>
      {/* ЗАГОЛОВОК ТАБЛИЦЫ */}
      <div style={{ 
        display: 'flex',
        background: '#f8f9fa',
        borderBottom: '2px solid #dee2e6',
        fontWeight: 600,
        fontSize: '14px',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        {columns.map(col => (
          <div
            key={col.id}
            style={{ 
              width: col.width,
              padding: '16px',
              color: '#495057',
              cursor: col.sortable ? 'pointer' : 'default',
              userSelect: 'none'
            }}
            onClick={() => {
              if (col.sortable) {
                const isAsc = orderBy === col.id && order === 'asc';
                setOrderBy(col.id);
                setOrder(isAsc ? 'desc' : 'asc');
              }
            }}
          >
            {col.label}
            {col.sortable && (
              <span style={{ 
                marginLeft: '6px', 
                fontSize: '12px',
                color: orderBy === col.id ? '#1976d2' : '#adb5bd'
              }}>
                {orderBy === col.id ? (order === 'asc' ? '↑' : '↓') : '↕'}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* ТЕЛО ТАБЛИЦЫ С РУЧНОЙ ВИРТУАЛИЗАЦИЕЙ */}
      <div
        ref={containerRef}
        style={{
          height: '500px',
          overflowY: 'auto',
          overflowX: 'hidden',
          position: 'relative'
        }}
      >
        {/* НЕВИДИМЫЙ БЛОК ДЛЯ СКРОЛЛА */}
        <div style={{ height: `${sortedUsers.length * ROW_HEIGHT}px` }}>
          
          {/* ВИДИМЫЕ СТРОКИ */}
          {visibleRows.map(({ user, top, index }) => (
            <div
              key={user.id}
              style={{
                position: 'absolute',
                top: `${top}px`,
                left: 0,
                width: '100%',
                height: ROW_HEIGHT,
                display: 'flex',
                alignItems: 'center',
                borderBottom: '1px solid #e9ecef',
                background: index % 2 === 0 ? '#fff' : '#f8f9fa',
                transition: 'background-color 0.2s',
                ':hover': {
                  background: '#e9ecef'
                }
              }}
            >
              {/* ID */}
              <div style={{ 
                width: 80, 
                padding: '0 16px',
                fontSize: '14px',
                color: '#6c757d'
              }}>
                {user.id}
              </div>

              {/* ИМЯ */}
              <div style={{ 
                width: 150, 
                padding: '0 16px',
                fontSize: '14px',
                fontWeight: 500
              }}>
                {user.username}
              </div>

              {/* EMAIL */}
              <div style={{ 
                width: 200, 
                padding: '0 16px',
                fontSize: '14px',
                color: '#495057',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {user.email}
              </div>

              {/* РОЛЬ */}
              <div style={{ width: 100, padding: '0 16px' }}>
                <span style={{
                  background: user.role === 'admin' ? '#1976d2' : '#6c757d',
                  color: 'white',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 500,
                  display: 'inline-block'
                }}>
                  {user.role}
                </span>
              </div>

              {/* СТАТУС */}
              <div style={{ 
                width: 120, 
                padding: '0 16px',
                fontSize: '14px',
                color: user.isActive ? '#28a745' : '#dc3545',
                fontWeight: 500
              }}>
                {user.isActive ? (
                  <>
                    <span style={{ marginRight: '6px' }}>✓</span> Активен
                  </>
                ) : (
                  <>
                    <span style={{ marginRight: '6px' }}>✗</span> Заблокирован
                  </>
                )}
              </div>

              {/* ДЕЙСТВИЯ */}
              <div style={{ 
                width: 120, 
                padding: '0 16px',
                display: 'flex',
                gap: '8px'
              }}>
                <button
                  onClick={() => onBlockToggle(user.id)}
                  style={{
                    background: user.isActive ? '#ffc107' : '#28a745',
                    color: user.isActive ? '#212529' : 'white',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    ':hover': {
                      opacity: 0.9,
                      transform: 'translateY(-1px)'
                    }
                  }}
                >
                  {user.isActive ? 'БАН!' : 'Разбан!'}
                </button>
                <button
                  onClick={() => onDelete(user.id)}
                  style={{
                    background: '#dc3545',
                    color: 'white',
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    ':hover': {
                      opacity: 0.9,
                      transform: 'translateY(-1px)'
                    }
                  }}
                >
                  Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ИНФОРМАЦИЯ ВНИЗУ */}
      <div style={{
        padding: '12px 16px',
        background: '#f8f9fa',
        borderTop: '1px solid #dee2e6',
        fontSize: '13px',
        color: '#6c757d',
        display: 'flex',
        justifyContent: 'space-between'
      }}>
        <div>
          Показано: {visibleRows.length} из {sortedUsers.length}
        </div>
        <div>
          Строка {Math.min(startIndex + 1, sortedUsers.length)} - {Math.min(endIndex, sortedUsers.length)}
        </div>
      </div>
    </div>
  );
};

export default VirtualizedUserTable;