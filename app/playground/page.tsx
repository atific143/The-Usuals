"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {supabase} from "@/lib/supabase";
type Card={id:number;face:string;pair:string};
const faces=["🍊","🪩","🧃","🛼","🍒","📼"];
const games=["memory","reaction","wheel","stars","emoji","balloons"] as const;
type Game=typeof games[number];
const fortunes=["A random old memory is waiting to make you smile.","You are today's main character.","Send a friend a completely unnecessary meme.","A tiny break is a plot twist worth taking.","Something good is closer than you think.","Your next laugh will arrive unexpectedly.","You deserve an extra-large slice of cake. 🍰"];
const riddles=[{q:"🍕 + 🐈 = ?",a:["Pizza cat","A confused chef","Cat-shaped pizza"],c:0,why:"Obviously. Pizza cat."},{q:"🌧️ + ☕ + 📖 = ?",a:["Monday morning","A perfect cozy day","A soggy library"],c:1,why:"The official recipe for a cozy day."},{q:"🦖 + 🕺 = ?",a:["Dino disco","History class","Jurassic traffic"],c:0,why:"A prehistoric dance party!"},{q:"🐢 + 🛹 = ?",a:["Slow delivery","Turtle on tour","Extreme gardening"],c:1,why:"The coolest turtle in town."}];
function shuffle<T,>(a:readonly T[]):T[]{return [...a].sort(()=>Math.random()-.5)}
function makeDeck():Card[]{return shuffle([...faces,...faces].map((face,id)=>({id,face,pair:face})))}
export default function Playground(){
 const [order,setOrder]=useState<Game[]>(()=>shuffle(games)),[step,setStep]=useState(0),game=order[step];
 const [deck,setDeck]=useState<Card[]>(makeDeck),[picked,setPicked]=useState<number[]>([]),[matched,setMatched]=useState<string[]>([]),[moves,setMoves]=useState(0),[locked,setLocked]=useState(false);
 const [reaction,setReaction]=useState<"idle"|"waiting"|"ready"|"early">("idle"),[reactionTime,setReactionTime]=useState<number|null>(null),[fortune,setFortune]=useState("");
 const [randomQuotes,setRandomQuotes]=useState<string[]>([]);
 useEffect(()=>{if(!supabase)return;supabase.from("chaos_entries").select("quote").eq("category","random-o-matic").eq("is_published",true).order("sort_order",{ascending:true}).then(({data})=>setRandomQuotes((data||[]).map((x:any)=>String(x.quote||"").trim()).filter(Boolean)));},[]);
 function spinNonsense(){const pool=randomQuotes.length?randomQuotes:fortunes;setFortune(pool[Math.floor(Math.random()*pool.length)]);}
 const [riddleIndex,setRiddleIndex]=useState(()=>Math.floor(Math.random()*riddles.length)),[answer,setAnswer]=useState<number|null>(null),[selectedMoment,setSelectedMoment]=useState<number|null>(null),[selectedNote,setSelectedNote]=useState<number|null>(null),[copiedNote,setCopiedNote]=useState(false);
const memoryMoments=[{icon:"☀️",title:"An ordinary day",note:"Some of the best memories never looked special while they were happening. That's what makes them precious."},{icon:"😂",title:"A shared laugh",note:"Years later, you might forget the joke—but you'll remember exactly how it felt to laugh together."},{icon:"🌙",title:"A long conversation",note:"A little time, a familiar voice, and a conversation that made the world feel lighter."},{icon:"🤝",title:"Someone showed up",note:"The people who stand beside us in difficult chapters become part of the story forever."},{icon:"📍",title:"A place you shared",note:"Sometimes a place becomes special simply because the right people were there with you."},{icon:"💌",title:"A friendship that changed",note:"Not every friendship stays the same. Some still deserve a warm little corner in our memories."}];
const appreciationNotes=[{icon:"🌷",title:"For always being there",message:"Just wanted to say thank you for showing up in your own way. It has meant more than you probably know."},{icon:"📼",title:"For the memories",message:"The random moments, the laughs, the little adventures—I’m glad I got to share those memories with you."},{icon:"🫶",title:"For staying in my story",message:"Even if life gets busy and we don't talk like before, I'm still grateful that our paths crossed."},{icon:"✨",title:"For being you",message:"No big occasion or reason. Just a reminder that you are appreciated, and I'm glad you're part of my story."}];
 const startAt=useRef(0),waitTimer=useRef<ReturnType<typeof setTimeout>|null>(null),mismatchTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const audioRef=useRef<AudioContext|null>(null),musicTimer=useRef<ReturnType<typeof setInterval>|null>(null);
 const [musicOn,setMusicOn]=useState(false),[autoplayBlocked,setAutoplayBlocked]=useState(false);
 function tone(ctx:AudioContext,freq:number,when:number,duration:number,wave:OscillatorType,volume:number){
  const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=wave;osc.frequency.setValueAtTime(freq,when);
  gain.gain.setValueAtTime(.0001,when);gain.gain.exponentialRampToValueAtTime(volume,when+.012);gain.gain.exponentialRampToValueAtTime(.0001,when+duration);
  osc.connect(gain);gain.connect(ctx.destination);osc.start(when);osc.stop(when+duration+.025);
 }
 async function startMusic(){
  const AudioCtx=window.AudioContext;if(!AudioCtx)return;
  const ctx=audioRef.current??new AudioCtx();audioRef.current=ctx;
  try{await ctx.resume();}catch{setAutoplayBlocked(true);return}
  if(ctx.state!=="running"){setAutoplayBlocked(true);return}
  setAutoplayBlocked(false);
  if(musicTimer.current)clearInterval(musicTimer.current);
  const melody=[659,0,784,880,0,784,659,523,587,0,659,784,0,659,523,587];
  const bass=[131,0,131,0,165,0,165,0,110,0,110,0,147,0,147,0];
  let beat=0;
  const tick=()=>{const t=ctx.currentTime+.025,slot=beat%16;
   if(melody[slot])tone(ctx,melody[slot],t,.105,"square",.035);
   if(bass[slot])tone(ctx,bass[slot],t,.19,"triangle",.075);
   if(slot===0||slot===8)tone(ctx,82,t,.13,"sine",.12);
   if(slot===4||slot===12)tone(ctx,196,t,.075,"triangle",.045);
   if(slot%2===0)tone(ctx,slot%4===0?1200:1600,t,.025,"square",.012);
   beat++;
  };
  tick();musicTimer.current=setInterval(tick,60000/132/4);setMusicOn(true);
 }
 function stopMusic(){if(musicTimer.current)clearInterval(musicTimer.current);musicTimer.current=null;setMusicOn(false);if(audioRef.current)void audioRef.current.suspend();}
 function toggleMusic(){if(musicOn)stopMusic();else void startMusic();}
 useEffect(()=>{void startMusic();return ()=>{if(waitTimer.current)clearTimeout(waitTimer.current);if(mismatchTimer.current)clearTimeout(mismatchTimer.current);if(musicTimer.current)clearInterval(musicTimer.current);if(audioRef.current)void audioRef.current.close()}},[]);
 function resetMemory(){if(mismatchTimer.current)clearTimeout(mismatchTimer.current);setDeck(makeDeck());setPicked([]);setMatched([]);setMoves(0);setLocked(false)}
 function flip(card:Card){if(locked||picked.includes(card.id)||matched.includes(card.pair))return;if(!picked.length){setPicked([card.id]);return}const first=deck.find(c=>c.id===picked[0]);setPicked([picked[0],card.id]);setMoves(m=>m+1);setLocked(true);if(first?.pair===card.pair){setMatched(old=>[...old,card.pair]);setPicked([]);setLocked(false)}else mismatchTimer.current=setTimeout(()=>{setPicked([]);setLocked(false)},750)}
 function startReaction(){if(waitTimer.current)clearTimeout(waitTimer.current);setReactionTime(null);setReaction("waiting");waitTimer.current=setTimeout(()=>{startAt.current=performance.now();setReaction("ready")},1300+Math.random()*3000)}
 function tapReaction(){if(reaction==="waiting"){if(waitTimer.current)clearTimeout(waitTimer.current);setReaction("early")}else if(reaction==="ready"){setReactionTime(Math.round(performance.now()-startAt.current));setReaction("idle")}}
 function nextGame(){if(waitTimer.current)clearTimeout(waitTimer.current);if(mismatchTimer.current)clearTimeout(mismatchTimer.current);if(step===order.length-1){setOrder(shuffle(games));setStep(0)}else setStep(s=>s+1);setDeck(makeDeck());setPicked([]);setMatched([]);setMoves(0);setLocked(false);setReaction("idle");setReactionTime(null);setFortune("");setRiddleIndex(Math.floor(Math.random()*riddles.length));setAnswer(null);setSelectedMoment(null);setSelectedNote(null);setCopiedNote(false)}
 const won=matched.length===faces.length,riddle=riddles[riddleIndex];
 return <main className="playground-page">
 <header className="playground-nav"><Link href="/" className="playground-brand">aYearOfUss<span>.</span></Link><div className="playground-nav-actions"><button className={`arcade-music-toggle ${musicOn?"playing":""}`} onClick={toggleMusic} aria-pressed={musicOn}>{musicOn?"♫ MUSIC ON":autoplayBlocked?"♫ TAP TO ENABLE":"♫ SOUND OFF"}</button><Link href="/" className="playground-back">↖ BACK TO OUR LITTLE WORLD</Link></div></header>
 <section className="playground-hero"><div className="playground-kicker">✳ THE ARCADE IS OPEN · EST. 2026</div><div className="playground-spark spark-left">✳</div><h1>THE <em>PLAY</em><br/>GROUND<span>!</span></h1><p>No menus, no decisions — just one surprise game after another. ♡<br/><span className="music-hint">ORIGINAL ARCADE BEAT · TAP PLAY THE VIBE FOR THE SOUNDTRACK</span></p><div className="arcade-sticker">NO RULES<br/>JUST FUN <b>✦</b></div></section>
 <section className="arcade-wrap"><div className="arcade-progress"><span>YOUR RANDOM ARCADE RUN</span><b>{String(step+1).padStart(2,"0")} <i>/</i> 06</b><div className="arcade-progress-track"><i style={{width:`${(step+1)/games.length*100}%`}}/></div></div>
 <section className="arcade-machine" key={game}>
 {game==="memory"&&<><div className="machine-heading"><div><small>RANDOM GAME · PAIR THEM UP</small><h2>Memory <em>Match.</em></h2><p>Find all six matching pairs. No pressure, dost.</p></div><div className="game-score"><span>MOVES</span><b>{moves.toString().padStart(2,"0")}</b></div></div><div className="memory-board">{deck.map(card=><button key={card.id} className={`memory-tile ${picked.includes(card.id)||matched.includes(card.pair)?"revealed":""} ${matched.includes(card.pair)?"paired":""}`} onClick={()=>flip(card)} aria-label={picked.includes(card.id)||matched.includes(card.pair)?card.face:"Flip card"}>{picked.includes(card.id)||matched.includes(card.pair)?card.face:"✳"}</button>)}</div><div className="game-bottom"><span>{won?"YOU DID IT! ALL PAIRS FOUND. ✨":`${matched.length} / 6 PAIRS FOUND`}</span><button className="arcade-reset" onClick={resetMemory}>↻ SHUFFLE AGAIN</button></div></>}
 {game==="reaction"&&<div className="reaction-machine"><small>QUICK! · HOW QUICK ARE YOU?</small><h2>Ready, <em>steady...</em></h2><p>Tap only when the button turns green. Don't jump the gun!</p><button className={`reaction-pad ${reaction}`} onClick={reaction==="idle"||reaction==="early"?startReaction:tapReaction}>{reaction==="idle"?(reactionTime!==null?"TRY AGAIN":"START ROUND"):reaction==="waiting"?"WAIT FOR GREEN...":reaction==="ready"?"TAP NOW!":"TOO SOON! TAP TO RETRY"}</button>{reactionTime!==null&&<div className="reaction-result">YOUR TIME <b>{reactionTime} ms</b> · NICE REFLEXES!</div>}</div>}
 {game==="wheel"&&<div className="wheel-machine"><small>THE UNIVERSE HAS A MESSAGE</small><h2>Random-<em>O-Matic.</em></h2><p>Let the machine decide your tiny dose of nonsense.</p><div className="wheel-display"><span>✳</span>{fortune||"YOUR RANDOM RESULT AWAITS"}<span>✳</span></div><button className="arcade-spin" onClick={spinNonsense}>SPIN THE NONSENSE ↻</button></div>}
 {game==="stars"&&<div className="joy-game meaningful-game"><small>EXTRA GAME · A LITTLE WALK DOWN MEMORY LANE</small><h2>Keep a <em>moment.</em></h2><p>Which kind of moment would you keep in your little corner?</p><div className="meaning-card-grid">{memoryMoments.map((moment,i)=><button key={moment.title} className={selectedMoment===i?"selected":""} onClick={()=>setSelectedMoment(i)}><span className="meaning-card-icon">{moment.icon}</span><strong>{moment.title}</strong><span className="meaning-card-hint">TAP TO REVEAL</span></button>)}</div>{selectedMoment!==null&&<div className="meaning-reveal"><small>A MOMENT WORTH KEEPING</small><p>{memoryMoments[selectedMoment].note}</p><button onClick={()=>setSelectedMoment(null)}>CHOOSE ANOTHER MOMENT ↻</button></div>}</div>}
 {game==="emoji"&&<div className="joy-game"><small>EXTRA GAME · EMOJI NONSENSE QUIZ</small><h2>Decode <em>the chaos.</em></h2><p>What do these emojis mean? Choose your answer.</p><div className="emoji-riddle">{riddle.q}</div><div className="riddle-options">{riddle.a.map((choice,i)=><button key={choice} className={answer===i?(i===riddle.c?"right":"wrong"):""} onClick={()=>setAnswer(i)} disabled={answer!==null}>{choice}</button>)}</div>{answer!==null&&<p className="joy-win">{answer===riddle.c?"CORRECT! ":"NOT QUITE! "}{riddle.why}</p>}</div>}
 {game==="balloons"&&<div className="joy-game meaningful-game"><small>EXTRA GAME · A NOTE FOR SOMEONE</small><h2>A little <em>thank you.</em></h2><p>Pick the words you wish someone could hear today.</p><div className="appreciation-grid">{appreciationNotes.map((note,i)=><button key={note.title} className={selectedNote===i?"selected":""} onClick={()=>{setSelectedNote(i);setCopiedNote(false)}}><span className="meaning-card-icon">{note.icon}</span><strong>{note.title}</strong><span className="meaning-card-hint">PICK THIS NOTE</span></button>)}</div>{selectedNote!==null&&<div className="meaning-reveal appreciation-reveal"><small>YOUR LITTLE MESSAGE</small><p>{appreciationNotes[selectedNote].message}</p><button onClick={()=>{void navigator.clipboard?.writeText(appreciationNotes[selectedNote].message).then(()=>setCopiedNote(true)).catch(()=>setCopiedNote(false))}}>{copiedNote?"COPIED! ✓":"COPY THIS NOTE ↗"}</button></div>}</div>}
</section><div className="arcade-next-row"><span>NO GAME MENU. THE NEXT SURPRISE IS ALREADY WAITING.</span><button className="arcade-next" onClick={nextGame}>{step===order.length-1?"SHUFFLE THE ARCADE ↻":"NEXT SURPRISE GAME →"}</button></div><div className="arcade-note">INSERT COIN? NAH. YOU'RE ALREADY ON THE LIST. <span>♡</span></div></section>
 <footer className="playground-footer"><span>aYearOfUss · THE LITTLE ARCADE</span><Link href="/">BACK TO THE MEMORIES ↗</Link></footer></main>
}