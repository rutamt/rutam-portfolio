"""Assemble the v3 design variations from shared partials. Run: python3 _build.py"""
from pathlib import Path

HERE = Path(__file__).parent
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Condensed:wght@600;700'
         '&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">')
DL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 2v9M4 7l4 4 4-4M2 14h12"/></svg>'

HEADER = f'''<header class="tabs wrap">
  <nav aria-label="Main"><a href="#" aria-current="page">top.sv</a><a href="#projects">projects/</a><a href="#">about.md</a><a class="dl" href="#">{DL}resume.pdf</a></nav>
  <button id="theme" type="button" aria-label="Switch to light theme">light</button>
</header>'''

PROJECTS = [
    dict(ref="1", slug="rtlmake", title="RTLMake", status=("live", "live"), date="2026.09",
         link=("Live site", "#"), short="1,000+ visitors",
         body="Browser-based designer for RTL, block, state-machine and waveform diagrams with cycle-by-cycle simulation. "
              "<b>1,000+ visitors</b>; SystemVerilog export, A* wire routing, Tarjan loop detection.",
         kw=["TypeScript", "React", "SystemVerilog export", "GitHub Actions CI"]),
    dict(ref="2", slug="riscv-pipelined-core", title="5-Stage Pipelined RISC-V Core", status=("hw", "runs on FPGA"), date="2026.07",
         link=("Repository", "#"), short="5-stage, on Basys 3",
         body="Synthesizable RV32I core with <b>data forwarding and hazard stalling</b>, verified with self-checking "
              "cycle-accurate testbenches and <b>running on a Basys 3 FPGA</b>.",
         kw=["Verilog", "RV32I", "Vivado", "Tcl", "Artix-7"]),
    dict(ref="3", slug="uart-controller", title="UART Controller", status=("sim", "verified in sim"), date="2026.05",
         link=("Repository", "#"), short="16x oversampled rx",
         body="8-bit transceiver with FSM framing, a <b>16x oversampled receiver</b> and configurable parity; "
              "random-byte loopback testbench with no dropped frames.",
         kw=["Verilog", "FSM", "Icarus Verilog", "EPWave"]),
]


def project_rows(figures=None):
    out = []
    for p in PROJECTS:
        kw = "".join(f"<li>{k}</li>" for k in p["kw"])
        fig = figures[p["ref"]] if figures else ""
        out.append(f'''<li id="p{p["ref"]}" data-ref="{p["ref"]}">{fig}
      <div>
        <h3><a href="#">{p["title"]}</a><span class="status {p["status"][0]}">{p["status"][1]}</span></h3>
        <p>{p["body"]}</p>
        <ul class="kw mono" aria-label="Keywords">{kw}</ul>
      </div>
      <div class="side mono"><span class="d">{p["date"]}</span><a href="{p["link"][1]}">{p["link"][0]}</a></div>
    </li>''')
    return "\n    ".join(out)


def projects_section(figures=None, cls="proj"):
    return f'''<section id="projects">
    <div class="sec-head"><h2>Featured projects</h2><a class="mono" href="#">All 6 projects</a></div>
    <ul class="{cls}">
    {project_rows(figures)}
    </ul>
  </section>'''


EXP_SKILLS = '''<div class="two">
    <section>
      <div class="sec-head"><h2>Experience</h2></div>
      <ul class="exp">
        <li><div class="top"><span><b>SoC Design Engineer</b> <span class="org">VIP SoC Extension Technologies</span></span><span class="d mono">2026.08 – now</span></div>
          <p>Architected the top-level control FSM for a 4-person FPGA Simon game.</p></li>
        <li><div class="top"><span><b>Electrical Subteam Lead</b> <span class="org">Autonomous Motorsports Purdue</span></span><span class="d mono">2026.01 – now</span></div>
          <p>Leads 15 engineers; designed an anti-spark PCB that cut inrush current by 90%.</p></li>
        <li><div class="top"><span><b>Programmer</b> <span class="org">Google Developer Group</span></span><span class="d mono">2025.08 – now</span></div>
          <p>Python RAG pipelines and real-time sync for a Gemini app.</p></li>
      </ul>
    </section>
    <section>
      <div class="sec-head"><h2>Skills</h2></div>
      <dl class="skills">
        <dt class="mono">rtl &amp; eda</dt><dd>Verilog, SystemVerilog, Vivado, Icarus Verilog, EPWave</dd>
        <dt class="mono">scripting</dt><dd>Python, Tcl, Bash, Perl, C</dd>
        <dt class="mono">hardware</dt><dd>Basys 3 / Artix-7, KiCad, LTspice</dd>
        <dt class="mono">software</dt><dd>TypeScript, React, Git, GitHub Actions</dd>
      </dl>
    </section>
  </div>'''

