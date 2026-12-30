"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function Home() {
  const [name,setName]=useState("");
  const [message,setMessage]=useState("");
  const [sending,setSending]=useState(false);
  const [sent,setSent]=useState(false);
  const [error,setError]=useState("");
  async function sendMessage(e:React.FormEvent){
    e.preventDefault();
    if(!supabase)return;
    setSending(true);setError("");
    const {error}=await supabase.from("site_messages").insert({visitor_name:name.trim()||null,message:message.trim()});
    if(error)setError("Could not send your message right now. Please try again.");
    else{setSent(true);setName("");setMessage("");}
    setSending(false);
  }
  return (
    <main className="crt-page">
      <div className="paper-noise" aria-hidden="true" />
      <header className="crt-topbar">
        <a className="crt-logo" href="/">aYearOfUss<span>.</span></a>
        <div className="offline-stamp"><i /> THE CORNER IS TAKING A BREATHER</div>
      </header>

      <section className="crt-stage">
        <div className="stage-note note-left">A SMALL PAUSE<br/>A BIG STACK OF MEMORIES <b>↗</b></div>
        <div className="stage-note note-right">EST. IN FRIENDSHIP<br/><b>STILL IN OUR HEARTS</b></div>
        <div className="tv-wrap">
          <div className="antenna antenna-left" />
          <div className="antenna antenna-right" />
          <div className="tv-shell">
            <div className="tv-topline"><span>U.S.S. TELEVISION</span><span>MODEL 026</span></div>
            <div className="tv-front">
              <div className="tv-screen">
                <div className="screen-scanlines" />
                <div className="screen-content">
                  <div className="screen-mini">TRANSMISSION PAUSED</div>
                  <div className="screen-symbol">✳</div>
                  <h1>WE’RE<br/><em>OFFLINE.</em></h1>
                  <p>BACK SOON, WITH MORE STORIES.</p>
                  <div className="screen-footer"><span>PLEASE STAY HUMAN</span><span>♡ 001</span></div>
                </div>
              </div>
              <aside className="tv-controls">
                <div className="speaker"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div>
                <div className="dial-row"><span className="dial dial-large"/><span className="dial dial-small"/></div>
                <div className="control-label">CHANNEL / VOLUME</div>
                <div className="power-row"><span className="power-light"/><span>POWER</span></div>
              </aside>
            </div>
            <div className="tv-brand"><span>★</span> aYearOfUss <small>COLOR MEMORY SYSTEM</small></div>
          </div>
          <div className="tv-feet"><i/><i/></div>
        </div>
        <div className="sticker sticker-one">NO DRAMA<br/>JUST MEMORIES</div>
        <div className="sticker sticker-two">KEEP YOUR<br/>PEOPLE CLOSE ♡</div>
        <div className="floor-shadow" />
      </section>

      <section className="crt-copy">
        <div className="copy-kicker"><span>CHANNEL 00</span><span>BETWEEN CHAPTERS</span><span>PLEASE COME AGAIN</span></div>
        <h2>Not gone. Just <em>keeping the lights low.</em></h2>
        <p>This little corner of the internet is taking a pause for now. The memories are still here; the doors will open again when a special day gives us a reason to come home.</p>
        <div className="copy-signoff">Until the next little occasion, <strong>keep your people close. ♡</strong></div>
      </section>

      <section className="guestbook">
        <div className="guestbook-intro"><span className="guestbook-kicker">A NOTE ON THE FRIDGE · 001</span><h2>Before you go,<br/><em>leave a little something.</em></h2><p>Got something to say, a memory to share, or just dropping by? Leave it here. It’ll reach me in the Backstage.</p><div className="guestbook-doodle">✎</div></div>
        {sent ? <div className="sent-state" role="status">Your message has been sent. Thank you for stopping by. ♡ <button type="button" onClick={()=>setSent(false)}>Send another ↗</button></div> :
        <form onSubmit={sendMessage}>
          <label htmlFor="visitor-name">YOUR NAME <span>(OPTIONAL)</span></label>
          <input id="visitor-name" value={name} onChange={e=>setName(e.target.value)} maxLength={80} placeholder="What should I call you?"/>
          <label htmlFor="visitor-message">YOUR MESSAGE</label>
          <textarea id="visitor-message" value={message} onChange={e=>setMessage(e.target.value)} maxLength={1200} minLength={1} required placeholder="Write whatever’s on your mind..." rows={4}/>
          {error&&<p className="form-error" role="alert">{error}</p>}
          <button className="send-button" type="submit" disabled={sending||!message.trim()}>{sending?"SENDING…":"SEND YOUR NOTE"} <span>↗</span></button>
        </form>}
      </section>
      <footer className="crt-footer"><span>MADE OF PEOPLE · KEPT IN MEMORIES</span><span>WE’LL MEET AGAIN <b>✳</b></span></footer>

      <style jsx>{`
        .crt-page{--ink:#292b25;--cream:#f4eddd;--orange:#c65d3c;--teal:#547c78;--yellow:#e9bd61;min-height:100svh;position:relative;overflow:hidden;background:var(--cream);color:var(--ink);padding:26px clamp(20px,5vw,76px) 22px;font-family:Arial,sans-serif;isolation:isolate}
        .paper-noise{position:absolute;inset:0;z-index:-1;opacity:.12;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E")}
        .crt-topbar,.crt-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;position:relative;z-index:2}.crt-logo{font-size:20px;font-weight:950;letter-spacing:-1.2px;text-decoration:none;color:var(--ink)}.crt-logo span{color:var(--orange)}.offline-stamp{font:800 9px 'Courier New',monospace;letter-spacing:1.5px;color:#65675d}.offline-stamp i{display:inline-block;width:8px;height:8px;margin-right:9px;border-radius:50%;background:#c56a48;box-shadow:0 0 0 4px #c56a4820}
        .crt-stage{height:clamp(390px,54vw,570px);max-width:1100px;margin:4px auto 0;position:relative;display:flex;align-items:center;justify-content:center}
        .tv-wrap{position:relative;width:min(690px,75vw);z-index:1;filter:drop-shadow(0 25px 18px rgba(50,42,30,.16))}
        .antenna{position:absolute;z-index:0;bottom:95%;width:3px;height:115px;background:#4d5048;border-radius:4px;transform-origin:bottom}.antenna-left{left:44%;transform:rotate(-29deg)}.antenna-right{left:56%;transform:rotate(29deg)}
        .tv-shell{position:relative;background:#66827a;border:5px solid #3e554f;border-radius:34px 34px 25px 25px;padding:20px 20px 16px;box-shadow:inset 0 0 0 3px #9aab8a, inset 0 -10px 0 #405a53,0 12px 0 #354c46}
        .tv-topline{display:flex;justify-content:space-between;color:#e9e2ce;font:9px 'Courier New',monospace;letter-spacing:1.5px;padding:0 8px 13px}
        .tv-front{display:grid;grid-template-columns:minmax(0,1fr) 112px;gap:17px;align-items:center;background:#d9d0b9;border:5px solid #465d55;border-radius:22px;padding:14px;box-shadow:inset 0 3px 7px #4b4a3d55}
        .tv-screen{position:relative;overflow:hidden;min-height:270px;border:9px solid #4b4d43;border-radius:48% 48% 43% 43% / 9% 9% 8% 8%;background:#b94f35;box-shadow:inset 0 0 28px #321b17,0 2px 0 #f5e7c9;display:grid;place-items:center}
        .screen-scanlines{position:absolute;inset:0;opacity:.16;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0 3px,#241b18 4px 5px)}
        .screen-content{position:relative;z-index:1;text-align:center;color:#fff2d2;padding:22px 12px;width:100%}.screen-mini{font:800 9px 'Courier New',monospace;letter-spacing:2px;color:#f2c66d}.screen-symbol{font-size:32px;line-height:1.1;margin:8px 0 4px;color:#f3c66b}.screen-content h1{font-size:clamp(43px,7vw,83px);line-height:.78;letter-spacing:-.09em;margin:0;font-weight:950;text-shadow:3px 4px 0 #7f3429}.screen-content h1 em{font-style:normal;color:#f2c66d}.screen-content>p{font:800 9px 'Courier New',monospace;letter-spacing:1.4px;margin:17px 0 0}.screen-footer{display:flex;justify-content:space-between;margin-top:20px;font:8px 'Courier New',monospace;letter-spacing:1px;color:#f4d9a1}
        .tv-controls{display:flex;flex-direction:column;align-items:center;gap:12px}.speaker{display:grid;grid-template-columns:repeat(4,5px);gap:6px 7px;margin:2px 0 5px}.speaker i{width:5px;height:5px;border-radius:50%;background:#8e8876;box-shadow:inset 0 1px 1px #554f43}.dial-row{display:flex;align-items:center;gap:12px}.dial{display:block;border-radius:50%;background:repeating-conic-gradient(#d9cdb2 0deg 8deg,#8e8b78 9deg 12deg);border:5px solid #64695d;box-shadow:0 3px 0 #343e37, inset 0 0 0 4px #c8bda4}.dial-large{width:51px;height:51px}.dial-small{width:34px;height:34px}.control-label{font:7px 'Courier New',monospace;letter-spacing:.6px;color:#66695c;text-align:center}.power-row{display:flex;align-items:center;gap:7px;font:7px 'Courier New',monospace;letter-spacing:1px;color:#66695c}.power-light{width:7px;height:7px;border-radius:50%;background:#d66b43;box-shadow:0 0 7px #d66b43}
        .tv-brand{display:flex;align-items:center;gap:7px;padding:16px 8px 0;color:#f1e7d2;font:900 12px 'Courier New',monospace;letter-spacing:.5px}.tv-brand>span{color:#f0c66b}.tv-brand small{margin-left:auto;font-size:7px;letter-spacing:1px;opacity:.8}.tv-feet{display:flex;justify-content:space-between;padding:0 65px}.tv-feet i{display:block;width:32px;height:22px;background:#46594f;transform:skew(-24deg);border-radius:0 0 5px 5px}
        .stage-note{position:absolute;top:18%;font:10px/1.8 'Courier New',monospace;letter-spacing:1px;color:#777568}.stage-note b{color:var(--orange)}.note-left{left:0;transform:rotate(-7deg)}.note-right{right:0;text-align:right;transform:rotate(7deg)}
        .sticker{position:absolute;z-index:2;padding:12px 15px;background:var(--yellow);color:#3c3b30;font:900 10px/1.3 'Courier New',monospace;letter-spacing:.5px;text-align:center;box-shadow:3px 4px 0 #9c713b;transform:rotate(-9deg)}.sticker-one{left:12%;bottom:17%}.sticker-two{right:10%;top:18%;background:#d77a58;color:#fff1d5;transform:rotate(8deg)}.floor-shadow{position:absolute;bottom:5%;left:20%;right:20%;height:25px;border-radius:50%;background:#4e514333;filter:blur(13px)}
        .crt-copy{max-width:720px;margin:0 auto 42px;text-align:center;position:relative;z-index:2}.copy-kicker{display:flex;justify-content:space-between;gap:12px;border-top:1px solid #cfc6b4;border-bottom:1px solid #cfc6b4;padding:10px 0;font:8px 'Courier New',monospace;letter-spacing:1.3px;color:#777568}.crt-copy h2{font:700 clamp(28px,4vw,43px)/1.1 Georgia,serif;letter-spacing:-1.5px;margin:22px 0 10px}.crt-copy h2 em{color:var(--orange);font-weight:500}.crt-copy>p{max-width:570px;margin:0 auto;color:#69695f;font-size:13px;line-height:1.8}.copy-signoff{margin-top:15px;font:italic 14px Georgia,serif;color:#777568}.copy-signoff strong{color:var(--ink)}
        .guestbook{max-width:850px;margin:0 auto 45px;display:grid;grid-template-columns:1fr .9fr;gap:36px;align-items:center;padding:27px 32px;background:#e5dcc8;border:1px solid #d0c4ae;box-shadow:7px 7px 0 #c6b69b;position:relative;z-index:2}.guestbook-intro{position:relative}.guestbook-kicker{font:9px 'Courier New',monospace;letter-spacing:1.4px;color:var(--orange);font-weight:800}.guestbook h2{font:700 29px/1.05 Georgia,serif;letter-spacing:-1px;margin:12px 0}.guestbook h2 em{font-weight:500;color:var(--teal)}.guestbook-intro p{font-size:12px;line-height:1.7;color:#69675d;max-width:330px}.guestbook-doodle{position:absolute;right:8px;top:0;font:42px Georgia,serif;color:#c66a4b;transform:rotate(-12deg)}
        .guestbook form{display:grid;gap:8px}.guestbook label{font:800 9px 'Courier New',monospace;letter-spacing:1px;margin-top:4px;color:#55564d}.guestbook label span{font-weight:400;color:#8c8577}.guestbook input,.guestbook textarea{width:100%;border:1px solid #c5b9a3;background:#f7f1e5;padding:11px 12px;color:var(--ink);font:13px Arial,sans-serif;outline:none}.guestbook input:focus,.guestbook textarea:focus{border-color:var(--teal);box-shadow:0 0 0 3px #547c7820}.guestbook textarea{resize:vertical}.guestbook input::placeholder,.guestbook textarea::placeholder{color:#aaa18f}.send-button{display:flex;justify-content:space-between;align-items:center;border:0;background:var(--ink);color:#fff2d7;padding:13px 15px;font:800 9px 'Courier New',monospace;letter-spacing:1.3px;cursor:pointer;margin-top:5px}.send-button:disabled{opacity:.5;cursor:not-allowed}.send-button span{font-size:17px}.form-error{font-size:11px;color:#a13f30;margin:0}.sent-state{text-align:center;font:14px/1.8 Georgia,serif;color:#3c5148}.sent-state button{display:block;margin:12px auto 0;border:1px solid #547c78;background:transparent;color:#3e665d;padding:9px 14px;cursor:pointer;font:10px 'Courier New',monospace;letter-spacing:.5px}
        .crt-footer{font:8px 'Courier New',monospace;font-weight:700;letter-spacing:1.2px;color:#817c6e}.crt-footer b{color:var(--orange);font-size:15px;margin-left:5px}
        @media(max-width:700px){.crt-page{padding:20px 17px}.offline-stamp{font-size:7px;letter-spacing:.6px}.crt-stage{height:390px;margin-top:25px}.tv-wrap{width:min(590px,94vw)}.tv-shell{padding:13px 12px 12px;border-radius:25px}.tv-front{grid-template-columns:minmax(0,1fr) 74px;gap:8px;padding:8px;border-width:4px}.tv-screen{min-height:205px;border-width:6px}.screen-content h1{font-size:clamp(42px,11vw,65px)}.tv-controls{gap:9px}.dial-large{width:39px;height:39px}.dial-small{width:27px;height:27px}.speaker{gap:5px 5px;grid-template-columns:repeat(4,4px)}.speaker i{width:4px;height:4px}.control-label{font-size:5px}.tv-brand{font-size:9px;padding-top:12px}.tv-brand small{font-size:5px}.tv-topline{font-size:7px}.tv-feet{padding:0 42px}.tv-feet i{width:25px;height:16px}.stage-note{font-size:7px;top:7%}.note-left{left:3%}.note-right{right:3%}.sticker-one{left:0;bottom:7%}.sticker-two{right:0;top:12%}.sticker{font-size:8px;padding:9px 10px}.floor-shadow{bottom:0}.crt-copy{margin-bottom:30px}.copy-kicker{font-size:6px;letter-spacing:.5px}.crt-copy h2{font-size:30px}.crt-copy>p{font-size:12px}.guestbook{grid-template-columns:1fr;gap:14px;padding:22px 18px;margin-bottom:30px}.guestbook h2{font-size:27px}.guestbook-doodle{right:12px}.crt-footer{font-size:6px;letter-spacing:.5px}}
        @media(max-width:390px){.crt-stage{height:350px}.tv-front{grid-template-columns:minmax(0,1fr) 62px}.tv-screen{min-height:180px}.screen-content h1{font-size:39px}.tv-controls{gap:7px}.dial-large{width:34px;height:34px}.dial-small{width:23px;height:23px}.tv-brand small{display:none}.sticker{font-size:7px}.stage-note{font-size:6px}}
        @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
      `}</style>
    </main>
  );
}