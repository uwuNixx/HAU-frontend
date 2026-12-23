import { useMemo, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, IconButton } from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import AuthorizationAPI from './api/AuthorizationAPI';
import LoginPage from './pages/LoginPage';
import ApplicationsPage from './pages/ApplicationsPage';
import ApplicationsGridPage from './pages/ApplicationsGridPage';
import './App.css';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => AuthorizationAPI.getCurrentUser());
  const [mode, setMode] = useState('light');

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
        },
      }),
    [mode]
  );

  const handleLogin = ({ login, password }) => {
    const user = AuthorizationAPI.login(login, password);

    if (!user) return false;

    setCurrentUser(user);
    return true;
  };

  const handleLogout = () => {
    AuthorizationAPI.logout();
    setCurrentUser(null);
  };

  const toggleTheme = () => {
    setMode((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div className="app" data-theme={mode}>
        <header className="app-header">
          <span className="app-header__user">
            {currentUser ? `${currentUser.fullName} (${currentUser.role})` : 'HAU'}
          </span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <IconButton onClick={toggleTheme} color="inherit" aria-label="Переключить тему">
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>
            {currentUser && (
              <button className="btn-delete" type="button" onClick={handleLogout}>
                Выйти
              </button>
            )}
          </div>
        </header>

        <Routes>
          <Route
            path="/login"
            element={currentUser ? <Navigate to="/" replace /> : <LoginPage onLogin={handleLogin} />}
          />
          <Route
            path="/"
            element={currentUser ? <ApplicationsPage /> : <Navigate to="/login" replace />}
          />
          <Route
            path="/applications/grid"
            element={currentUser ? <ApplicationsGridPage /> : <Navigate to="/login" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ThemeProvider>
  );
}