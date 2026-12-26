import csv, math, statistics, html, argparse
def analyze(path,limit):
    if not math.isfinite(limit):raise ValueError("finite limit required")
    rows=[]
    with open(path,newline="") as f:
        for r in csv.DictReader(f):
            t,v=float(r["time_s"]),float(r["value"])
            if not math.isfinite(t) or not math.isfinite(v) or (rows and t<=rows[-1][0]): raise ValueError("invalid or unordered data")
            rows.append((t,v))
    if not rows:raise ValueError("empty input")
    vals=[v for _,v in rows]
    events=[]; start=None; peak=None
    for t,v in rows:
        if v>limit:
            if start is None: start=t; peak=v
            peak=max(peak,v)
        elif start is not None:
            events.append((start,t,peak)); start=None
    if start is not None:events.append((start,rows[-1][0],peak))
    return rows,{"samples":len(vals),"mean":statistics.mean(vals),"min":min(vals),"max":max(vals),"events":events}

def report(rows,stats,limit,source):
    low=min(min(v for _,v in rows),limit); high=max(max(v for _,v in rows),limit)
    lo=rows[0][0]; hi=rows[-1][0]
    x=lambda t:40+720*(t-lo)/max(hi-lo,1e-9)
    y=lambda v:260-220*(v-low)/max(high-low,1e-9)
    points=" ".join(f"{x(t):.1f},{y(v):.1f}" for t,v in rows)
    event_rows="".join(f"<tr><td>{a:.2f}</td><td>{b:.2f}</td><td>{p:.2f}</td></tr>" for a,b,p in stats["events"])
    return f"""<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Telemetry analysis</title><style>body{{font:16px system-ui;background:#edf2f5;color:#112d43;margin:0}}main{{max-width:900px;margin:auto;padding:32px}}section{{background:white;border-radius:12px;padding:20px;margin:20px 0}}svg{{width:100%;height:auto}}table{{width:100%;text-align:left;border-collapse:collapse}}td,th{{padding:12px;border-bottom:1px solid #ddd}}.kpi{{display:flex;gap:24px;flex-wrap:wrap}}</style><main><h1>Telemetry analysis</h1><p>{html.escape(source)} · upper threshold {limit:g}</p><section class="kpi"><b>Samples {stats['samples']}</b><b>Mean {stats['mean']:.2f}</b><b>Peak {stats['max']:.2f}</b><b>Excursions {len(stats['events'])}</b></section><section><h2>Time series</h2><svg viewBox="0 0 800 300" aria-label="Measured values over time"><line x1="40" x2="760" y1="{y(limit)}" y2="{y(limit)}" stroke="#c04a32" stroke-dasharray="6 4"/><polyline points="{points}" fill="none" stroke="#078b8b" stroke-width="2"/><text x="40" y="290">{lo:g} s</text><text x="700" y="290">{hi:g} s</text><text x="2" y="20">{high:g}</text><text x="2" y="280">{low:g}</text></svg></section><section><h2>Threshold excursions</h2><table><tr><th>Start (s)</th><th>End / last observed (s)</th><th>Peak</th></tr>{event_rows}</table></section></main></html>"""
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("input");p.add_argument("--limit",type=float,required=True);p.add_argument("--output",default="report.html");a=p.parse_args()
    rows,stats=analyze(a.input,a.limit)
    with open(a.output,"w",encoding="utf-8") as f:f.write(report(rows,stats,a.limit,a.input))
