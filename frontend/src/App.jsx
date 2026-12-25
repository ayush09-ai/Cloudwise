import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import NewEstimatePage from './pages/NewEstimatePage.jsx';
import SavedScenariosPage from './pages/SavedScenariosPage.jsx';
import ScenarioDetailPage from './pages/ScenarioDetailPage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import HowWeDecidePage from './pages/HowWeDecidePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<NewEstimatePage />} />
          <Route path="/scenarios" element={<SavedScenariosPage />} />
          <Route path="/scenario/:id" element={<ScenarioDetailPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/how-we-decide" element={<HowWeDecidePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
