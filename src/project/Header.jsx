import React, { useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  useMediaQuery
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useTheme } from '../context/Context';

const Header = ({ user, onLogout }) => {
  const location = useLocation();
  const { isDark, toggleTheme } = useTheme();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)'); 

  const menuItems = [
    { path: '/', label: 'Главная' },
    { path: '/about', label: 'О себе' },
    { path: '/lab2', label: 'Лаб 2' },
    { path: '/lab3', label: 'Лаб 3' },
    { path: '/lab4', label: 'Лаб 4' },
    { path: '/lab5', label: 'Лаб 5' },
    { path: '/lab6', label: 'Лаб 6' },
    { path: '/lab7', label: 'Лаб 7' },
    { path: '/lab8', label: 'Лаб 8' } 
  ];

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const drawerContent = (
    <Box sx={{ width: 250 }} role="presentation">
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              component={RouterLink}
              to={item.path}
              onClick={toggleDrawer(false)}
              selected={location.pathname === item.path}
              sx={{
                backgroundColor: location.pathname === item.path ? 
                  (isDark ? 'primary.dark' : 'primary.light') : 'transparent'
              }}
            >
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar position="static" sx={{
        background: isDark 
          ? 'linear-gradient(135deg, #2c3e50 0%, #1a252f 100%)'
          : 'linear-gradient(135deg, #34495e 0%, #2c3e50 100%)'
      }}>
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={toggleDrawer(true)}
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>

          <Typography variant="h6" component={RouterLink} to="/"
            sx={{ 
              flexGrow: 1, 
              color: 'inherit', 
              textDecoration: 'none',
              fontWeight: 'bold'
            }}
          >
            GigaProject
          </Typography>


          <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
            <IconButton color="inherit" onClick={toggleTheme}>
              {isDark ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
            <Typography variant="body2" sx={{ ml: 1 }}>
              {isDark ? 'Тёмная' : 'Светлая'}
            </Typography>
          </Box>

          {user && (
            <Box sx={{ display: 'flex', alignItems: 'center', ml: 2 }}>
              <Typography variant="body2" sx={{ mr: 2 }}>
                {user.username}
              </Typography>
              <Button 
                color="inherit" 
                onClick={onLogout}
                variant="outlined"
                size="small"
                sx={{ borderColor: 'white', color: 'white' }}
              >
                Выйти
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={toggleDrawer(false)}
      >
        {drawerContent}
      </Drawer>
    </>
  );
};

export default Header;