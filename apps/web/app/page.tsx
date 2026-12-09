import AuthStatus from "./components/auth-status";

const assets = [
  { name: "USD balance", type: "Cash", amount: "$24,500.00", change: "Available" },
  { name: "Digital infrastructure", type: "Digital asset", amount: "$18,250.00", change: "Demo" },
  { name: "Private credit", type: "Tokenized RWA", amount: "$42,700.00", change: "Demo" },
  { name: "Treasury exposure", type: "Tokenized RWA", amount: "$43,000.00", change: "Demo" }
];

const activity = [
  { title: "Portfolio created", detail: "Your Plata workspace is ready", time: "Just now", status: "Complete" },
  { title: "Asset registry", detail: "Demo assets loaded locally", time: "Today", status: "Demo" },
  { title: "Exchange", detail: "Trading is not enabled in this preview", time: "—", status: "Unavailable" }
];

function ArrowUpRight() {
  return <span aria-hidden="true" className="arrow">↗</span>;
}

export default function Home() {
  return (
    <main className="shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Plata home">
          <span className="brand-mark">P</span><span>plata</span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav" aria-label="Main navigation">
          <a className="nav-item active" href="#overview"><span className="nav-icon">◫</span> Overview</a>
          <a className="nav-item disabled" href="#assets" aria-disabled="true"><span className="nav-icon">◇</span> Assets <small>SOON</small></a>
          <a className="nav-item disabled" href="#exchange" aria-disabled="true"><span className="nav-icon">⇄</span> Exchange <small>SOON</small></a>
          <a className="nav-item disabled" href="#chains" aria-disabled="true"><span className="nav-icon">⌘</span> Chains <small>SOON</small></a>
        </nav>
        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">P</div>
            <div><strong>Personal workspace</strong><span>Preview environment</span></div>
          </div>
          <div className="version">PLATA FOUNDATION <span>0.1.0</span></div>
        </div>
      </aside>

      <section className="main-panel" id="overview">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> Overview</div>
          <div className="topbar-right">
            <span className="environment"><i /> PREVIEW</span>
            <AuthStatus />
            <button className="icon-button" type="button" aria-label="Notifications">⌁</button>
            <div className="avatar small">P</div>
          </div>
        </header>

        <div className="content">
          <div className="page-heading">
            <div>
              <p className="eyebrow">PLATA FOUNDATION</p>
              <h1>Overview</h1>
              <p className="subheading">Your financial world, in one place.</p>
            </div>
            <span className="demo-pill">DEMO DATA</span>
          </div>

          <section className="metrics" aria-label="Portfolio summary">
            <article className="metric-card primary">
              <div className="metric-top"><span>Total portfolio value</span><span className="metric-symbol">↗</span></div>
              <div className="metric-value">$128,450<span>.00</span></div>
              <div className="metric-foot"><span className="muted">Illustrative balance</span><span className="neutral-change">Preview only</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Available balance</span><span className="metric-symbol">◎</span></div>
              <div className="metric-value">$24,500<span>.00</span></div>
              <div className="metric-foot"><span className="muted">USD · Demo</span></div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span>Assets</span><span className="metric-symbol">◇</span></div>
              <div className="metric-value">04</div>
              <div className="metric-foot"><span className="muted">Across 3 categories</span></div>
            </article>
          </section>

          <section className="section-grid">
            <article className="panel assets-panel" id="assets">
              <div className="panel-heading">
                <div><h2>Your assets</h2><p>A unified view of what you own.</p></div>
                <button className="text-button" type="button" disabled>View all <ArrowUpRight /></button>
              </div>
              <div className="asset-list">
                {assets.map((asset) => (
                  <div className="asset-row" key={asset.name}>
                    <div className="asset-icon">{asset.type === "Cash" ? "$" : asset.type === "Digital asset" ? "D" : "R"}</div>
                    <div className="asset-name"><strong>{asset.name}</strong><span>{asset.type}</span></div>
                    <div className="asset-value"><strong>{asset.amount}</strong><span>{asset.change}</span></div>
                  </div>
                ))}
              </div>
              <div className="panel-note">Values are fictional placeholders and are not connected to a wallet, market or issuer.</div>
            </article>

            <article className="panel activity-panel">
              <div className="panel-heading">
                <div><h2>Recent activity</h2><p>What is happening in your workspace.</p></div>
                <button className="text-button" type="button" disabled>All activity <ArrowUpRight /></button>
              </div>
              <div className="activity-list">
                {activity.map((item) => (
                  <div className="activity-row" key={item.title}>
                    <div className="activity-dot" />
                    <div className="activity-copy"><strong>{item.title}</strong><span>{item.detail}</span></div>
                    <div className="activity-meta"><span>{item.time}</span><small>{item.status}</small></div>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel roadmap-card">
              <div className="roadmap-kicker">THE PLATA ECOSYSTEM</div>
              <h2>One platform.<br />Many asset classes.</h2>
              <p>Plata is being built as modular financial infrastructure — starting with a unified asset experience and expanding into compliant issuance, exchange and specialized networks.</p>
              <a className="inline-link" href="https://github.com/mcroyalx/plata" target="_blank" rel="noreferrer">Explore the project <ArrowUpRight /></a>
            </article>
            <article className="panel status-card">
              <div className="panel-heading"><div><h2>Platform status</h2><p>Foundation progress</p></div><span className="status-live">IN DEVELOPMENT</span></div>
              <div className="status-line"><span>Web foundation</span><span className="status-complete">Scaffolded</span></div>
              <div className="progress-track"><span style={{ width: "100%" }} /></div>
              <div className="status-line"><span>API foundation</span><span className="status-complete">Scaffolded</span></div>
              <div className="progress-track"><span style={{ width: "100%" }} /></div>
              <div className="status-line"><span>Asset and exchange domains</span><span className="status-pending">Planned</span></div>
              <div className="progress-track"><span style={{ width: "12%" }} /></div>
              <p className="status-footnote">Scaffolded means starter code only — not production financial functionality.</p>
            </article>
          </section>
          <footer className="footer"><span>© 2026 Plata</span><span>Built for a more connected financial system.</span></footer>
        </div>
      </section>
    </main>
  );
}
