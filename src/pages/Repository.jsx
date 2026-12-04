import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function Repository() {
    const { repoId } = useParams();
    const navigate = useNavigate();

    const [repository, setRepository] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [narrative, setNarrative] = useState(null);
    const [narrativeLoading, setNarrativeLoading] = useState(false);
    const [reanalyzing, setReanalyzing] = useState(false);
    const [reanalyzeSuccess, setReanalyzeSuccess] = useState("");
    const [narrativeError, setNarrativeError] = useState("");
    const [eraSearch, setEraSearch] = useState("");

    useEffect(() => {
        const fetchRepository = async () => {
            try {
                setLoading(true);

                const response = await api.get(`/repos/${repoId}`);

                setRepository(response.data);
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load repository information."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchRepository();
    }, [repoId]);

    const handleGenerateNarrative = async () => {
        try {
            setNarrativeLoading(true);
            setNarrativeError("");

            const response = await api.get(
                `/repos/${repoId}/narrative`
            );

            setNarrative(response.data);
        } catch (err) {
            console.error(err);

            setNarrativeError(
                err.response?.data?.message ||
                "Unable to generate development story."
            );
        } finally {
            setNarrativeLoading(false);
        }
    };

    const handleReanalyze = async () => {
        try {
            setReanalyzing(true);
            setError("");
            setReanalyzeSuccess("");

            const response = await api.post(
                `/repos/${repoId}/reanalyze`
            );

            setRepository(response.data);

            // Clear old development story
            setNarrative(null);
            setEraSearch("");

            // Show success message
            setReanalyzeSuccess(
                "Repository re-analyzed successfully. Latest development history is now available."
            );

        } catch (err) {
            console.error(err);

            setError(
                err.response?.data?.message ||
                "Unable to re-analyze repository."
            );
        } finally {
            setReanalyzing(false);
        }
    };

    const filteredEras =
        narrative?.eras?.filter((era) => {
            const search = eraSearch.toLowerCase();

            return (
                era.title?.toLowerCase().includes(search) ||
                era.summary?.toLowerCase().includes(search) ||
                era.narrative?.toLowerCase().includes(search)
            );
        }) || [];

    if (loading) {
        return (
            <div className="dashboard-state">
                <div className="loading-spinner"></div>
                <p>Loading repository...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-state">
                <p>Unable to load this repository.</p>

                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="repository-page">

            <nav className="dashboard-navbar">
                <div className="logo">GitNarrator</div>

                <button onClick={() => navigate("/")}>
                    Analyze Another
                </button>
            </nav>

            <main className="repository-content">

                <nav className="breadcrumb">
                    <button onClick={() => navigate("/")}>
                        Analyze
                    </button>

                    <span>›</span>

                    <span className="breadcrumb-current">
                        {repository?.repositoryName}
                    </span>
                </nav>

                <section className="repository-header">

                    <p className="eyebrow">
                        REPOSITORY ANALYSIS
                    </p>

                    <h1>
                        {repository?.repositoryName}
                    </h1>

                    <p className="repository-path">
                        {repository?.owner} / {repository?.repositoryName}
                    </p>

                    <p className="repository-description">
                        Explore how this codebase evolved over time.
                    </p>

                    <a
                        href={repository?.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="github-link"
                    >
                        View on GitHub ↗
                    </a>

                    <button
                        className="reanalyze-button"
                        onClick={handleReanalyze}
                        disabled={reanalyzing}
                    >
                        {reanalyzing
                            ? "Re-analyzing Repository..."
                            : "Re-analyze Repository"}
                    </button>

                    {reanalyzing && (
                        <div className="reanalyze-progress">
                            <div className="reanalyze-spinner"></div>

                            <div>
                                <strong>Re-analyzing repository</strong>

                                <p>
                                    Updating commits, development eras, and analysis...
                                </p>
                            </div>
                        </div>
                    )}

                    {reanalyzeSuccess && (
                        <div className="reanalyze-success">
                            ✓ {reanalyzeSuccess}
                        </div>
                    )}

                </section>

                <section className="stats-grid">

                    <div className="stat-card">
                        <span>Eras</span>
                        <strong>
                            {repository?.eras?.length ?? 0}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span>Status</span>
                        <strong>
                            {repository?.status}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span>Owner</span>
                        <strong>
                            {repository?.owner}
                        </strong>
                    </div>

                </section>

                <section className="story-section">

                    <div className="section-heading">

                        <div>
                            <p className="eyebrow">
                                AI DEVELOPMENT STORY
                            </p>

                            <h2>
                                Understand how this project evolved
                            </h2>
                        </div>

                        {!narrative && (
                            <button
                                className="story-button"
                                onClick={handleGenerateNarrative}
                                disabled={narrativeLoading}
                            >
                                {narrativeLoading
                                    ? "Generating..."
                                    : "Generate Development Story"}
                            </button>
                        )}

                    </div>

                    {narrativeError && (
                        <div className="story-error">
                            {narrativeError}
                        </div>
                    )}

                    {narrativeLoading && (
                        <div className="story-loading">
                            <div className="loading-dot"></div>

                            <p>
                                Reading the development history...
                            </p>

                            <span>
                                This may take a little while for large repositories.
                            </span>
                        </div>
                    )}

                    {narrative && (
                        <div className="story-content">

                            <div className="overview-card">
                                <p className="eyebrow">
                                    PROJECT OVERVIEW
                                </p>

                                <p className="project-overview">
                                    {narrative.overview}
                                </p>
                            </div>

                            <div className="eras-story">

                                <p className="eyebrow">
                                    DEVELOPMENT JOURNEY
                                </p>

                                <h3>
                                    How the project evolved
                                </h3>

                                <div className="era-search">

                                    <input
                                        type="text"
                                        placeholder="Search development eras..."
                                        value={eraSearch}
                                        onChange={(event) =>
                                            setEraSearch(event.target.value)
                                        }
                                    />

                                </div>

                                <div className="era-list">

                                    {filteredEras.map((era, index) => (
                                        <div
                                            className="era-story-card"
                                            key={era.id}
                                            onClick={() =>
                                                navigate(
                                                    `/repositories/${repoId}/eras/${era.id}`,
                                                    {
                                                        state: {
                                                            era
                                                        }
                                                    }
                                                )
                                            }
                                        >

                                            <div className="era-number">
                                                {index + 1}
                                            </div>

                                            <div className="era-story-content">

                                                <h4>
                                                    {era.title}
                                                </h4>

                                                <p className="era-date">
                                                    {new Date(era.startDate).toLocaleDateString()}
                                                    {" — "}
                                                    {new Date(era.endDate).toLocaleDateString()}
                                                </p>

                                                {era.summary && (
                                                    <p className="era-summary">
                                                        {era.summary}
                                                    </p>
                                                )}

                                                {era.narrative && (
                                                    <p className="era-narrative">
                                                        {era.narrative}
                                                    </p>
                                                )}

                                            </div>

                                        </div>
                                    ))}

                                </div>

                            </div>

                        </div>
                    )}

                </section>

                <section className="timeline-section">

                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">
                                DEVELOPMENT HISTORY
                            </p>

                            <h2>
                                How the code evolved
                            </h2>
                        </div>
                    </div>

                    <div className="timeline">

                        {repository?.eras?.map((era, index) => (
                            <div className="timeline-item" key={era.id}>

                                <div className="timeline-marker">
                                    {index + 1}
                                </div>

                                <div className="era-card">

                                    <div className="era-card-header">
                                        <h3>
                                            {era.title}
                                        </h3>

                                        <span>
                                            Era {index + 1}
                                        </span>
                                    </div>

                                    <p>
                                        {era.summary}
                                    </p>

                                    {era.narrative && (
                                        <p className="era-card-narrative">
                                            {era.narrative}
                                        </p>
                                    )}

                                    <button
                                        className="era-explore-button"
                                        onClick={(event) => {
                                            event.stopPropagation();

                                            navigate(`/repositories/${repoId}/eras/${era.id}`);
                                        }}
                                    >
                                        Explore Era →
                                    </button>

                                </div>

                            </div>
                        ))}

                    </div>

                </section>

            </main>
        </div>
    );
}

export default Repository;