import { useEffect, useMemo, useState } from 'react';
import {
  HashRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams
} from 'react-router-dom';
import ProjectList from './components/ProjectList.jsx';
import FilterBar from './components/FilterBar.jsx';
import localProjects from './data/projects.js';
import useFetch from './hooks/useFetch.js';
import { COMMIT_LIMIT, GITHUB_USERNAME, REPOSITORY_LIMIT } from './data.js';

const API_ROOT = 'https://api.github.com';
const WEB_PROGRAMMING_ROOT = 'https://github.com/ERDENETSOGT-DELGERBAT/Web-Programming/tree/main/week%2015/node-projects';
const WEEK15_PAGE = 'https://erdenetsogt-delgerbat.github.io/Web-Programming/week%2015/';
const moneyDate = (value) => value ? new Date(value).toLocaleDateString() : 'Not available';

const extraStyles = `
.router-main{width:min(1160px,calc(100% - 64px));margin:36px auto 80px;min-height:58vh}
.router-layout .site-header{position:sticky;top:0;z-index:100}
.router-nav-active{color:var(--burgundy)!important}
.route-heading{margin:24px 0 32px}
.route-heading h1{font-size:clamp(36px,5vw,58px);letter-spacing:-2px;line-height:1.1;margin:8px 0 14px}
.route-lead{color:var(--muted);max-width:720px;line-height:1.8}
.route-panel{background:var(--surface);border:1px solid var(--line);padding:24px;margin:22px 0}
.route-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.github-card{display:flex;flex-direction:column;gap:10px;min-width:0;padding:20px;background:var(--surface);border:1px solid var(--line);color:var(--ink);transition:transform .15s,border-color .15s}
.github-card:hover{transform:translateY(-2px);border-color:var(--burgundy)}
.github-card h3{font-size:20px;margin:0;overflow-wrap:anywhere}
.github-card p{color:var(--muted);font-size:13px;line-height:1.7;margin:0;overflow-wrap:anywhere}
.github-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:auto}
.github-badge{padding:5px 9px;background:var(--surface-alt);color:var(--burgundy-dark);font-size:10px;font-weight:800}
.route-filter{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin:22px 0}
.route-filter label,.route-form label{display:block;font-size:11px;font-weight:800;margin-bottom:7px}
.route-filter select,.route-form input,.route-form textarea{width:100%;padding:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit}
.route-filter select{min-width:190px}
.route-form{display:grid;gap:16px;max-width:720px}
.route-form textarea{resize:vertical;min-height:140px}
.route-form button,.route-button{border:0;padding:12px 18px;background:var(--burgundy);color:#fff;font-weight:800;cursor:pointer;width:max-content}
.route-form button:disabled{opacity:.5;cursor:not-allowed}
.route-error{padding:13px;background:#fce9e8;color:#922b2b;border-left:4px solid #c13d3d}
.route-status{color:var(--muted);padding:18px 0}
.route-profile{display:flex;align-items:center;gap:24px;padding:24px;background:var(--surface-alt);margin:22px 0;flex-wrap:wrap}
.route-avatar{width:112px;height:112px;object-fit:cover;border-radius:50%;background:var(--surface)}
.route-profile h2{margin:0 0 7px}
.route-profile p{color:var(--muted);margin:5px 0}
.route-stats{display:flex;gap:20px;flex-wrap:wrap;margin-top:12px;font-size:12px}
.route-commits{display:grid;gap:10px;margin-top:16px}
.route-commit{border:1px solid var(--line);padding:14px;background:var(--surface)}
.route-commit p{margin:4px 0;color:var(--muted);font-size:12px;overflow-wrap:anywhere}
.route-footer{border-top:1px solid var(--line);padding:24px 0;color:var(--muted);font-size:11px;display:flex;justify-content:space-between;gap:18px;flex-wrap:wrap}
.route-contact-success{padding:18px;background:#e5f5eb;color:#1d6638}
.route-home-links{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
.route-home-links a{padding:12px 16px;background:var(--burgundy);color:white;font-size:12px;font-weight:800}
.node-card-link{color:var(--ink);text-decoration:none}
.node-card-link:hover{border-color:var(--burgundy)}
.node-card-link .github-meta{margin-top:14px}
@media(max-width:680px){.router-main{width:calc(100% - 32px)}.route-grid{grid-template-columns:1fr}.router-main .hero{grid-template-columns:1fr;gap:28px;padding:50px 0}.router-main .hero h1{font-size:54px}.router-main .about-section{grid-template-columns:1fr;gap:20px}.nav-links{gap:12px;flex-wrap:wrap}.route-profile{align-items:flex-start}}
`;

