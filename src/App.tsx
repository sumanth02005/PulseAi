import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Overview from './pages/Overview';
import Models from './pages/Models';
import GithubTrends from './pages/GithubTrends';
import News from './pages/News';
import Brief from './pages/Brief';
import Observatory from './pages/Observatory';
import About from './pages/About';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Overview />} />
          <Route path="/models" element={<Models />} />
          <Route path="/github" element={<GithubTrends />} />
          <Route path="/news" element={<News />} />
          <Route path="/brief" element={<Brief />} />
          <Route path="/observatory" element={<Observatory />} />
          <Route path="/about" element={<About />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