FOOTER = '''<footer class="mono"><span>© 2026 Rutam Tasgaonkar</span><span><a href="#">GitHub</a>&nbsp;&nbsp; <a href="#">LinkedIn</a>&nbsp;&nbsp; <a href="#">Email</a></span></footer>'''

CONTACT = '<a href="#">GitHub</a><a href="#">LinkedIn</a><a href="#">tasgaonkar.rutam@gmail.com</a>'
BIO = ("Computer engineering student at Purdue. I design digital hardware in Verilog and SystemVerilog, "
       "and build the tools to draw and simulate it.")

SCRIPT = '''<script>
const h = document.documentElement;
const t = document.getElementById('theme');
const hashTheme = location.hash.match(/(light|dark)/); if (hashTheme) h.dataset.theme = hashTheme[1];
const sync = () => { const n = h.dataset.theme === 'dark' ? 'light' : 'dark'; t.textContent = n; t.setAttribute('aria-label', 'Switch to ' + n + ' theme'); };
sync(); t.onclick = () => { h.dataset.theme = h.dataset.theme === 'dark' ? 'light' : 'dark'; sync(); };
function mark(ref, on){ document.querySelectorAll(`[data-ref="${ref}"]`).forEach(el => el.classList.toggle('on', on)); }
document.querySelectorAll('[data-ref]').forEach(el => {
  ['mouseenter','focusin'].forEach(e => el.addEventListener(e, () => mark(el.dataset.ref, true)));
  ['mouseleave','focusout'].forEach(e => el.addEventListener(e, () => mark(el.dataset.ref, false)));
});
</script>'''


def page(title, css, body, extra_js=""):
    return f'''<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Rutam Tasgaonkar</title>
{FONTS}
<link rel="stylesheet" href="base.css">
<style>{css}</style>
</head>
<body>
{HEADER}
<main class="wrap">
{body}
</main>
<div class="wrap">{FOOTER}</div>
{SCRIPT}
{extra_js}
</body>
</html>
'''


