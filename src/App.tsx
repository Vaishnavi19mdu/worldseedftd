import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell, AudioProvider, WorldTimeProvider } from './components';
import {
  ActionsBuildingScreen,
  DailyReportScreen,
  HomeScreen,
  LeaderScreen,
  MainIslandScreen,
  SharedUniverseScreen,
  WelcomeScreen,
  WorldCreationScreen,
} from './screens';
import { AuthProvider, WorldProvider } from './state';

export default function App() {
  return (
    <AuthProvider>
      <WorldProvider>
        <AudioProvider>
          <WorldTimeProvider>
            <BrowserRouter>
              <AppShell>
                <Routes>
                  <Route path="/" element={<WelcomeScreen />} />
                  <Route path="/create" element={<WorldCreationScreen />} />
                  <Route path="/home" element={<HomeScreen />} />
                  <Route path="/island" element={<MainIslandScreen />} />
                  <Route path="/actions" element={<ActionsBuildingScreen />} />
                  <Route path="/leader" element={<LeaderScreen />} />
                  <Route path="/report" element={<DailyReportScreen />} />
                  <Route path="/universe" element={<SharedUniverseScreen />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AppShell>
            </BrowserRouter>
          </WorldTimeProvider>
        </AudioProvider>
      </WorldProvider>
    </AuthProvider>
  );
}
