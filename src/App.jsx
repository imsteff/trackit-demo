import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import SplashGate from './components/common/SplashGate';
import AppRouter from './router/AppRouter';
import Toaster from './components/common/Toaster';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SplashGate>
          <AppRouter />
        </SplashGate>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  );
}