# ---------------------------------------------------------------- D1 schematic
def d1():
    insts = []
    for i, p in enumerate(PROJECTS):
        y = 40 + i * 90
        insts.append(f'''<a href="#p{p["ref"]}" data-ref="{p["ref"]}" aria-label="U{p["ref"]} {p["title"]}">
          <path class="net" d="M186 {y+28} L320 {y+28}"/><text class="nl" x="200" y="{y+22}">{["eda_tools","rv32i_pipe","uart_txrx"][i]}</text>
          <text class="ref" x="320" y="{y-8}">U{p["ref"]}</text>
          <rect class="part" x="320" y="{y}" width="190" height="56" rx="2"/>
          <circle class="led {p["status"][0]}" cx="496" cy="{y+14}" r="3.5"/>
          <text class="val" x="334" y="{y+24}">{["RTLMake","RISC-V core","UART controller"][i]}</text><text class="sub" x="334" y="{y+42}">{p["short"]}</text>
        </a>''')
    css = '''
.sheet { margin-top:1.5rem; border:1px solid var(--line); border-radius:6px; background-color:var(--canvas);
  background-image:radial-gradient(var(--line) 1px, transparent 1px); background-size:20px 20px; }
.sheet-inner { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1.05fr); gap:2rem 3rem; padding:3.5rem 3rem 1.5rem; align-items:center; }
.sheet-inner > * { min-width:0; }
@media (max-width:60rem){ .sheet-inner{ grid-template-columns:1fr; padding:2rem 1.25rem 1.25rem; } }
h1 { font-weight:700; font-size:clamp(2.75rem,6vw,4.5rem); line-height:.95; letter-spacing:-.015em; }
.role { font-size:1.25rem; font-weight:500; margin-top:.8rem; }
.bio { color:var(--muted); margin-top:.75rem; max-width:32rem; }
.cta { display:flex; flex-wrap:wrap; gap:.5rem 1.25rem; margin-top:1.5rem; } .cta a { overflow-wrap:anywhere; }
.sch { width:100%; height:auto; display:block; }
.sch text { font-family:'IBM Plex Mono', monospace; fill:var(--ink); }
.sch .pn { font-size:10px; fill:var(--muted); } .sch .ref { font-size:11px; fill:var(--muted); }
.sch .nl { font-size:10px; fill:var(--accent); }
.sch .val { font-family:'IBM Plex Sans', sans-serif; font-size:14px; font-weight:600; } .sch .sub { font-size:10px; fill:var(--muted); }
.sch .part { fill:var(--surface); stroke:var(--muted); stroke-width:1.25; transition:stroke .15s, fill .15s; }
.sch .top { fill:var(--surface); stroke:var(--ink); stroke-width:1.5; }
.sch .net { fill:none; stroke:var(--accent); stroke-width:2; transition:stroke .15s, stroke-width .15s; }
.sch .clk { fill:none; stroke:var(--clock); stroke-width:2; } .sch .rst { fill:none; stroke:var(--reset); stroke-width:2; }
.sch .led.live { fill:var(--enable); } .sch .led.hw { fill:var(--ok); } .sch .led.sim { fill:var(--accent); }
.sch a.on .part, .sch a:focus .part { stroke:var(--enable); fill:var(--surface-hover); }
.sch a.on .net, .sch a:focus .net { stroke:var(--enable); stroke-width:3; }
.sch a.on .nl { fill:var(--enable); }
.titleblock { grid-column:1 / -1; justify-self:end; display:grid; grid-template-columns:repeat(3,auto); border:1px solid var(--line); background:var(--surface); border-radius:4px; }
.titleblock div { padding:.45rem .9rem; border-right:1px solid var(--line); } .titleblock div:last-child{ border-right:0; }
.titleblock dt { color:var(--muted); font-size:.6875rem; } .titleblock dd { font-size:.8125rem; }
@media (max-width:40rem){ .titleblock{ grid-template-columns:1fr; justify-self:stretch; } .titleblock div{ border-right:0; border-bottom:1px solid var(--line); } }
'''
    body = f'''<div class="sheet"><div class="sheet-inner">
    <div>
      <h1>Rutam Tasgaonkar</h1>
      <p class="role">RTL design &amp; EDA tooling</p>
      <p class="bio">{BIO}</p>
      <p class="cta">{CONTACT}</p>
    </div>
    <svg class="sch" viewBox="0 0 520 300" role="group" aria-label="Schematic: featured projects as parts U1 to U3">
      <text class="ref" x="30" y="22">U0</text>
      <rect class="top" x="30" y="30" width="140" height="250" rx="2"/>
      <text class="val" x="100" y="152" text-anchor="middle">rutam</text>
      <text class="sub" x="100" y="168" text-anchor="middle">top</text>
      <path class="clk" d="M0 68 L30 68"/><text class="pn" x="36" y="72">clk</text>
      <path class="rst" d="M0 248 L30 248"/><text class="pn" x="36" y="252">rst_n</text>
      <text class="pn" x="164" y="72" text-anchor="end">tools</text><text class="pn" x="164" y="162" text-anchor="end">core</text><text class="pn" x="164" y="252" text-anchor="end">io</text>
      <path class="net" d="M170 68 L186 68"/><path class="net" d="M170 158 L186 158"/><path class="net" d="M170 248 L186 248"/>
      {"".join(insts)}
    </svg>
    <dl class="titleblock mono">
      <div><dt>school</dt><dd>Purdue, Computer Engineering</dd></div>
      <div><dt>focus</dt><dd>RTL, verification, FPGA</dd></div>
      <div><dt>based in</dt><dd>West Lafayette, IN</dd></div>
    </dl>
  </div></div>
  {projects_section()}
  {EXP_SKILLS}'''
    return page("D1 Schematic", css, body)


