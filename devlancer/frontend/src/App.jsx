import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Layout } from './components/Layout';

import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Dashboard } from './pages/Dashboard';
import { Marketplace } from './pages/Marketplace';
import { TaskDetails } from './pages/TaskDetails';
import { CreateTask } from './pages/CreateTask';
import { Portfolio } from './pages/Portfolio';
import { AdminPanel } from './pages/AdminPanel';
import { Settings } from './pages/Settings';
import { AppliedInternships } from './pages/AppliedInternships';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="marketplace" element={<Marketplace />} />
        <Route path="task/:id" element={<TaskDetails />} />
        <Route path="create-task" element={<ProtectedRoute allowedRoles={['REQUESTER', 'ADMIN']}><CreateTask /></ProtectedRoute>} />
        <Route path="task/:id/edit" element={<ProtectedRoute allowedRoles={['REQUESTER', 'ADMIN']}><CreateTask /></ProtectedRoute>} />
        <Route path="portfolio" element={<ProtectedRoute allowedRoles={['CONTRIBUTOR', 'ADMIN']}><Portfolio /></ProtectedRoute>} />
        <Route path="admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminPanel /></ProtectedRoute>} />
        <Route path="settings" element={<Settings />} />
        <Route path="applied-internships" element={<ProtectedRoute allowedRoles={['CONTRIBUTOR']}><AppliedInternships /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
