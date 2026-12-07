import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Home } from './views/Home';
import { VocabQuest } from './views/VocabQuest';
import { GovQuiz } from './views/GovQuiz';
import { StatesExplorer } from './views/StatesExplorer';
import { SpellingSparkle } from './views/SpellingSparkle';
import { VocabLab } from './views/VocabLab';
import { Navbar } from './components/layout/Navbar';

const JEOPARDY_URL = 'https://jeopardy-final-review.vercel.app/';

const JeopardyRedirect: React.FC = () => {
  useEffect(() => {
    window.location.replace(JEOPARDY_URL);
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-6">
      <p className="text-base font-medium">
        Loading Jeopardy…{' '}
        <a href={JEOPARDY_URL} className="underline text-sky-400">
          Click here if not redirected
        </a>
      </p>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col font-display selection:bg-primary/20">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/vocabquest" element={<VocabQuest />} />
            <Route path="/govquiz" element={<GovQuiz />} />
            <Route path="/states" element={<StatesExplorer />} />
            <Route path="/spelling" element={<SpellingSparkle />} />
            <Route path="/vocab" element={<VocabLab />} />
            <Route path="/jeopardy" element={<JeopardyRedirect />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;