# ---------------------------------------------------------------- D2 waveform viewer
def d2():
    # time axis 2025-08 .. 2027-01 = 17 months; positions in % so labels are real HTML (no stretched SVG text)
    M = 17
    def pct(y, m): return round(((y - 2025) * 12 + m - 8) / M * 100, 2)
    now = pct(2026, 12.6)
    clk = "M0 30 " + " ".join(f"L{i*20} 30 L{i*20} 6 L{i*20+10} 6 L{i*20+10} 30" for i in range(34)) + " L680 30"
    def level(start, label):
        a = pct(*start)
        return (f'<svg viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><path class="lvl" d="M0 30 L{a} 30 L{a+0.4} 6 L{now} 6"/></svg>'
                f'<span class="lv mono" style="left:calc({a}% + 8px)">{label}</span>')
    segs = [((2026, 5), (2026, 7), "UART", "3"), ((2026, 7), (2026, 9), "RISC-V", "2"), ((2026, 9), None, "RTLMake", "1")]
    bus = f'<svg viewBox="0 0 100 36" preserveAspectRatio="none" aria-hidden="true"><path class="idle" d="M0 18 L{pct(2026,5)} 18"/></svg>'
    for s_, e, lab, ref in segs:
        a = pct(*s_); b = pct(*e) if e else now
        bus += f'<a class="seg mono" href="#p{ref}" data-ref="{ref}" style="left:{a}%;width:{round(b-a,2)}%"><span>{lab}</span></a>'
    rows = [("clk", f'<svg viewBox="0 0 680 36" preserveAspectRatio="none" aria-hidden="true"><path class="clkw" d="{clk}"/></svg>'),
            ("projects", bus),
            ("gdg", level((2025, 8), "Programmer, Google Developer Group")),
            ("motorsports", level((2026, 1), "Electrical Subteam Lead")),
            ("vip_soc", level((2026, 8), "SoC Design Engineer"))]
    ticks = "".join(f'<span class="tl mono" style="left:{pct(y,m)}%">{lab}</span>' for y, m, lab in [(2025,8,"2025.08"),(2026,1,"2026.01"),(2026,5,"2026.05"),(2026,9,"2026.09")])
    names = "".join(f'<div class="sig mono">{n}</div>' for n, _ in rows) + '<div class="sig mono last">time</div>'
    traces = "".join(f'<div class="tr">{html}</div>' for _, html in rows) + f'<div class="tr axis">{ticks}</div>'
    css = '''
.intro { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,26rem); gap:1rem 3rem; align-items:end; padding:3.5rem 0 2rem; }
@media (max-width:52rem){ .intro{ grid-template-columns:1fr; } }
h1 { font-weight:700; font-size:clamp(2.75rem,7vw,5rem); line-height:.92; letter-spacing:-.02em; }
.role { font-size:1.25rem; font-weight:500; margin-top:.8rem; }
.bio { color:var(--muted); }
.cta { display:flex; flex-wrap:wrap; gap:.5rem 1.25rem; margin-top:1rem; } .cta a { overflow-wrap:anywhere; }
.viewer { border:1px solid var(--line); border-radius:6px; background:var(--surface); overflow:hidden; }
.vbar { display:flex; justify-content:space-between; gap:1rem; padding:.55rem 1rem; border-bottom:1px solid var(--line); color:var(--muted); }
.vbar b { color:var(--ink); font-weight:500; }
.vgrid { display:grid; grid-template-columns:8.5rem minmax(0,1fr); }
.names { border-right:1px solid var(--line); }
.sig { height:46px; display:flex; align-items:center; padding:0 1rem; color:var(--muted); border-bottom:1px solid var(--line); }
.sig:first-child { color:var(--clock); } .sig.last { border-bottom:0; height:32px; }
.waves { position:relative; margin:0 1.25rem; }
.waves::before { content:''; position:absolute; inset:0; background-image:linear-gradient(90deg, var(--line) 1px, transparent 1px); background-size:calc(100%/17) 100%; opacity:.6; pointer-events:none; }
.tr { position:relative; height:46px; border-bottom:1px solid var(--line); }
.tr.axis { height:32px; border-bottom:0; }
.tr svg { position:absolute; left:0; top:5px; width:100%; height:36px; overflow:visible; }
.clkw, .lvl, .idle { fill:none; vector-effect:non-scaling-stroke; }
.clkw { stroke:var(--clock); stroke-width:1.5; } .lvl { stroke:var(--accent); stroke-width:2; } .idle { stroke:var(--muted); stroke-dasharray:3 3; stroke-width:1; }
.lv { position:absolute; top:17px; font-size:.75rem; color:var(--ink); white-space:nowrap; }
.seg { position:absolute; top:9px; height:28px; background:var(--enable); color:var(--ink); text-decoration:none; font-size:.75rem; font-weight:500;
  clip-path:polygon(7px 0, calc(100% - 7px) 0, 100% 50%, calc(100% - 7px) 100%, 7px 100%, 0 50%); display:grid; place-items:center; }
.seg::before { content:''; position:absolute; inset:1.5px; background:var(--accent-soft); clip-path:polygon(6px 0, calc(100% - 6px) 0, 100% 50%, calc(100% - 6px) 100%, 6px 100%, 0 50%); transition:background .15s; }
.seg span { position:relative; }
.seg.on::before, .seg:focus-visible::before { background:var(--enable); } .seg.on { color:var(--on-accent); }
.tl { position:absolute; top:8px; font-size:.6875rem; color:var(--muted); transform:translateX(-50%); } .tl:first-child { transform:none; }
.cursor { position:absolute; top:0; bottom:0; left:NOW%; border-left:1.5px solid var(--reset); pointer-events:none; }
.cursor span { position:absolute; bottom:6px; right:5px; background:var(--reset); color:var(--on-accent); font:500 .6875rem 'IBM Plex Mono', monospace; padding:0 .35rem; border-radius:2px; }
[data-theme="light"] .cursor span { color:#fff; }
@media (max-width:40rem){ .vgrid{ grid-template-columns:5.75rem minmax(0,1fr); } .sig{ padding:0 .5rem; font-size:.625rem; } .lv{ display:none; } .waves{ margin:0 .5rem; } .vbar span:last-child{ display:none; } }
'''.replace("NOW", str(now))
    body = f'''<div class="intro">
    <div><h1>Rutam Tasgaonkar</h1><p class="role">RTL design &amp; EDA tooling</p></div>
    <div><p class="bio">{BIO}</p><p class="cta">{CONTACT}</p></div>
  </div>
  <div class="viewer" role="group" aria-label="Waveform view of my work over time">
    <div class="vbar mono"><span><b>wave.vcd</b>&nbsp; my work since 2025.08</span><span>hover a project to trace it</span></div>
    <div class="vgrid">
      <div class="names">{names}</div>
      <div class="waves">{traces}<div class="cursor" aria-hidden="true"><span>now</span></div></div>
    </div>
  </div>
  {projects_section()}
  {EXP_SKILLS}'''
    return page("D2 Waveform", css, body)


