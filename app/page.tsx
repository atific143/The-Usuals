export default function Home() {
  return (
    <main className="closed-screen">
      <div className="grain" aria-hidden="true" />
      <div className="topline">
        <span className="mini-mark">aYearOfUss<span>.</span></span>
        <span className="status"><i /> TEMPORARILY OFFLINE</span>
      </div>

      <section className="offline-content" aria-labelledby="offline-title">
        <div className="orbit-art" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit-core">✳</div>
          <span className="spark spark-one">✦</span>
          <span className="spark spark-two">✧</span>
          <span className="spark spark-three">· · ·</span>
          <span className="spark spark-four">✳</span>
        </div>
        <p className="eyebrow">A LITTLE PAUSE BETWEEN CHAPTERS</p>
        <h1 id="offline-title">Currently<br /><em>offline.</em></h1>
        <p className="message">This little corner of the internet is taking a pause for now.</p>
        <p className="submessage">The memories are still here. The doors will open again when a special day gives us a reason to come home.</p>
        <div className="divider"><span /> <b>✳</b> <span /></div>
        <p className="signoff">Until the next little occasion,<br /><strong>keep your people close. ♡</strong></p>
      </section>

      <footer className="bottomline">
        <span>MADE OF PEOPLE · KEPT IN MEMORIES</span>
        <span>WE'LL MEET AGAIN <b>↗</b></span>
      </footer>

      <style jsx>{`
        .closed-screen{min-height:100svh;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(22px,4vw,54px);color:#fff;background:radial-gradient(ellipse at 18% 82%,rgba(255,177,43,.95),transparent 38%),radial-gradient(ellipse at 82% 12%,rgba(184,0,91,.95),transparent 42%),linear-gradient(125deg,#e95a31 0%,#d52b62 48%,#97004e 100%);isolation:isolate}
        .grain{position:absolute;inset:0;z-index:-1;opacity:.13;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E")}
        .topline,.bottomline{display:flex;align-items:center;justify-content:space-between;gap:18px;position:relative;z-index:1}
        .mini-mark{font-size:18px;font-weight:850;letter-spacing:-.8px}.mini-mark span{color:#ffe08a}
        .status{display:flex;align-items:center;gap:9px;font-size:9px;font-weight:800;letter-spacing:2px}.status i{width:7px;height:7px;border-radius:50%;background:#ffe38b;box-shadow:0 0 12px #ffe38b}
        .offline-content{width:min(680px,100%);margin:12px auto 28px;text-align:center;position:relative;z-index:1}
        .orbit-art{height:clamp(150px,24vh,230px);width:clamp(150px,24vh,230px);margin:0 auto 20px;position:relative;display:grid;place-items:center}
        .orbit{position:absolute;border:1px solid rgba(255,255,255,.48);border-radius:50%;transform:rotate(-28deg)}.orbit-one{inset:8% 0}.orbit-two{inset:0 8%;transform:rotate(55deg)}
        .orbit-core{height:64%;width:64%;border-radius:50%;display:grid;place-items:center;font-size:clamp(48px,8vw,76px);background:linear-gradient(145deg,rgba(255,221,123,.92),rgba(244,87,86,.18) 52%,rgba(128,0,72,.8));box-shadow:0 22px 70px rgba(82,0,42,.2);color:#fff7df}
        .spark{position:absolute;color:#fff8e8}.spark-one{top:4%;right:5%;font-size:25px}.spark-two{left:0;bottom:20%;font-size:32px}.spark-three{right:-4%;bottom:22%;font-size:18px;letter-spacing:5px}.spark-four{top:22%;left:7%;font-size:14px}
        .eyebrow{font-size:10px;font-weight:850;letter-spacing:3px;margin:0 0 12px;color:rgba(255,255,255,.8)}
        h1{font-size:clamp(64px,12vw,132px);line-height:.78;letter-spacing:-.085em;margin:0;text-transform:uppercase;font-weight:950;text-shadow:0 12px 35px rgba(91,0,43,.16)}
        h1 em{font-style:normal;color:#ffe39a}
        .message{font-size:clamp(16px,2vw,21px);font-weight:650;margin:27px 0 8px;letter-spacing:-.35px}
        .submessage{max-width:480px;margin:0 auto;color:rgba(255,255,255,.78);font-size:13px;line-height:1.8}
        .divider{display:flex;align-items:center;justify-content:center;gap:15px;margin:25px auto 18px;color:#ffe39a}.divider span{height:1px;width:55px;background:rgba(255,255,255,.35)}.divider b{font-size:16px}
        .signoff{font-size:12px;line-height:1.8;color:rgba(255,255,255,.8);margin:0}.signoff strong{color:#fff;font-size:13px}
        .bottomline{font-size:8px;font-weight:800;letter-spacing:1.6px;color:rgba(255,255,255,.72)}.bottomline b{color:#ffe39a;font-size:14px;margin-left:5px}
        @media(max-width:560px){.closed-screen{padding:22px 20px 25px}.status{font-size:8px;letter-spacing:1px}.offline-content{margin:0 auto 18px}.orbit-art{height:155px;width:155px;margin-bottom:18px}h1{font-size:clamp(60px,17vw,92px)}.eyebrow{font-size:8px;letter-spacing:2px}.message{margin-top:23px}.submessage{font-size:12px}.bottomline{font-size:7px;letter-spacing:1px}}
        @media(prefers-reduced-motion:no-preference){.orbit-one{animation:drift 18s linear infinite}.orbit-two{animation:drift 24s linear infinite reverse}@keyframes drift{to{transform:rotate(332deg)}}}
      `}</style>
    </main>
  );
}