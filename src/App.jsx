import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Repository from "./pages/Repository";
import EraDetails from "./pages/EraDetails";
import CommitDetails from "./pages/CommitDetails";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/repositories/:repoId" element={<Repository />} />
        <Route path="/repositories/:repoId/eras/:eraId" element={<EraDetails />} />
        <Route
          path="/repositories/:repoId/commits/:commitId"
          element={<CommitDetails />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;