# ---------------------------------------------------------------- D3 editor workspace
def d3():
    files = [("rtlmake.md", "1", "live"), ("riscv_core.sv", "2", "hw"), ("uart.sv", "3", "sim")]
    others = ["alu_8bit.sv", "binary_to_bcd.sv", "fpga_calculator.sv"]
    tree = "".join(f'<li><a href="#p{r}" data-ref="{r}" data-open="{r}"><span class="dot {s}"></span>{f}</a></li>' for f, r, s in files)
    tree += "".join(f'<li><a href="#"><span class="dot"></span>{f}</a></li>' for f in others)
    previews = "".join(f'''<article class="pv" id="pv{p["ref"]}" hidden>
        <p class="crumb mono">projects / {files[i][0]}</p>
        <h2>{p["title"]}</h2>
        <p class="st"><span class="status {p["status"][0]}">{p["status"][1]}</span> <span class="mono d">{p["date"]}</span></p>
        <p class="lead">{p["body"]}</p>
        <ul class="kw mono">{"".join(f"<li>{k}</li>" for k in p["kw"])}</ul>
        <p class="acts"><a class="btn" href="#">Read the case study</a><a href="{p["link"][1]}">{p["link"][0]}</a></p>
      </article>''' for i, p in enumerate(PROJECTS))
    featured = "".join(f'<li><a href="#p{p["ref"]}" data-ref="{p["ref"]}" data-open="{p["ref"]}">{p["title"]}</a> <span class="status {p["status"][0]}">{p["status"][1]}</span><br><span class="m">{p["short"]}</span></li>' for p in PROJECTS)
    css = '''
.ws { display:grid; grid-template-columns:15rem minmax(0,1fr); margin-top:1.5rem; border:1px solid var(--line); border-radius:6px; overflow:hidden; min-height:34rem; }
@media (max-width:48rem){ .ws{ grid-template-columns:1fr; } .side-tree{ border-right:0; border-bottom:1px solid var(--line); } }
.side-tree { background:var(--surface); border-right:1px solid var(--line); padding:.75rem 0; font:.8125rem 'IBM Plex Mono', monospace; }
.side-tree h3 { font:500 .75rem 'IBM Plex Mono', monospace; color:var(--muted); padding:.4rem 1rem; }
.side-tree ul { list-style:none; padding:0 0 .5rem; }
.side-tree a { display:flex; align-items:center; gap:.55rem; padding:.3rem 1rem .3rem 1.75rem; color:var(--muted); text-decoration:none; }
.side-tree a:hover, .side-tree a.on { background:var(--surface-hover); color:var(--ink); }
.side-tree a[aria-current="true"] { background:var(--accent-soft); color:var(--ink); box-shadow:inset 2px 0 0 var(--accent); }
.dot { width:7px; height:7px; border-radius:50%; background:var(--line); flex:none; }
.dot.live { background:var(--enable); } .dot.hw { background:var(--ok); } .dot.sim { background:var(--accent); }
.legend { padding:.75rem 1rem 0; border-top:1px solid var(--line); margin-top:.5rem; color:var(--muted); display:grid; gap:.3rem; font-size:.75rem; }
.legend span { display:flex; align-items:center; gap:.5rem; }
.pane { padding:3rem clamp(1.25rem,4vw,3.5rem); background:var(--canvas); }
.crumb { color:var(--muted); margin-bottom:1.25rem; }
.pane h1 { font-weight:700; font-size:clamp(2.75rem,6vw,4.5rem); line-height:.95; letter-spacing:-.015em; }
.pane .role { font-size:1.25rem; font-weight:500; margin-top:.8rem; }
.pane .bio { color:var(--muted); margin-top:.75rem; max-width:34rem; }
.cta { display:flex; flex-wrap:wrap; gap:.5rem 1.25rem; margin-top:1.25rem; } .cta a { overflow-wrap:anywhere; }
.feat { list-style:none; padding:0; margin-top:2.25rem; border-top:1px solid var(--line); max-width:40rem; }
.feat li { padding:.8rem 0; border-bottom:1px solid var(--line); }
.feat a { color:var(--ink); font-weight:600; text-decoration:none; margin-right:.6rem; }
.feat a:hover, .feat a.on { color:var(--accent); }
.feat .m { color:var(--muted); font-size:.9375rem; }
.pv h2 { font-size:clamp(2rem,4vw,2.75rem); font-weight:700; line-height:1.05; }
.pv .st { display:flex; gap:1rem; align-items:center; margin-top:.75rem; } .pv .d { color:var(--muted); }
.pv .lead { margin-top:1rem; max-width:38rem; color:var(--muted); } .pv .lead b { color:var(--ink); }
.acts { display:flex; gap:1.25rem; align-items:center; margin-top:1.75rem; }
.btn { background:var(--accent); color:var(--on-accent); text-decoration:none; font-weight:600; padding:.55rem 1rem; border-radius:4px; }
.btn:hover { filter:brightness(1.08); }
'''
    body = f'''<div class="ws">
    <aside class="side-tree" aria-label="Files">
      <h3>projects/</h3><ul>{tree}</ul>
      <h3>more</h3><ul><li><a href="#"><span class="dot"></span>about.md</a></li><li><a href="#"><span class="dot"></span>resume.pdf</a></li></ul>
      <div class="legend"><span><i class="dot live"></i>live</span><span><i class="dot hw"></i>runs on FPGA</span><span><i class="dot sim"></i>verified in sim</span></div>
    </aside>
    <div class="pane">
      <article class="pv" id="pv0">
        <p class="crumb mono">readme.md</p>
        <h1>Rutam Tasgaonkar</h1>
        <p class="role">RTL design &amp; EDA tooling</p>
        <p class="bio">{BIO}</p>
        <p class="cta">{CONTACT}</p>
        <ul class="feat">{featured}</ul>
      </article>
      {previews}
    </div>
  </div>
  {EXP_SKILLS}'''
    js = '''<script>
const pvs = document.querySelectorAll('.pv');
function open(ref){ pvs.forEach(p => p.hidden = p.id !== 'pv' + ref);
  document.querySelectorAll('.side-tree a').forEach(a => a.setAttribute('aria-current', a.dataset.open === ref)); }
document.querySelectorAll('[data-open]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(a.dataset.open); }));
const m = location.hash.match(/open(\\d)/); if (m) open(m[1]);
</script>'''
    return page("D3 Workspace", css, body, js)


