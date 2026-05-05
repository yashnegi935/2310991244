import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Container, Box, Button, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import AllNotifications from './pages/AllNotifications';
import PriorityInbox from './pages/PriorityInbox';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';

// Create a clean, modern theme
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    background: {
      default: '#f4f6f8'
    }
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none', // Modern look
        }
      }
    }
  }
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <Router>
        <CssBaseline />
        <AppBar position="sticky" elevation={0} sx={{ borderBottom: '1px solid #e0e0e0', bgcolor: 'white', color: 'text.primary' }}>
          <Toolbar>
            <NotificationsActiveIcon color="primary" sx={{ mr: 1 }} />
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
              Campus Alerts
            </Typography>
            <Box display="flex" gap={1}>
              <Button 
                component={NavLink} 
                to="/" 
                style={({ isActive }) => ({ 
                  color: isActive ? '#1976d2' : '#555',
                  backgroundColor: isActive ? '#e3f2fd' : 'transparent',
                  fontWeight: isActive ? 'bold' : 'normal'
                })}
              >
                All Notifications
              </Button>
              <Button 
                component={NavLink} 
                to="/priority"
                style={({ isActive }) => ({ 
                  color: isActive ? '#d32f2f' : '#555',
                  backgroundColor: isActive ? '#ffebee' : 'transparent',
                  fontWeight: isActive ? 'bold' : 'normal'
                })}
              >
                🔥 Priority Inbox
              </Button>
            </Box>
          </Toolbar>
        </AppBar>
        
        <Container maxWidth="md" sx={{ mt: 5, mb: 5 }}>
          <Routes>
            <Route path="/" element={<AllNotifications />} />
            <Route path="/priority" element={<PriorityInbox />} />
          </Routes>
        </Container>
      </Router>
    </ThemeProvider>
  );
}

export default App;
