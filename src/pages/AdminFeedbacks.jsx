import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Paper, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, TableSortLabel, useMediaQuery
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import { api } from '../API/API';

const AdminFeedbacks = () => {
  const navigate = useNavigate();
  const [feedbacks, setFeedbacks] = useState([]);
  const [orderBy, setOrderBy] = useState('id');
  const [order, setOrder] = useState('asc');
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
      navigate('/lab5');
      return;
    }
    loadFeedbacks();
  }, [navigate]);

  const loadFeedbacks = async () => {
    try {
      const data = await api.getFeedbacks();
      setFeedbacks(data);
    } catch (error) {
      console.error('Ошибка загрузки отзывов:', error);
    }
  };

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    const newOrder = isAsc ? 'desc' : 'asc';
    
    setOrder(newOrder);
    setOrderBy(property);
    
    const sortedFeedbacks = [...feedbacks].sort((a, b) => {
      const aVal = a[property];
      const bVal = b[property];
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return newOrder === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      
      return newOrder === 'asc' ? aVal - bVal : bVal - aVal;
    });
    
    setFeedbacks(sortedFeedbacks);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Удалить отзыв навсегда?')) {
      try {
        const token = localStorage.getItem('token');
        await api.deleteFeedback(id, token);
        setFeedbacks(prev => prev.filter(f => f.id !== id));
      } catch (error) {
        console.error('Ошибка удаления:', error);
      }
    }
  };

  const columns = [
    { id: 'id', label: 'ID', sortable: true, width: '80px' },
    { id: 'name', label: 'Имя', sortable: true, width: '120px' },
    { id: 'message', label: 'Сообщение', sortable: false, width: '300px' },
    { id: 'date', label: 'Дата', sortable: true, width: '100px' },
    { id: 'actions', label: 'Действия', sortable: false, width: '100px' }
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h4" gutterBottom>
        Управление отзывами ({feedbacks.length})
      </Typography>
      
      {isMobile && (
        <Box sx={{ 
          mb: 2, 
          p: 1.5, 
          bgcolor: 'info.light', 
          borderRadius: 1,
          fontSize: '0.85rem'
        }}>
          <Typography variant="body2">
            <strong>📱 Мобильный режим:</strong> Первая колонка зафиксирована.
          </Typography>
        </Box>
      )}
      
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <TableContainer 
          sx={{ 
            maxHeight: 500,
            overflowX: 'auto',
            '&::-webkit-scrollbar': {
              height: '8px',
            },
            '&::-webkit-scrollbar-track': {
              background: '#f1f1f1',
            },
            '&::-webkit-scrollbar-thumb': {
              background: '#888',
              borderRadius: '4px',
            },
          }}
        >
          <Table 
            sx={{ 
              minWidth: isMobile ? 700 : 650,
            }}
            stickyHeader
          >
            <TableHead>
              <TableRow>
                {columns.map((column, index) => (
                  <TableCell 
                    key={column.id} 
                    sx={{ 
                      fontWeight: 'bold',
                      backgroundColor: 'white',
                      position: isMobile && index === 0 ? 'sticky' : 'static',
                      left: isMobile && index === 0 ? 0 : 'auto',
                      zIndex: isMobile && index === 0 ? 2 : 1,
                      borderRight: isMobile && index === 0 ? '2px solid #e0e0e0' : 'none',
                      minWidth: column.width,
                      width: column.width
                    }}
                  >
                    {column.sortable ? (
                      <TableSortLabel
                        active={orderBy === column.id}
                        direction={orderBy === column.id ? order : 'asc'}
                        onClick={() => handleSort(column.id)}
                      >
                        {column.label}
                      </TableSortLabel>
                    ) : (
                      column.label
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {feedbacks.map((feedback) => (
                <TableRow key={feedback.id} hover>
                  {columns.map((column, index) => {
                    const cellStyles = {
                      position: isMobile && index === 0 ? 'sticky' : 'static',
                      left: isMobile && index === 0 ? 0 : 'auto',
                      backgroundColor: 'white',
                      zIndex: isMobile && index === 0 ? 1 : 'auto',
                      borderRight: isMobile && index === 0 ? '2px solid #e0e0e0' : 'none',
                      minWidth: column.width,
                      width: column.width
                    };

                    switch (column.id) {
                      case 'id':
                        return <TableCell key="id" sx={cellStyles}>{feedback.id}</TableCell>;
                      case 'name':
                        return <TableCell key="name" sx={cellStyles}>{feedback.name || 'Аноним'}</TableCell>;
                      case 'message':
                        return (
                          <TableCell key="message" sx={{ ...cellStyles, maxWidth: '300px' }}>
                            <Box sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {feedback.message}
                            </Box>
                          </TableCell>
                        );
                      case 'date':
                        return <TableCell key="date" sx={cellStyles}>{feedback.date || 'Неизвестно'}</TableCell>;
                      case 'actions':
                        return (
                          <TableCell key="actions" sx={cellStyles}>
                            <IconButton
                              size="small"
                              onClick={() => handleDelete(feedback.id)}
                              color="error"
                              title="Удалить"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </TableCell>
                        );
                      default:
                        return null;
                    }
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Box sx={{ mt: 2 }}>
        <button 
          onClick={() => navigate('/lab8')}
          style={{
            padding: '10px 20px',
            background: '#9b59b6',
            color: 'white',
            border: 'none',
            borderRadius: '5px',
            cursor: 'pointer'
          }}
        >
          ← Назад к панели администратора
        </button>
      </Box>
    </Container>
  );
};

export default AdminFeedbacks;