# ---------------------------------------------------------------- D4 figures
def d4():
    figs = {
        "1": '''<figure class="fig"><svg viewBox="0 0 240 150" aria-hidden="true">
          <rect class="pnl" x="0" y="0" width="240" height="150" rx="4"/><rect class="tb" x="0" y="0" width="240" height="18" rx="4"/>
          <rect class="gate" x="30" y="45" width="40" height="30" rx="2"/><rect class="gate" x="110" y="60" width="40" height="30" rx="2"/><rect class="gate" x="180" y="40" width="40" height="30" rx="2"/>
          <path class="wr" d="M70 60 L90 60 L90 75 L110 75"/><path class="wr" d="M150 75 L165 75 L165 55 L180 55"/>
          <path class="ck" d="M20 125 L35 125 L35 113 L50 113 L50 125 L65 125 L65 113 L80 113 L80 125 L95 125 L95 113 L110 113 L110 125 L125 125 L125 113 L140 113 L140 125 L155 125 L155 113 L170 113 L170 125 L185 125 L185 113 L200 113 L200 125 L220 125"/>
        </svg><figcaption class="mono">schematic + waveform in one editor</figcaption></figure>''',
        "2": '''<figure class="fig"><svg viewBox="0 0 240 150" aria-hidden="true">
          ''' + "".join(f'<rect class="st{i}" x="{8+i*46}" y="40" width="40" height="44" rx="2"/><text x="{28+i*46}" y="66" text-anchor="middle">{s}</text>' for i, s in enumerate(["IF","ID","EX","MEM","WB"])) + '''
          <path class="fw" d="M146 84 L146 104 L74 104 L74 86"/><path class="fw" d="M192 84 L192 114 L84 114 L84 86"/>
          <text class="cap" x="120" y="132" text-anchor="middle">forwarding paths</text>
          <path class="ck" d="M8 24 L20 24 L20 14 L32 14 L32 24 L44 24 L44 14 L56 14 L56 24 L68 24 L68 14 L80 14 L80 24 L92 24 L92 14 L104 14 L104 24 L116 24 L116 14 L128 14 L128 24 L140 24 L140 14 L152 14 L152 24 L164 24 L164 14 L176 14 L176 24 L188 24 L188 14 L200 14 L200 24 L212 24 L212 14 L224 14 L224 24 L232 24"/>
        </svg><figcaption class="mono">IF, ID, EX, MEM, WB with forwarding</figcaption></figure>''',
        "3": '''<figure class="fig"><svg viewBox="0 0 240 150" aria-hidden="true">
          <path class="tx" d="M8 50 L24 50 L24 80 L48 80 L48 50 L72 50 L72 80 L96 80 L96 50 L120 50 L120 80 L144 80 L144 50 L168 50 L168 80 L192 80 L192 50 L232 50"/>
          ''' + "".join(f'<text x="{x}" y="100" text-anchor="middle">{t}</text>' for x, t in [(36,"start"),(110,"data[7:0]"),(180,"parity"),(214,"stop")]) + '''
          ''' + "".join(f'<line class="os" x1="{24+i*1.5}" y1="112" x2="{24+i*1.5}" y2="{118 if i%16 else 126}"/>' for i in range(140)) + '''
          <text class="cap" x="120" y="142" text-anchor="middle">16x oversampled receive</text>
        </svg><figcaption class="mono">one 8-bit frame with parity</figcaption></figure>''',
    }
    css = '''
.hero { padding:4.5rem 0 3rem; border-bottom:1px solid var(--line); }
@media (max-width:52rem){ .hero{ padding-top:3rem; } }
h1 { font-weight:700; font-size:clamp(3rem,10vw,7.5rem); line-height:.88; letter-spacing:-.03em; }
.role { font-size:clamp(1.25rem,2vw,1.5rem); font-weight:500; margin-top:1rem; max-width:36rem; }
.role span { color:var(--muted); font-weight:400; }
.cta { display:flex; flex-wrap:wrap; gap:.5rem 1.5rem; margin-top:1.5rem; }
.cta a { overflow-wrap:anywhere; }
.figs > li { grid-template-columns:15rem minmax(0,1fr) 8rem; align-items:start; padding:1.75rem 1rem; }
@media (max-width:52rem){ .figs > li{ grid-template-columns:1fr; } }
.fig { margin:0; }
.fig svg { width:100%; height:auto; display:block; background:var(--surface); border:1px solid var(--line); border-radius:4px; padding:10px; transition:border-color .15s; }
.figs > li.on .fig svg { border-color:var(--accent); }
.fig figcaption { color:var(--muted); font-size:.6875rem; margin-top:.4rem; }
.fig text { font-family:'IBM Plex Mono', monospace; font-size:9px; fill:var(--ink); } .fig .cap { fill:var(--muted); }
.fig .pnl { fill:var(--canvas); stroke:var(--line); } .fig .tb { fill:var(--surface-hover); }
.fig .gate { fill:var(--surface); stroke:var(--muted); } .fig .wr { fill:none; stroke:var(--accent); stroke-width:1.5; }
.fig .ck { fill:none; stroke:var(--clock); stroke-width:1.25; }
.fig rect[class^="st"] { fill:var(--surface-hover); stroke:var(--accent); }
.fig .fw { fill:none; stroke:var(--enable); stroke-width:1.5; stroke-dasharray:4 3; }
.fig .tx { fill:none; stroke:var(--accent); stroke-width:1.75; }
.fig .os { stroke:var(--reset); stroke-width:.6; }
'''
    body = f'''<div class="hero">
    <div><h1>Rutam<br>Tasgaonkar</h1>
      <p class="role">RTL design &amp; EDA tooling. <span>{BIO}</span></p>
    <p class="cta">{CONTACT}</p></div>
  </div>
  {projects_section(figs, "proj figs")}
  {EXP_SKILLS}'''
    return page("D4 Figures", css, body)


