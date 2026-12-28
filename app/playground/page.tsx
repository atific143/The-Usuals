"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Card = { id:number; face:string; pair:string };
const faces = ["🍊","🪩","🧃","🛼","🍒","📼"];
function makeDeck():Card[] {
  return [...faces,...faces].map((face,id)=>({id,face,pair:face})).sort(()=>Math.random()-.5);
}
const fortunes = ["A random old memory is waiting to make you smile.","You are officially today's main character.","Send a friend a completely unnecessary meme.","Take a tiny break. You have earned the plot twist.","Something good is probably closer than you think.","Your next laugh will arrive unexpectedly."];

export default function Playground(){
  const [tab,setTab]=useState<"memory"|"reaction"|"wheel">("memory");
  const [deck,setDeck]=useState<Card[]>(makeDeck);
  const [picked,setPicked]=useState<number[]>([]);
  const [matched,setMatched]=useState<string[]>([]);
  const [moves,setMoves]=useState(0);
  const [locked,setLocked]=useState(false);
  const [reaction,setReaction]=useState<"idle"|"waiting"|"ready"|"early">("idle");
  const [reactionTime,setReactionTime]=useState<number|null>(null);
  const [fortune,setFortune]=useState("");
  const startAt=useRef(0);
  const waitTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const mismatchTimer=useRef<ReturnType<typeof setTimeout>|null>(null);

  useEffect(()=>()=>{if(waitTimer.current)clearTimeout(waitTimer.current);if(mismatchTimer.current)clearTimeout(mismatchTimer.current);},[]);
  function resetMemory(){if(mismatchTimer.current)clearTimeout(mismatchTimer.current);setDeck(makeDeck());setPicked([]);setMatched([]);setMoves(0);setLocked(false);}
  function flip(card:Card){
    if(locked||picked.includes(card.id)||matched.includes(card.pair))return;
    if(picked.length===0){setPicked([card.id]);return;}
    const first=deck.find(c=>c.id===picked[0]);
    setPicked([picked[0],card.id]);setMoves(m=>m+1);setLocked(true);
    if(first?.pair===card.pair){setMatched(old=>[...old,card.pair]);setPicked([]);setLocked(false);}
    else mismatchTimer.current=setTimeout(()=>{setPicked([]);setLocked(false);},750);
  }
  function startReaction(){
    if(waitTimer.current)clearTimeout(waitTimer.current);
    setReactionTime(null);setReaction("waiting");
    waitTimer.current=setTimeout(()=>{startAt.current=performance.now();setReaction("ready");},1200+Math.random()*2600);
  }
  function tapReaction(){
    if(reaction==="waiting"){if(waitTimer.current)clearTimeout(waitTimer.current);setReaction("early");}
    else if(reaction==="ready"){setReactionTime(Math.round(performance.now()-startAt.current));setReaction("idle");}
  }
  const won=matched.length===faces.length;
  return <main className="playground-page">
    <header className="playground-nav"><Link href="/" className="playground-brand">aYearOfUss<span>.</span></Link><Link href="/" className="playground-back">↖ BACK TO OUR LITTLE WORLD</Link></header>
    <section className="playground-hero"><div className="playground-kicker">✳ THE ARCADE IS OPEN · EST. 2026</div><div className="playground-spark spark-left">✳</div><h1>THE <em>PLAY</em><br/>GROUND<span>!</span></h1><p>A little nonsense never hurt anybody. Pick a game, waste a minute, stay a little longer. ♡</p><div className="arcade-sticker">NO RULES<br/>JUST FUN <b>✦</b></div></section>
    <section className="arcade-wrap">
      <div className="arcade-tabs" role="tablist" aria-label="Choose a game">
        <button className={tab==="memory"?"active":""} onClick={()=>setTab("memory")}>01 / MEMORY MATCH</button>
        <button className={tab==="reaction"?"active":""} onClick={()=>setTab("reaction")}>02 / REACTION TEST</button>
        <button className={tab==="wheel"?"active":""} onClick={()=>setTab("wheel")}>03 / RANDOM-O-MATIC</button>
      </div>
      {tab==="memory"&&<section className="arcade-machine">
        <div className="machine-heading"><div><small>GAME 01 · PAIR THEM UP</small><h2>Memory <em>Match.</em></h2><p>Find all six matching pairs. No pressure, dost.</p></div><div className="game-score"><span>MOVES</span><b>{moves.toString().padStart(2,"0")}</b></div></div>
        <div className="memory-board">{deck.map(card=><button key={card.id} className={`memory-tile ${picked.includes(card.id)||matched.includes(card.pair)?"revealed":""} ${matched.includes(card.pair)?"paired":""}`} onClick={()=>flip(card)} aria-label={picked.includes(card.id)||matched.includes(card.pair)?card.face:"Flip card"}>{picked.includes(card.id)||matched.includes(card.pair)?card.face:"✳"}</button>)}</div>
        <div className="game-bottom"><span>{won?"YOU DID IT! ALL PAIRS FOUND. ✨":`${matched.length} / 6 PAIRS FOUND`}</span><button className="arcade-reset" onClick={resetMemory}>↻ RESTART</button></div>
      </section>}
      {tab==="reaction"&&<section className="arcade-machine reaction-machine">
        <small>GAME 02 · HOW QUICK ARE YOU?</small><h2>Ready, <em>steady...</em></h2><p>Tap the big button only when it turns green. Don't jump the gun!</p>
        <button className={`reaction-pad ${reaction}`} onClick={reaction==="idle"||reaction==="early"?startReaction:tapReaction}>{reaction==="idle"?(reactionTime!==null?"TRY AGAIN":"START ROUND"):reaction==="waiting"?"WAIT FOR GREEN...":reaction==="ready"?"TAP NOW!":"TOO SOON! TAP TO RETRY"}</button>
        {reactionTime!==null&&<div className="reaction-result">YOUR TIME <b>{reactionTime} ms</b> · NICE REFLEXES!</div>}
        {reaction==="early"&&<div className="reaction-result">Too early! Wait for the green light this time.</div>}
      </section>}
      {tab==="wheel"&&<section className="arcade-machine wheel-machine">
        <small>GAME 03 · THE UNIVERSE HAS A MESSAGE</small><h2>Random-<em>O-Matic.</em></h2><p>Need a random little nudge? Let the machine decide.</p>
        <div className="wheel-display"><span>✳</span>{fortune||"YOUR RANDOM RESULT AWAITS"}<span>✳</span></div>
        <button className="arcade-spin" onClick={()=>setFortune(fortunes[Math.floor(Math.random()*fortunes.length)])}>SPIN THE NONSENSE ↻</button>
      </section>}
      <div className="arcade-note">INSERT COIN? NAH. YOU'RE ALREADY ON THE LIST. <span>♡</span></div>
    </section>
    <footer className="playground-footer"><span>aYearOfUss · THE LITTLE ARCADE</span><Link href="/">BACK TO THE MEMORIES ↗</Link></footer>
  </main>;
}