function PageTitle({ title }) {
  const location = useLocation();
  useEffect(() => {
    document.title = `${title} | Erdenetsogt Delgerbat`;
    return () => { document.title = 'Erdenetsogt Delgerbat | Portfolio'; };
  }, [title, location.pathname]);
  return null;
}

function Layout({ darkMode, setDarkMode }) {
  return (
    <div className={darkMode ? 'app dark router-layout' : 'app router-layout'}>
      <style>{extraStyles}</style>
      <a className="skip-link" href="#route-main">Skip to content</a>
      <header className="site-header">
        <nav className="navigation" aria-label="Main navigation">
          <Link className="brand" to="/">Erdenetsogt <span>Delgerbat</span></Link>
          <div className="nav-links">
            <NavLink end to="/" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Home</NavLink>
            <NavLink to="/about" className={({isActive}) => isActive ? 'router-nav-active' : ''}>About</NavLink>
            <NavLink to="/projects" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Projects</NavLink>
            <NavLink to="/nodejs" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Node.js</NavLink>
            <NavLink to="/contact" className={({isActive}) => isActive ? 'router-nav-active' : ''}>Contact</NavLink>
          </div>
          <button className="theme-toggle" type="button" onClick={() => setDarkMode(v => !v)} aria-pressed={darkMode}>
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
        </nav>
      </header>
      <main id="route-main" className="router-main"><Outlet /></main>
      <footer className="router-main route-footer">
        <strong>Erdenetsogt Delgerbat</strong>
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noreferrer">GitHub Profile ↗</a>
        <span>© 2026</span>
      </footer>
    </div>
  );
}

function Home() {
  const [selectedTechnology, setSelectedTechnology] = useState('All');
  const technologies = useMemo(() => [...new Set(localProjects.flatMap(p => p.techStack))].sort(), []);
  const filteredProjects = selectedTechnology === 'All'
    ? localProjects
    : localProjects.filter(p => p.techStack.includes(selectedTechnology));
  return <>
    <PageTitle title="Home" />
    <section className="hero" id="home">
      <div className="hero-copy">
        <p className="eyebrow">GACHON UNIVERSITY / COMPUTER ENGINEERING</p>
        <h1>Erdenetsogt<br />Delgerbat<span>.</span></h1>
        <p className="hero-description">Computer Engineering student at Gachon University. This portfolio presents selected coursework, collaborative work, and projects from my studies in web programming.</p>
        <div className="hero-actions"><Link className="button-primary" to="/projects">Explore GitHub projects <span>↗</span></Link><Link className="underlined-link" to="/about">More about me</Link></div>
      </div>
      <aside className="profile-panel"><p className="panel-label">STUDENT PROFILE</p><h2>Erdenetsogt Delgerbat</h2><div className="profile-detail"><span>UNIVERSITY</span><strong>Gachon University</strong></div><div className="profile-detail"><span>MAJOR</span><strong>Computer Engineering</strong></div><div className="profile-detail"><span>FOCUS</span><strong>Programming and technology</strong></div></aside>
    </section>
    <section className="fact-strip"><div className="fact"><span className="fact-number">03</span><div><strong>Selected coursework</strong><span>Individual and team projects</span></div></div><div className="fact"><span className="fact-number">06</span><div><strong>Core skill areas</strong><span>Web technologies and tools</span></div></div><div className="fact"><span className="fact-number">01</span><div><strong>Team project</strong><span>Collaborative development</span></div></div></section>
    <section className="featured-section"><div><p className="section-number">FEATURED TEAM PROJECT</p><h2>What's Cooking?</h2><p>A collaborative recipe website developed with classmates, featuring recipe discovery, search, and favourites.</p></div><a className="featured-link" href="https://erdenetsogt-delgerbat.github.io/team-Project/" target="_blank" rel="noreferrer">View team project ↗</a></section>
    <section className="featured-section"><div><p className="section-number">NODE.JS COURSEWORK</p><h2>Node.js Projects</h2><p>Server-side JavaScript practice, HTTP routes, asynchronous file operations, and a command-line grade calculator.</p></div><Link className="featured-link" to="/nodejs">Explore Node.js work ↗</Link></section>
    <section className="projects-section"><p className="section-number">SELECTED COURSEWORK</p><h2>Coursework Projects</h2><FilterBar technologies={technologies} selectedTechnology={selectedTechnology} onTechnologyChange={setSelectedTechnology}/><ProjectList projects={filteredProjects}/><p className="route-home-links"><Link to="/projects">Explore live GitHub repositories →</Link></p></section>
  </>;
}

