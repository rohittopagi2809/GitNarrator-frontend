import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function CommitDetails() {
    const { repoId, commitId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();

    const [commit, setCommit] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [narrative, setNarrative] = useState(null);
    const [narrativeLoading, setNarrativeLoading] = useState(false);
    const [narrativeError, setNarrativeError] = useState("");

    useEffect(() => {
        const fetchCommit = async () => {
            try {
                setLoading(true);

                const response = await api.get(
                    `/repos/${repoId}/commits/${commitId}`
                );

                setCommit(response.data);
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load commit details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCommit();
    }, [repoId, commitId]);

    const generateNarrative = async () => {
        try {
            setNarrativeLoading(true);
            setNarrativeError("");

            const response = await api.get(
                `/repos/${repoId}/commits/${commitId}/narrative`
            );

            setNarrative(response.data);
        } catch (err) {
            console.error(err);

            if (err.response?.status === 503) {
                setNarrativeError(
                    "AI explanation is temporarily unavailable. Please try again later."
                );
            } else {
                setNarrativeError(
                    err.response?.data?.message ||
                    "Unable to generate AI explanation."
                );
            }
        } finally {
            setNarrativeLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="dashboard-state">
                <div className="loading-spinner"></div>
                <p>Loading commit details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-state">
                <p>Unable to load this commit.</p>

                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="repository-page">

            <nav className="dashboard-navbar">

                <div className="logo">
                    GitNarrator
                </div>

                <button
                    onClick={() =>
                        navigate(-1)
                    }
                >
                    ← Back
                </button>

            </nav>

            <main className="repository-content">

                <nav className="breadcrumb">

                    <button onClick={() => navigate("/")}>
                        Analyze
                    </button>

                    <span>›</span>

                    <button onClick={() => navigate(`/repositories/${repoId}`)}>
                        Repository
                    </button>

                    <span>›</span>

                    <button
                        onClick={() =>
                            navigate(`/repositories/${repoId}/eras/${commit?.eraId}`)
                        }
                    >
                        Era
                    </button>

                    <span>›</span>

                    <span className="breadcrumb-current">
                        Commit
                    </span>

                </nav>

                {/* Commit Header */}

                <section className="repository-header">

                    <p className="eyebrow">
                        COMMIT DETAILS
                    </p>

                    <h1>
                        {commit.message}
                    </h1>

                    <p className="commit-subtitle">
                        Commit {commit.commitHash?.substring(0, 7)}
                    </p>

                    <p className="commit-hash">
                        {commit.commitHash?.substring(0, 7)}
                    </p>

                </section>

                {/* Commit Stats */}

                <section className="stats-grid">

                    <div className="stat-card">
                        <span>Author</span>

                        <strong>
                            {commit.authorName}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span>Files Changed</span>

                        <strong>
                            {commit.filesChangedCount}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span>Date</span>

                        <strong>
                            {new Date(commit.commitDate).toLocaleDateString()}
                        </strong>
                    </div>

                </section>

                {/* Code Changes */}

                <section className="changes-section">

                    <p className="eyebrow">
                        CODE CHANGES
                    </p>

                    <div className="change-stats">

                        <div className="change-stat additions">
                            <span>Additions</span>
                            <strong>
                                +{commit.additions}
                            </strong>
                        </div>

                        <div className="change-stat deletions">
                            <span>Deletions</span>
                            <strong>
                                -{commit.deletions}
                            </strong>
                        </div>

                    </div>

                </section>

                {/* Changed Files */}

                <section className="timeline-section">

                    <p className="eyebrow">
                        CHANGED FILES
                    </p>

                    <h2>
                        Files changed in this commit
                        <span className="file-count">
                            ({commit.filesChangedCount || commit.changedFiles?.length || 0})
                        </span>
                    </h2>

                    {commit.changedFiles?.map((file, index) => (
                        <div
                            className="changed-file"
                            key={`${file.filePath}-${index}`}
                        >
                            <div className="file-name">
                                <strong>
                                    {file.filePath?.split("/").pop()}
                                </strong>

                                <span>
                                    {file.filePath?.split("/").slice(0, -1).join("/")}
                                </span>
                            </div>

                            <div className="file-stats">
                                <span className="file-additions">
                                    +{file.additions || 0}
                                </span>

                                <span className="file-deletions">
                                    -{file.deletions || 0}
                                </span>
                            </div>
                        </div>
                    ))}

                </section>

                {/* AI Narrative */}

                <section className="ai-section">

                    <p className="eyebrow">
                        AI EXPLANATION
                    </p>

                    <h2>
                        AI understanding of this commit
                    </h2>

                    {!narrative && !narrativeLoading && !narrativeError && (
                        <div className="ai-card">

                            <p>
                                Generate an AI explanation to understand what
                                changed in this commit and why.
                            </p>

                            <button
                                onClick={generateNarrative}
                            >
                                🤖 Generate AI Explanation
                            </button>

                        </div>
                    )}

                    {narrativeLoading && (
                        <div className="ai-card">
                            <p>⟳ Generating AI explanation...</p>
                        </div>
                    )}

                    {narrativeError && (
                        <div className="ai-card">

                            <p>{narrativeError}</p>

                            <button
                                onClick={generateNarrative}
                            >
                                Try Again
                            </button>

                        </div>
                    )}

                    {narrative && (
                        <div className="ai-card">

                            <h3>What changed</h3>

                            <p>
                                {narrative.explanation}
                            </p>

                            <h3>Why it changed</h3>

                            <p>
                                {narrative.reason}
                            </p>

                        </div>
                    )}

                </section>

            </main>

        </div>
    );
}

export default CommitDetails;