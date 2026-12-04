import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { analyzeRepository } from "../services/api";

function Home() {
  const [githubUrl, setGithubUrl] = useState("");
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async (event) => {
  event.preventDefault();

  setLoading(true);
  setError("");

  try {
    const data = await analyzeRepository(githubUrl);

    navigate(`/repositories/${data.id}`);

  } catch (err) {
    console.error(err);

    setError(
      err.response?.data?.message ||
      "Something went wrong while analyzing the repository."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="home-page">
      <nav className="navbar">
        <div className="logo">GitNarrator</div>

        <a
          href="https://github.com"
          target="_blank"
          rel="noreferrer"
        >
          GitHub
        </a>
      </nav>

      <main className="hero">
        <div className="hero-content">

          <p className="eyebrow">
            CODE ARCHAEOLOGY
          </p>

          <h1>
            Understand how
            <br />
            your code evolved.
          </h1>

          <p className="subtitle">
            Analyze a GitHub repository and turn its commit history
            into a clear development story.
          </p>

          <form onSubmit={handleAnalyze} className="analyze-form">

            <input
              type="url"
              placeholder="https://github.com/owner/repository"
              value={githubUrl}
              onChange={(event) => setGithubUrl(event.target.value)}
              required
            />

            <button type="submit" disabled={loading}>
                {loading ? "Analyzing..." : "Analyze Repository"}
            </button>

          </form>

          {error && (
            <p className="error-message">
                {error}
            </p>
          )}

        </div>
      </main>
    </div>
  );
}

export default Home;