function About() {
  const { data: profile, loading, error } = useFetch(`${API_ROOT}/users/${GITHUB_USERNAME}`);
  return <>
    <PageTitle title="About" />
    <div className="route-heading"><p className="section-number">01 / ABOUT</p><h1>About me</h1><p className="route-lead">Computer Engineering student at Gachon University, interested in programming, web development, and technology.</p></div>
    {loading && <p className="route-status">Loading GitHub profile…</p>}
    {error && <p className="route-error">{error}</p>}
    {profile && <section className="route-profile"><img className="route-avatar" src={profile.avatar_url} alt={`${profile.login} avatar`} /><div><h2>{profile.name || profile.login}</h2><p>@{profile.login}</p><p>{profile.bio || 'No public bio provided.'}</p><div className="route-stats"><span><strong>{profile.followers}</strong> followers</span><span><strong>{profile.following}</strong> following</span><span><strong>{profile.public_repos}</strong> public repositories</span></div><a href={profile.html_url} target="_blank" rel="noreferrer">View GitHub profile ↗</a></div></section>}
    <section className="route-panel"><h2>Education and interests</h2><p>I study Computer Engineering at Gachon University. My coursework includes web programming, databases, and software development. This portfolio collects selected work and live projects from my studies.</p></section>
  </>;
}

function Projects() {
  const [language, setLanguage] = useState('All');
  const url = `${API_ROOT}/users/${GITHUB_USERNAME}/repos?per_page=${REPOSITORY_LIMIT}&sort=updated`;
  const { data: repos, loading, error } = useFetch(url);
  const languages = useMemo(() => ['All', ...new Set((repos || []).map(r => r.language).filter(Boolean))], [repos]);
  const visible = (repos || []).filter(r => language === 'All' || r.language === language);
  return <>
    <PageTitle title="Projects" />
    <div className="route-heading"><p className="section-number">02 / GITHUB PROJECTS</p><h1>Projects</h1><p className="route-lead">Public repositories from GitHub, ordered by the most recently updated.</p></div>
    <div className="route-filter"><div><label htmlFor="repo-language">Filter by language</label><select id="repo-language" value={language} onChange={e => setLanguage(e.target.value)}><option>All</option>{languages.filter(x => x !== 'All').map(l => <option key={l}>{l}</option>)}</select></div><p className="note">{repos ? `${visible.length} of ${repos.length} repositories` : 'Repository information loads from GitHub.'}</p></div>
    {loading && <p className="route-status">Loading repositories from GitHub…</p>}
    {error && <p className="route-error">{error}</p>}
    {repos && repos.length === 0 && <p className="route-status">No public repositories were found.</p>}
    <div className="route-grid">{visible.map(repo => <article className="github-card" key={repo.id}>
      <h3>{repo.name}</h3><p>{repo.description || 'No description provided.'}</p>
      <div className="github-meta">{repo.language && <span className="github-badge">{repo.language}</span>}<span className="github-badge">★ {repo.stargazers_count}</span><span className="github-badge">⑂ {repo.forks_count}</span></div>
      {repo.topics?.length > 0 && <div className="github-meta">{repo.topics.slice(0, 5).map(topic => <span className="github-badge" key={topic}>{topic}</span>)}</div>}
      <p>Updated {moneyDate(repo.updated_at)}</p>
      <div className="github-meta"><Link to={`/projects/${encodeURIComponent(repo.name)}`}>Details →</Link><a href={repo.html_url} target="_blank" rel="noreferrer">GitHub ↗</a>{repo.homepage && <a href={repo.homepage} target="_blank" rel="noreferrer">Live demo ↗</a>}</div>
    </article>)}</div>
  </>;
}

