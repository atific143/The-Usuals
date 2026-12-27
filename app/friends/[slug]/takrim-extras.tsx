"use client";
import {useEffect,useMemo,useState} from "react";
import {supabase} from "@/lib/supabase";
type Station={id:string;name:string;station_type:string;description?:string;logo_url?:string;sort_order:number};
type Memory={station_id:string;photo_urls:string[];memory_text:string;personal_note:string};
type Note={id:string;visitor_name:string|null;message:string;entry_type:"note"|"guestbook";created_at:string};
const FRIEND_ID="7af6cf11-9683-433a-90ea-332913816121";
const STATUS=["Active","No contact but friend","Closed"] as const;
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function TakrimStatusBadge() {
 const [status,setStatus]=useState<string>("Active");
 useEffect(()=>{if(!supabase)return;let alive=true;const load=async()=>{const {data}=await supabase!.from("site_settings").select("value").eq("key","takrim_friendship_status").maybeSingle();if(alive&&data?.value?.status&&STATUS.includes(data.value.status))setStatus(data.value.status)};void load();const channel=supabase.channel("takrim-status-public").on("postgres_changes",{event:"*",schema:"public",table:"site_settings",filter:"key=eq.takrim_friendship_status"},()=>void load()).subscribe();return()=>{alive=false;supabase?.removeChannel(channel)}},[]);
 return <div className="takrim-status-row"><strong className={"takrim-status status-"+(status==="Active"?"active":status==="Closed"?"closed":"quiet")}>{status}</strong></div>;
}
export default function TakrimExtras({stations}:{stations:Station[]}) {
 const [visitor,setVisitor]=useState(""),[showVisitor,setShowVisitor]=useState(false),[visitorDone,setVisitorDone]=useState(false);
 const [memories,setMemories]=useState<Memory[]>([]),[note,setNote]=useState(""),[guest,setGuest]=useState(""),[notice,setNotice]=useState(""),[guestTicket,setGuestTicket]=useState(false);
 const [opened,setOpened]=useState<string[]>([]),[chosen,setChosen]=useState<number[]>([]),[matched,setMatched]=useState<number[]>([]),[quiz,setQuiz]=useState(0),[stationStep,setStationStep]=useState(0),[confetti,setConfetti]=useState(false);
 useEffect(()=>{let alive=true; (async()=>{if(!supabase)return;const {data:m}=await supabase.from("takrim_station_memories").select("*");if(!alive)return;setMemories(m||[]);if(!sessionStorage.getItem("takrim-visitor-asked"))setShowVisitor(true);else setVisitorDone(true);})();return()=>{alive=false}},[]);
 const saveVisitor=async(skip=false)=>{if(!skip&&visitor.trim()&&supabase){await supabase.from("takrim_visitors").insert({friend_id:FRIEND_ID,visitor_name:visitor.trim().slice(0,80)});sessionStorage.setItem("takrim-visitor-name",visitor.trim().slice(0,80));}sessionStorage.setItem("takrim-visitor-asked","1");setShowVisitor(false);setVisitorDone(true)};
 const saveEntry=async(type:"note"|"guestbook",value:string)=>{if(!value.trim()){setNotice("Write something first.");return;}if(!supabase)return;const {error}=await supabase.from("takrim_notes").insert({friend_id:FRIEND_ID,visitor_name:sessionStorage.getItem("takrim-visitor-name"),message:value.trim().slice(0,500),entry_type:type});if(error){setNotice("Could not send just now. Please try again.");return;}if(type==="note")setNote("");else{setGuest("");setGuestTicket(true)}setNotice(type==="note"?"Your note has been sent.":"");};
 const cards=useMemo(()=>[0,1,2,3,4,5],[]);
 const pickCard=(i:number)=>{if(chosen.length===2||matched.includes(i)||chosen.includes(i))return;const next=[...chosen,i];setChosen(next);if(next.length===2){if(Math.floor(next[0]/2)===Math.floor(next[1]/2)){setMatched(v=>[...v,...next]);setOpened(v=>[...v,"match-"+Math.floor(i/2)]);setChosen([])}else setTimeout(()=>setChosen([]),850)}};
 const answerQuiz=(correct:boolean)=>{if(correct){setQuiz(v=>v+1);setStationStep(v=>Math.min(v+1,3));if(quiz>=2){setConfetti(true);setTimeout(()=>setConfetti(false),2400)}}};
 const tapStation=(i:number)=>{if(i===stationStep){setStationStep(v=>v+1);if(i===2){setConfetti(true);setTimeout(()=>setConfetti(false),2400)}}else setStationStep(0)};
 return <div className="takrim-extras">
 {showVisitor&&!visitorDone&&<div className="takrim-visitor-card"><p>What should I call you?</p><div><input value={visitor} maxLength={80} onChange={e=>setVisitor(e.target.value)} placeholder="Your name (optional)"/><button onClick={()=>saveVisitor(false)}>Continue</button><button className="takrim-skip" onClick={()=>saveVisitor(true)}>Skip</button></div></div>}
 <div className="takrim-status-row"><span>FRIENDSHIP STATUS</span><strong className={"takrim-status status-"+(status==="Active"?"active":status==="Closed"?"closed":"quiet")}>{status}</strong></div>
 <section className="takrim-station-journey"><div className="takrim-scroll-train" style={{transform:`translateY(${stationStep*52}px)`}} aria-hidden="true">🚂</div>
 {stations.map((station,index)=>{const memory=memories.find(m=>m.station_id===station.id);return <article className="takrim-memory-stop" key={station.id} id={"takrim-stop-"+station.id}><div className="takrim-stop-marker">{String(index+1).padStart(2,"0")}</div><div className="takrim-memory-card"><span className="takrim-memory-kicker">STATION {index+1}</span><h3>{station.name}</h3>{station.description&&<p className="takrim-station-description">{station.description}</p>}<div className="takrim-memory-photos">{memory?.photo_urls?.length?memory.photo_urls.map((url,i)=><img key={url+i} src={url} alt="Memory" loading="lazy"/>):<div className="takrim-photo-placeholder">[PHOTO HERE]</div>}</div><p>{memory?.memory_text||" [MEMORY TEXT PLACEHOLDER] "}</p><p className="takrim-personal-note">{memory?.personal_note||"[PERSONAL NOTE PLACEHOLDER]"}</p><button className="takrim-envelope" onClick={()=>setOpened(v=>v.includes(station.id)?v.filter(x=>x!==station.id):[...v,station.id])}><span>✉</span>{opened.includes(station.id)?"Close letter":"Open sealed letter"}</button>{opened.includes(station.id)&&<div className="takrim-letter-open"> {memory?.personal_note||"[PERSONAL NOTE PLACEHOLDER]"} </div>}</div></article>})}
 </section>
 <section className="takrim-games">
 <div className="takrim-game-card"><h3>Memory match</h3><p>Find a matching pair to open a little memory.</p><div className="takrim-match-grid">{cards.map(i=><button key={i} className={matched.includes(i)?"matched":chosen.includes(i)?"flipped":""} onClick={()=>pickCard(i)}>{matched.includes(i)?"♡":chosen.includes(i)?"✦":"?"}</button>)}</div>{opened.some(x=>x.startsWith("match-"))&&<p className="takrim-game-reveal">[MEMORY PLACEHOLDER]</p>}</div>
 <div className="takrim-game-card"><h3>Guess the memory</h3><p>Which stop came first in this journey?</p><div className="takrim-quiz-options">{["STRANGERS","Ideal School","Hazera Taju College"].map((x,i)=><button key={x} onClick={()=>answerQuiz(i===0)}>{x}</button>)}</div><small>{quiz} correct answers · train progress {stationStep}/3</small></div>
 <div className="takrim-game-card"><h3>Station tap game</h3><p>Tap the stations in journey order.</p><div className="takrim-station-taps">{["STRANGERS",...stations.map(s=>s.name)].slice(0,3).map((x,i)=><button key={x} className={i<stationStep?"done":""} onClick={()=>tapStation(i)}>{x}</button>)}</div>{confetti&&<div className="takrim-confetti" aria-live="polite">✦ ✧ ✦ ✧ ✦ ✧ ✦</div>}</div>
 </section>
 <section className="takrim-note-section"><h2>Leave a note for Takrim.</h2><textarea maxLength={500} rows={4} value={note} onChange={e=>setNote(e.target.value)} placeholder="Write a little note..."/><div className="takrim-note-actions"><small>{note.length}/500</small><button onClick={()=>saveEntry("note",note)}>Send</button></div>{notice&&<p className="takrim-note-confirm">{notice}</p>}</section>
 <section className="takrim-guestbook"><h2>Final stop guestbook.</h2><textarea maxLength={500} rows={3} value={guest} onChange={e=>setGuest(e.target.value)} placeholder="Leave a message..."/><button onClick={()=>saveEntry("guestbook",guest)}>Leave message</button>{guestTicket&&<div className="takrim-ticket"><span>✦ FINAL STOP ✦</span><strong>You've reached Takrim's final stop.</strong><small>aYearOfUss · TAKRIM</small></div>}</section>

 </div>
}
