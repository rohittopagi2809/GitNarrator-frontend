import { useEffect, useState } from "react";
import {
    useNavigate,
    useParams
} from "react-router-dom";
import api from "../services/api";

function EraDetails() {
    const { repoId, eraId } = useParams();
    const navigate = useNavigate();

    const openCommit = (commitId) => {
        sessionStorage.setItem(
            `era-scroll-${repoId}-${eraId}`,
            window.scrollY.toString()
        );
        navigate(`/repositories/${repoId}/commits/${commitId}`);
    };

    const [era, setEra] = useState(null);
    const [commits, setCommits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchEra = async () => {
            try {
                const response = await api.get(
                    `/repos/${repoId}/eras/${eraId}`
                );

                setEra(response.data);

            } catch (err) {
                console.error("Failed to load era:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load era details."
                );
            }
        };

        const fetchCommits = async () => {
            try {
                setLoading(true);

                const response = await api.get(
                    `/repos/${repoId}/eras/${eraId}/commits`
                );

                setCommits(response.data);
            } catch (err) {
                console.error(err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load commits for this era."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchEra();
        fetchCommits();
    }, [repoId, eraId]);



    if (loading) {
        return (
            <div className="dashboard-state">
                <div className="loading-spinner"></div>
                <p>Loading era details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-state">
                <p>Unable to load this era.</p>

                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    const fileActivity = {};

    commits.forEach((commit) => {
        commit.changedFiles?.forEach((file) => {
            if (!fileActivity[file.filePath]) {
                fileActivity[file.filePath] = {
                    filePath: file.filePath,
                    changes: 0,
                    additions: 0,
                    deletions: 0
                };
            }

            fileActivity[file.filePath].changes += 1;
            fileActivity[file.filePath].additions += file.additions || 0;
            fileActivity[file.filePath].deletions += file.deletions || 0;
        });
    });

    const mostChangedFiles = Object.values(fileActivity)
        .sort((a, b) => b.changes - a.changes)
        .slice(0, 8);

    const directoryActivity = {};

    commits.forEach((commit) => {
        commit.changedFiles?.forEach((file) => {
            const parts = file.filePath.split("/");

            if (parts.length <= 1) {
                return;
            }

            const directory = parts.slice(0, -1).join("/");

            if (!directoryActivity[directory]) {
                directoryActivity[directory] = {
                    directory,
                    changes: 0,
                    additions: 0,
                    deletions: 0
                };
            }

            directoryActivity[directory].changes += 1;
            directoryActivity[directory].additions += file.additions || 0;
            directoryActivity[directory].deletions += file.deletions || 0;
        });
    });

    const mostActiveDirectories = Object.values(directoryActivity)
        .sort((a, b) => b.changes - a.changes)
        .slice(0, 6);

    return (
        <div className="repository-page">

            <nav className="dashboard-navbar">

                <div className="logo">
                    GitNarrator
                </div>

                <button
                    onClick={() => navigate(`/repositories/${repoId}`)}
                >
                    ← Back to Repository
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

                    <span className="breadcrumb-current">
                        Era #{eraId}
                    </span>

                </nav>

                <section className="repository-header">

                    <p className="eyebrow">
                        ERA ANALYSIS
                    </p>

                    <h1>
                        {era?.title || `Development Era #${eraId}`}
                    </h1>

                    <p className="repository-description">
                        {era?.summary ||
                            "Explore the commits that shaped this stage of the project."}
                    </p>

                    {era?.startDate && era?.endDate && (
                        <p className="era-date">
                            {new Date(era.startDate).toLocaleDateString()}
                            {" — "}
                            {new Date(era.endDate).toLocaleDateString()}
                        </p>
                    )}

                </section>

                <section className="stats-grid">

                    <div className="stat-card">
                        <span>Commits</span>

                        <strong>
                            {commits.length}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span>Files Changed</span>

                        <strong>
                            {commits.reduce(
                                (total, commit) =>
                                    total + (commit.filesChangedCount || 0),
                                0
                            )}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span>Additions</span>

                        <strong>
                            +
                            {commits.reduce(
                                (total, commit) =>
                                    total + (commit.additions || 0),
                                0
                            )}
                        </strong>
                    </div>

                    <div className="stat-card">
                        <span>Deletions</span>

                        <strong>
                            -
                            {commits.reduce(
                                (total, commit) =>
                                    total + (commit.deletions || 0),
                                0
                            )}
                        </strong>
                    </div>

                </section>

                {era?.narrative && (
                    <section className="era-story-section">

                        <p className="eyebrow">
                            DEVELOPMENT STORY
                        </p>

                        <h2>
                            What happened during this era?
                        </h2>

                        <div className="era-story-card">

                            <p>
                                {era.narrative}
                            </p>

                        </div>

                    </section>
                )}

                <section className="activity-section">

                    <p className="eyebrow">
                        CODE ACTIVITY
                    </p>

                    <h2>
                        Most significant changes
                    </h2>

                    <div className="activity-list">

                        {[...commits]
                            .sort(
                                (a, b) =>
                                    ((b.additions || 0) + (b.deletions || 0)) -
                                    ((a.additions || 0) + (a.deletions || 0))
                            )
                            .slice(0, 5)
                            .map((commit) => (
                                <div
                                    className="activity-card"
                                    key={commit.id}
                                    onClick={() => openCommit(commit.id)}
                                >

                                    <div>
                                        <h3>
                                            {commit.message}
                                        </h3>

                                        <p className="commit-hash">
                                            {commit.commitHash?.substring(0, 7)}
                                        </p>
                                    </div>

                                    <div className="activity-stats">

                                        <span>
                                            +{commit.additions || 0}
                                        </span>

                                        <span>
                                            -{commit.deletions || 0}
                                        </span>

                                    </div>

                                </div>
                            ))}

                    </div>

                </section>

                <section className="file-activity-section">

                    <p className="eyebrow">
                        FILE ACTIVITY
                    </p>

                    <h2>
                        Most changed files
                    </h2>

                    <div className="file-activity-list">

                        {mostChangedFiles.map((file) => (
                            <div
                                className="file-activity-card"
                                key={file.filePath}
                            >

                                <div className="file-info">
                                    <strong>
                                        {file.filePath}
                                    </strong>

                                    <span>
                                        Changed in {file.changes} commits
                                    </span>
                                </div>

                                <div className="file-stats">

                                    <span>
                                        +{file.additions}
                                    </span>

                                    <span>
                                        -{file.deletions}
                                    </span>

                                </div>

                            </div>
                        ))}

                    </div>

                </section>

                <section className="directory-activity-section">

                    <p className="eyebrow">
                        DIRECTORY ACTIVITY
                    </p>

                    <h2>
                        Most active areas
                    </h2>

                    <div className="directory-activity-list">

                        {mostActiveDirectories.map((directory) => (
                            <div
                                className="directory-activity-card"
                                key={directory.directory}
                            >

                                <div className="directory-info">

                                    <strong>
                                        {directory.directory}
                                    </strong>

                                    <span>
                                        Changed in {directory.changes} file changes
                                    </span>

                                </div>

                                <div className="directory-stats">

                                    <span>
                                        +{directory.additions}
                                    </span>

                                    <span>
                                        -{directory.deletions}
                                    </span>

                                </div>

                            </div>
                        ))}

                    </div>

                </section>

                <section className="timeline-section">

                    <p className="eyebrow">
                        COMMIT HISTORY
                    </p>

                    <h2>
                        Commits in this era
                    </h2>

                    <div className="commit-list">

                        {commits.map((commit) => (
                            <div
                                className="commit-card"
                                key={commit.id}
                                onClick={() => openCommit(commit.id)}
                            >

                                <div className="commit-info">

                                    <h3>
                                        {commit.message}
                                    </h3>

                                    <p className="commit-hash">
                                        {commit.commitHash?.substring(0, 7)}
                                    </p>

                                </div>

                                <button
                                    onClick={(event) => {
                                        event.stopPropagation();

                                        openCommit(commit.id);

                                    }}
                                >
                                    View Commit →
                                </button>

                            </div>
                        ))}

                    </div>

                </section>

            </main>

        </div>
    );
}

export default EraDetails;