function NodeJSPage() {
  const projects = [
    {
      title: 'Simple Node.js HTTP Server',
      description: 'A Node.js server using the built-in HTTP module, dotenv configuration, and asynchronous JSON file reading.',
      tags: ['Node.js', 'HTTP', 'dotenv', 'fs/promises'],
      source: `${WEB_PROGRAMMING_ROOT}/node-lab`,
      detail: 'GET / returns Welcome · GET /time returns the current time · GET /data reads data.json · unknown paths return 404.'
    },
    {
      title: 'Student Grade Calculator CLI',
      description: 'A command-line program that reads five student records from JSON, calculates averages, assigns letter grades, and writes a results file.',
      tags: ['Node.js', 'CLI', 'JSON', 'fs/promises'],
      source: `${WEB_PROGRAMMING_ROOT}/grade-calculator`,
      detail: 'Reads students.json · Calculates A–F grades · Writes grades.json · Prints a formatted console table.'
    }
  ];
  return <>
    <PageTitle title="Node.js Projects" />
    <div className="route-heading"><p className="section-number">05 / NODE.JS COURSEWORK</p><h1>Node.js Projects</h1><p className="route-lead">Server-side JavaScript exercises completed for Web Programming Week 15.</p></div>
    <div className="route-grid">{projects.map(project => <article className="github-card" key={project.title}>
      <h2>{project.title}</h2>
      <p>{project.description}</p>
      <div className="github-meta">{project.tags.map(tag => <span className="github-badge" key={tag}>{tag}</span>)}</div>
      <p>{project.detail}</p>
      <div className="github-meta"><a href={project.source} target="_blank" rel="noreferrer">View source on GitHub ↗</a><a href={WEEK15_PAGE} target="_blank" rel="noreferrer">Week 15 page ↗</a></div>
    </article>)}</div>
    <section className="route-panel"><h2>What I practiced</h2><p>Node.js runtime and the event loop, CommonJS modules, asynchronous file operations, path utilities, npm scripts, environment variables, HTTP request handling, and reading and writing JSON files.</p></section>
  </>;
}