INDEX = '''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>v3 variations</title>
<style>body{font:16px/1.6 -apple-system,system-ui,sans-serif;max-width:46rem;margin:3rem auto;padding:0 1rem;color:#1c2330}li{margin:1rem 0}a{font-weight:600}p{margin:.2rem 0;color:#555}</style></head><body>
<h1>v3: RTLMake palette, tab header, IBM Plex</h1>
<p>Shared across all four: the file-tab header, the RTLMake dark palette (with a derived light theme), Plex Sans, Condensed and Mono, outcome-first project rows, status dots that show how far each project is proven, and no GPA or graduation year. Each variation spends its boldness on one different thing.</p>
<ol>
<li><a href="d1-schematic.html">D1. Schematic</a><p>C2, refined. Signal colors carry meaning: clock pink, reset amber, selected net teal. Each part has a status LED.</p></li>
<li><a href="d2-waveform.html">D2. Waveform</a><p>Your history is a waveform view: roles are signals that go high when you started, projects are bus values, and a cursor marks now.</p></li>
<li><a href="d3-workspace.html">D3. Workspace</a><p>The hero is an editor: a file tree of projects on the left, and clicking a file opens its summary in the pane without leaving the page.</p></li>
<li><a href="d4-figures.html">D4. Figures</a><p>The quietest: a large type hero with no diagram, and each project gets a small figure explaining it (pipeline stages, a UART frame).</p></li>
</ol></body></html>'''

if __name__ == "__main__":
    for name, fn in [("d1-schematic", d1), ("d2-waveform", d2), ("d3-workspace", d3), ("d4-figures", d4)]:
        (HERE / f"{name}.html").write_text(fn())
    (HERE / "index.html").write_text(INDEX)
    print("built")
