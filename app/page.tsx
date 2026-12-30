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
    <main className="closed-screen">
      <div className="grain" aria-hidden="true" />
      <div className="name-ribbons" aria-hidden="true">
        <div className="name-band band-one"><span>RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF</span></div>
        <div className="name-band band-two"><span>RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF</span></div>
        <div className="name-band band-three"><span>RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF</span></div>
        <div className="name-band band-four"><span>RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF</span></div>
        <div className="name-band band-five"><span>RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF   RAIHAN NUREN TAKRIM DURLOB TANISHA NIJHUM SHAAN HOSSAIN ZARIF SHITAB SAMI ATIHAR RAIYAN RAYAN SIAM MUSTAFIZ TAWSIF</span></div>
      </div>
      <div className="topline"><span className="mini-mark">aYearOfUss<span>.</span></span><span className="status"><i /> TEMPORARILY OFFLINE</span></div>
      <section className="offline-content" aria-labelledby="offline-title">
        <div className="orbit-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core">✳</div><span className="spark spark-one">✦</span><span className="spark spark-two">✧</span><span className="spark spark-three">· · ·</span><span className="spark spark-four">✳</span></div>
        <p className="eyebrow">A LITTLE PAUSE BETWEEN CHAPTERS</p>
        <h1 id="offline-title">Currently<br /><em>offline.</em></h1>
        <p className="message">This little corner of the internet is taking a pause for now.</p>
        <p className="submessage">The memories are still here. The doors will open again when a special day gives us a reason to come home.</p>
        <div className="divider"><span /> <b>✳</b> <span /></div>
        <p className="signoff">Until the next little occasion,<br /><strong>keep your people close. ♡</strong></p>
        <section className="message-box" aria-labelledby="leave-message-title">
          <div className="message-heading"><span>BEFORE YOU GO · ♡</span><h2 id="leave-message-title">Leave a little message.</h2><p>Got something to say, a memory to share, or just dropping by? Leave it here. It’ll reach me in the Backstage.</p></div>
          {sent ? <div className="sent-state" role="status">Your message has been sent. Thank you for stopping by. ♡ <button type="button" onClick={()=>setSent(false)}>Send another</button></div> :
          <form onSubmit={sendMessage}>
            <label htmlFor="visitor-name">YOUR NAME <span>(optional)</span></label>
            <input id="visitor-name" value={name} onChange={e=>setName(e.target.value)} maxLength={80} placeholder="What should I call you?"/>
            <label htmlFor="visitor-message">YOUR MESSAGE</label>
            <textarea id="visitor-message" value={message} onChange={e=>setMessage(e.target.value)} maxLength={1200} minLength={1} required placeholder="Write whatever’s on your mind..." rows={4}/>
            {error&&<p className="form-error" role="alert">{error}</p>}
            <button className="send-button" type="submit" disabled={sending||!message.trim()}>{sending?"SENDING…":"SEND MESSAGE"} <span>↗</span></button>
          </form>}
        </section>
      </section>
      <footer className="bottomline"><span>MADE OF PEOPLE · KEPT IN MEMORIES</span><span>WE'LL MEET AGAIN <b>↗</b></span></footer>
      <style jsx>{`
        .closed-screen{min-height:100svh;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(22px,4vw,54px);color:#fff;background:radial-gradient(ellipse at 15% 85%,rgba(224,157,83,.92),transparent 38%),radial-gradient(ellipse at 84% 12%,rgba(70,119,112,.9),transparent 43%),linear-gradient(125deg,#d9c9a8 0%,#8ca69a 48%,#315e5b 100%);isolation:isolate}
        .closed-screen:before{content:"";position:absolute;inset:-10%;z-index:0;pointer-events:none;opacity:.55;background:repeating-linear-gradient(130deg,transparent 0 170px,rgba(244,221,171,.72) 171px 175px,transparent 176px 340px)}
        .name-ribbons{position:absolute;inset:-35%;z-index:0;overflow:hidden;pointer-events:none;opacity:.34}
        .name-band{position:absolute;left:-35%;width:190%;height:auto;display:block;overflow:visible;white-space:nowrap;border:0;background:transparent;box-shadow:none;transform:rotate(-45deg);color:rgba(255,247,222,.94);font-size:clamp(25px,4.2vw,62px);line-height:1.1;font-weight:950;letter-spacing:1px;text-shadow:0 3px 16px rgba(70,0,35,.2)}
        .name-band span{display:block;min-width:max-content;animation:name-flow 30s ease-in-out infinite}
        .band-one{top:7%;}.band-two{top:27%;}.band-three{top:47%;}.band-four{top:67%;}.band-five{top:87%;}
        .band-two span,.band-four span{animation-direction:reverse;animation-duration:38s}
        @keyframes name-flow{0%{transform:translate3d(-14%,0,0) skewY(-3deg)}25%{transform:translate3d(-4%,12px,0) skewY(2deg)}50%{transform:translate3d(6%,0,0) skewY(-2deg)}75%{transform:translate3d(-4%,-12px,0) skewY(3deg)}100%{transform:translate3d(-14%,0,0) skewY(-3deg)}}
        @media(prefers-reduced-motion:reduce){.name-band span{animation:none}}
        .grain{position:absolute;inset:0;z-index:-1;opacity:.13;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E")}
        .topline,.bottomline{display:flex;align-items:center;justify-content:space-between;gap:18px;position:relative;z-index:1}.mini-mark{font-size:18px;font-weight:850;letter-spacing:-.8px}.mini-mark span{color:#f0c66f}
        .status{display:flex;align-items:center;gap:9px;font-size:9px;font-weight:800;letter-spacing:2px}.status i{width:7px;height:7px;border-radius:50%;background:#ffe38b;box-shadow:0 0 12px #ffe38b}
        .offline-content{width:min(680px,100%);margin:12px auto 28px;text-align:center;position:relative;z-index:1}.orbit-art{height:clamp(150px,24vh,230px);width:clamp(150px,24vh,230px);margin:0 auto 20px;position:relative;display:grid;place-items:center}
        .orbit{position:absolute;border:1px solid rgba(255,255,255,.48);border-radius:50%;transform:rotate(-28deg)}.orbit-one{inset:8% 0}.orbit-two{inset:0 8%;transform:rotate(55deg)}
        .orbit-core{height:64%;width:64%;border-radius:50%;display:grid;place-items:center;font-size:clamp(48px,8vw,76px);background:linear-gradient(145deg,rgba(255,221,123,.92),rgba(244,87,86,.18) 52%,rgba(128,0,72,.8));box-shadow:0 22px 70px rgba(82,0,42,.2);color:#fff7df}
        .spark{position:absolute;color:#fff8e8}.spark-one{top:4%;right:5%;font-size:25px}.spark-two{left:0;bottom:20%;font-size:32px}.spark-three{right:-4%;bottom:22%;font-size:18px;letter-spacing:5px}.spark-four{top:22%;left:7%;font-size:14px}
        .eyebrow{font-size:10px;font-weight:850;letter-spacing:3px;margin:0 0 12px;color:rgba(255,255,255,.8)}h1{font-size:clamp(64px,12vw,132px);line-height:.78;letter-spacing:-.085em;margin:0;text-transform:uppercase;font-weight:950;text-shadow:0 12px 35px rgba(91,0,43,.16)}h1 em{font-style:normal;color:#f0c66f}
        .message{font-size:clamp(16px,2vw,21px);font-weight:650;margin:27px 0 8px;letter-spacing:-.35px}.submessage{max-width:480px;margin:0 auto;color:rgba(255,255,255,.78);font-size:13px;line-height:1.8}
        .divider{display:flex;align-items:center;justify-content:center;gap:15px;margin:25px auto 18px;color:#f0c66f}.divider span{height:1px;width:55px;background:rgba(255,255,255,.35)}.divider b{font-size:16px}.signoff{font-size:12px;line-height:1.8;color:rgba(255,255,255,.8);margin:0}.signoff strong{color:#fff;font-size:13px}
        .message-box{margin:38px auto 0;text-align:left;max-width:520px;padding:24px;border:1px solid rgba(255,255,255,.35);border-radius:22px;background:rgba(93,0,54,.18);backdrop-filter:blur(12px);box-shadow:0 18px 55px rgba(83,0,40,.13)}
        .message-heading{text-align:center}.message-heading>span{font-size:8px;font-weight:850;letter-spacing:2px;color:#f0c66f}.message-heading h2{font-size:24px;letter-spacing:-1px;margin:7px 0}.message-heading p{font-size:12px;line-height:1.7;color:rgba(255,255,255,.78);margin:0 auto 20px;max-width:390px}
        .message-box form{display:grid;gap:9px}.message-box label{font-size:9px;font-weight:850;letter-spacing:1.5px;margin-top:5px}.message-box label span{opacity:.65;font-weight:500;letter-spacing:0}
        .message-box input,.message-box textarea{width:100%;border:1px solid rgba(255,255,255,.3);border-radius:11px;background:rgba(255,255,255,.12);padding:12px 13px;color:#fff;font:inherit;font-size:13px;outline:none}.message-box input::placeholder,.message-box textarea::placeholder{color:rgba(255,255,255,.55)}.message-box input:focus,.message-box textarea:focus{border-color:#f0c66f;box-shadow:0 0 0 3px rgba(255,227,154,.13)}.message-box textarea{resize:vertical}
        .send-button{display:flex;justify-content:space-between;align-items:center;border:0;border-radius:999px;background:#f0c66f;color:#5c1734;padding:13px 17px;font-size:10px;font-weight:900;letter-spacing:1.5px;cursor:pointer;margin-top:7px}.send-button:disabled{opacity:.55;cursor:not-allowed}.send-button span{font-size:17px}
        .form-error{font-size:11px;color:#ffe5a7;margin:0}.sent-state{text-align:center;font-size:13px;line-height:1.8;padding:16px}.sent-state button{display:block;margin:12px auto 0;border:1px solid rgba(255,255,255,.5);border-radius:99px;background:transparent;color:#fff;padding:8px 14px;cursor:pointer;font:inherit;font-size:11px}
        .bottomline{font-size:8px;font-weight:800;letter-spacing:1.6px;color:rgba(255,255,255,.72)}.bottomline b{color:#f0c66f;font-size:14px;margin-left:5px}
        @media(max-width:560px){.closed-screen{padding:22px 20px 25px}.status{font-size:8px;letter-spacing:1px}.offline-content{margin:0 auto 18px}.orbit-art{height:155px;width:155px;margin-bottom:18px}h1{font-size:clamp(60px,17vw,92px)}.eyebrow{font-size:8px;letter-spacing:2px}.message{margin-top:23px}.submessage{font-size:12px}.bottomline{font-size:7px;letter-spacing:1px}.message-box{padding:19px 16px;margin-top:30px}}
        @media(prefers-reduced-motion:no-preference){.orbit-one{animation:drift 18s linear infinite}.orbit-two{animation:drift 24s linear infinite reverse}@keyframes drift{to{transform:rotate(332deg)}}}
      `}</style>
    </main>
  );
}