function ProjectDetail() {
  const { name } = useParams();
  const repoUrl = `${API_ROOT}/repos/${GITHUB_USERNAME}/${encodeURIComponent(name)}`;
  const commitsUrl = `${repoUrl}/commits?per_page=${COMMIT_LIMIT}`;
  const { data: repo, loading, error } = useFetch(repoUrl);
  const { data: commits, loading: commitsLoading, error: commitsError } = useFetch(repo ? commitsUrl : '');
  return <>
    <PageTitle title={name} />
    <p className="section-number">03 / REPOSITORY DETAILS</p>
    <p><Link to="/projects">← Back to projects</Link></p>
    {loading && <p className="route-status">Loading repository details…</p>}
    {error && <p className="route-error">{error}</p>}
    {repo && <>
      <div className="route-heading"><h1>{repo.name}</h1><p className="route-lead">{repo.description || 'No description provided.'}</p><div className="github-meta"><span className="github-badge">★ {repo.stargazers_count} stars</span><span className="github-badge">⑂ {repo.forks_count} forks</span>{repo.language && <span className="github-badge">{repo.language}</span>}</div><p><a href={repo.html_url} target="_blank" rel="noreferrer">Open on GitHub ↗</a>{repo.homepage && <> · <a href={repo.homepage} target="_blank" rel="noreferrer">Live demo ↗</a></>}</p></div>
      <section className="route-panel"><h2>Repository information</h2><p><strong>Full name:</strong> {repo.full_name}</p><p><strong>Default branch:</strong> {repo.default_branch}</p><p><strong>Created:</strong> {moneyDate(repo.created_at)}</p><p><strong>Last updated:</strong> {moneyDate(repo.updated_at)}</p><p><strong>Open issues:</strong> {repo.open_issues_count}</p>{repo.topics?.length > 0 && <div className="github-meta">{repo.topics.map(topic => <span className="github-badge" key={topic}>{topic}</span>)}</div>}</section>
      <section><h2>Latest {COMMIT_LIMIT} commits</h2>{commitsLoading && <p className="route-status">Loading commit history…</p>}{commitsError && <p className="route-error">{commitsError}</p>}<div className="route-commits">{(commits || []).map(commit => <article className="route-commit" key={commit.sha}><strong>{commit.commit.message.split('\n')[0]}</strong><p>{commit.commit.author?.name || commit.author?.login || 'Unknown author'} · {moneyDate(commit.commit.author?.date)}</p><p><code>{commit.sha.slice(0, 7)}</code></p></article>)}</div></section>
    </>}
  </>;
}

function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);
  function handleChange(e) {
    const { name, value } = e.target;
    setForm(old => ({ ...old, [name]: value }));
    setErrors(old => ({ ...old, [name]: '' }));
  }
  function handleSubmit(e) {
    e.preventDefault();
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email address.';
    if (!form.message.trim()) next.message = 'Message is required.';
    setErrors(next);
    if (Object.keys(next).length === 0) setSent(true);
  }
  return <>
    <PageTitle title="Contact" />
    <div className="route-heading"><p className="section-number">04 / CONTACT</p><h1>Contact</h1><p className="route-lead">Use the form to send a message. This coursework form validates input locally and does not send an email.</p></div>
    {sent ? <div className="route-contact-success"><h2>Thank you, {form.name}!</h2><p>Your form passed validation.</p><button className="route-button" type="button" onClick={() => { setSent(false); setForm({ name: '', email: '', message: '' }); }}>Send another message</button></div> : <form className="route-form" onSubmit={handleSubmit} noValidate>
      <div><label htmlFor="contact-name">Name</label><input id="contact-name" name="name" value={form.name} onChange={handleChange} />{errors.name && <span className="route-error">{errors.name}</span>}</div>
      <div><label htmlFor="contact-email">Email</label><input id="contact-email" name="email" type="email" value={form.email} onChange={handleChange} />{errors.email && <span className="route-error">{errors.email}</span>}</div>
      <div><label htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" value={form.message} onChange={handleChange} rows="6" />{errors.message && <span className="route-error">{errors.message}</span>}</div>
      <button type="submit">Submit message</button>
    </form>}
  </>;
}

function NotFound() {
  return <><PageTitle title="Page not found" /><div className="route-heading"><p className="section-number">404</p><h1>Page not found</h1><p className="route-lead">The page you requested does not exist.</p><Link className="route-button" to="/">Return home</Link></div></>;
}

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  return <HashRouter><Routes><Route element={<Layout darkMode={darkMode} setDarkMode={setDarkMode} />}>
    <Route index element={<Home />} />
    <Route path="about" element={<About />} />
    <Route path="projects" element={<Projects />} />
    <Route path="projects/:name" element={<ProjectDetail />} />
    <Route path="nodejs" element={<NodeJSPage />} />
    <Route path="contact" element={<Contact />} />
    <Route path="*" element={<NotFound />} />
  </Route></Routes></HashRouter>;
}
