import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import FrontierList from './pages/FrontierList';
import EntryDetail from './pages/EntryDetail';
import SubmitUpdate from './pages/SubmitUpdate';
import MySubmissions from './pages/MySubmissions';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<FrontierList />} />
        <Route path="/entries/:slug" element={<EntryDetail />} />
        <Route path="/entries/:slug/submit" element={<SubmitUpdate />} />
        <Route path="/my-submissions" element={<MySubmissions />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
