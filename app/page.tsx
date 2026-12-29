"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Camera } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Friend = { id:string; name:string; slug:string; short_intro:string|null; avatar_url:string|null; is_featured:boolean };
type Group = { id:string; name:string; slug:string|null; is_published:boolean };
export default function Home() {
  const [friends,setFriends] = useState<Friend[]>([]);
  const [name,setName] = useState("");
  const [openingFriend,setOpeningFriend] = useState<Friend|null>(null);
  const router = useRouter();
  const [groups,setGroups] = useState<Group[]>([]);
  const [searched,setSearched] = useState(false);
  const [groupName,setGroupName] = useState("");
  const [groupSearched,setGroupSearched] = useState(false);
  const voiceAudioRef = useRef<HTMLAudioElement|null>(null);
  const [voiceNotePlaying,setVoiceNotePlaying] = useState(false);
  function toggleVoiceNote(){ const audio=voiceAudioRef.current; if(!audio) return; if(audio.paused){ audio.muted=false; audio.volume=1; if(audio.ended) audio.currentTime=0; const playPromise=audio.play(); if(playPromise) playPromise.then(()=>setVoiceNotePlaying(true)).catch((error)=>{ console.error("Voice note playback failed:",error, "Media error:",audio.error?.code,audio.error?.message); setVoiceNotePlaying(false); }); } else { audio.pause(); setVoiceNotePlaying(false); } }
  useEffect(()=>{ if(!supabase) return; Promise.all([supabase.from("friends").select("id,name,slug,short_intro,avatar_url,is_featured").eq("is_published",true).order("sort_order"),supabase.from("friend_groups").select("id,name,slug,is_published").eq("is_published",true).not("slug","is",null).order("name")]).then(([people,groupRows])=>{setFriends((people.data||[]) as Friend[]);setGroups((groupRows.data||[]) as Group[]);}); },[]);
  function findFriend(e:React.FormEvent){e.preventDefault(); const query=name.trim().toLowerCase(); const match=friends.find(f=>f.name.toLowerCase()===query||f.name.toLowerCase().includes(query)); if(!match){setSearched(true);setOpeningFriend(null);return;} setSearched(false);setOpeningFriend(match);window.setTimeout(()=>router.push(`/friends/${match.slug}`),720);}
  const publishedGroups=groups.filter(g=>g.is_published&&g.slug);
  const matchingGroups=groupName.trim()?publishedGroups.filter(g=>{const q=groupName.trim().toLowerCase();const n=g.name.toLowerCase();if(n.includes(q)||q.includes(n))return true;const qt=q.split(/\\s+/);const nt=n.split(/\\s+/);return qt.every(word=>nt.some(part=>part.includes(word)||word.includes(part)||part.slice(0,5)===word.slice(0,5)));}):[];
  function findGroup(e:React.FormEvent){e.preventDefault();if(matchingGroups.length===1){setGroupSearched(false);router.push(`/groups/${matchingGroups[0].slug}`);return;}if(matchingGroups.length>1){setGroupSearched(false);return;}setGroupSearched(true);}
  return <main>
    <div className="announcement"><span>✳</span> EST. IN THE LAST DAYS OF 2026 <span className="announce-right">A PLACE FOR OUR KIND OF PEOPLE ↗</span></div>
    <header className="nav wrap">
      <a className="wordmark" href="#">aYearOfUss<span>.</span><small> by Atifur Rahman</small></a>
      <a className="nav-cta" href="#people">Find your place <ArrowUpRight size={15}/></a>
    </header>

    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot"/> a little corner made by me</div>
        <h1>Ordinary days.<br/><em>Extraordinary</em> people<span className="period">.</span></h1>
        <p className="hero-lede">A little corner for the extraordinary people who became aYearOfUss in my life — the ones around today, the ones from another chapter, and everyone who left a little something behind.</p>
        <div className="hero-actions"><a className="button-dark" href="#people">Find your name <ArrowUpRight size={17}/></a><span className="hand-note">come find your little corner in my heart dost! <span>♡</span></span></div>
        <div className="atif-voice-note"><button type="button" className="atif-voice-note-button" onClick={toggleVoiceNote} aria-pressed={voiceNotePlaying}><span className="atif-voice-note-icon">{voiceNotePlaying?"Ⅱ":"♫"}</span><span>A voice note from Atif</span><span className="atif-voice-note-arrow">{voiceNotePlaying?"Ⅱ":"▶"}</span></button><audio ref={voiceAudioRef} src="/vggggggg.mp3" preload="auto" playsInline onEnded={()=>setVoiceNotePlaying(false)} onPause={()=>setVoiceNotePlaying(false)} onPlay={()=>setVoiceNotePlaying(true)} onError={()=>{console.error("Could not load /vggggggg.mp3");setVoiceNotePlaying(false);}}>Your browser does not support audio playback.</audio></div>
        <div className="hero-foot"><span>COLLECTED WITH LOVE, NOT IN ORDER</span><span>MY LITTLE ARCHIVE · 2026</span></div>
      </div>
      <div className="hero-art">
        <div className="sunburst">✳</div>
        <div className="photo-stack">
          <div className="photo-main"><div className="photo-placeholder"><span>ONE DAY<br/>WE WILL<br/>LOOK BACK<br/>AT ALL THIS.</span><Camera size={26}/></div><span className="photo-caption">a bunch of people, a million little stories.</span></div>
          <div className="photo-small"><span>✳</span><small>aYearOfUss</small></div>
          <div className="tape tape-one"/><div className="tape tape-two"/>
        </div>
        <div className="scribble-note">put together by<br/>Atifur Rahman <span>♡</span></div>
        <div className="floating-star">✳</div>
      </div>
    </section>

    <div className="ticker-welcome"><span>✳</span> Welcome dost! Ei website-e tor naamta niche search de… dekhbi, tor jonno koto kichu lukaye rekhechi! :P ♡</div>

    <div className="friends-chase-lane" aria-label="Six cartoon friends running together">
      <svg className="friends-chase-art" viewBox="0 0 900 150" role="img" aria-hidden="true">
        <g className="chase-pack">
          <g className="chase-runner boy" transform="translate(12 8)">
            <ellipse cx="48" cy="127" rx="31" ry="6" fill="#b9a88e" opacity=".22"/>
            <path className="leg leg-a" d="M39 91 L28 116 L12 124" fill="none" stroke="#34312f" strokeWidth="12" strokeLinecap="round"/>
            <path className="leg leg-b" d="M57 91 L69 111 L87 115" fill="none" stroke="#34312f" strokeWidth="12" strokeLinecap="round"/>
            <path d="M31 57 Q48 48 65 59 L72 94 Q49 104 26 92Z" fill="#e7a27e" stroke="#39332f" strokeWidth="3"/>
            <path d="M34 65 L18 80 L8 72 M63 65 L78 76 L87 67" fill="none" stroke="#39332f" strokeWidth="8" strokeLinecap="round"/>
            <circle cx="48" cy="37" r="24" fill="#f2c6a6" stroke="#39332f" strokeWidth="3"/>
            <path d="M25 34 Q23 7 48 10 Q71 10 72 34 L65 26 L58 19 L49 27 L42 18 L33 29Z" fill="#39302d"/>
            <circle cx="40" cy="39" r="2.5" fill="#302b29"/><circle cx="56" cy="39" r="2.5" fill="#302b29"/>
            <path d="M43 49 Q49 55 55 48" fill="none" stroke="#9b5c50" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M13 124 Q4 121 6 115 Q16 110 25 117" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
            <path d="M82 116 Q93 111 99 119 Q98 126 86 126 L76 122" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
          </g>
          <g className="chase-runner girl" transform="translate(158 8)">
            <ellipse cx="48" cy="127" rx="31" ry="6" fill="#b9a88e" opacity=".22"/>
            <path className="leg leg-a" d="M39 91 L27 112 L13 120" fill="none" stroke="#7c6d86" strokeWidth="12" strokeLinecap="round"/>
            <path className="leg leg-b" d="M57 91 L70 112 L87 116" fill="none" stroke="#7c6d86" strokeWidth="12" strokeLinecap="round"/>
            <path d="M30 57 Q48 48 66 58 L72 91 Q49 101 26 92Z" fill="#e8a8a0" stroke="#39332f" strokeWidth="3"/>
            <path d="M33 64 L17 77 L8 68 M64 64 L80 77 L89 68" fill="none" stroke="#39332f" strokeWidth="8" strokeLinecap="round"/>
            <circle cx="48" cy="37" r="23" fill="#f2c6a6" stroke="#39332f" strokeWidth="3"/>
            <path d="M25 42 Q17 7 49 9 Q79 11 72 49 L66 31 Q56 17 43 23 Q34 22 25 42Z" fill="#4a332e"/>
            <path d="M29 30 Q10 40 18 61" fill="none" stroke="#4a332e" strokeWidth="9" strokeLinecap="round"/>
            <circle cx="40" cy="39" r="2.5" fill="#302b29"/><circle cx="56" cy="39" r="2.5" fill="#302b29"/>
            <path d="M43 49 Q49 55 55 48" fill="none" stroke="#9b5c50" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M13 120 Q3 117 6 111 Q16 106 25 114" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
            <path d="M82 117 Q93 112 99 120 Q98 127 86 127 L76 123" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
          </g>
          <g className="chase-runner boy" transform="translate(304 8)">
            <ellipse cx="48" cy="127" rx="31" ry="6" fill="#b9a88e" opacity=".22"/>
            <path className="leg leg-a" d="M39 91 L26 112 L12 120" fill="none" stroke="#53677d" strokeWidth="12" strokeLinecap="round"/>
            <path className="leg leg-b" d="M57 91 L70 111 L88 115" fill="none" stroke="#53677d" strokeWidth="12" strokeLinecap="round"/>
            <path d="M30 57 Q48 48 66 58 L72 91 Q49 101 26 92Z" fill="#8fa8c0" stroke="#39332f" strokeWidth="3"/>
            <path d="M33 64 L17 77 L8 68 M64 64 L80 77 L89 68" fill="none" stroke="#39332f" strokeWidth="8" strokeLinecap="round"/>
            <circle cx="48" cy="37" r="23" fill="#dba987" stroke="#39332f" strokeWidth="3"/>
            <path d="M25 34 Q24 9 48 10 Q70 10 72 33 L62 24 L53 18 L44 25 L35 18Z" fill="#302b29"/>
            <circle cx="40" cy="39" r="2.5" fill="#302b29"/><circle cx="56" cy="39" r="2.5" fill="#302b29"/>
            <path d="M43 49 Q49 55 55 48" fill="none" stroke="#9b5c50" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M12 120 Q3 117 6 111 Q16 106 25 114" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
            <path d="M83 116 Q94 111 100 119 Q99 126 87 126 L77 122" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
          </g>
          <g className="chase-runner girl" transform="translate(450 8)">
            <ellipse cx="48" cy="127" rx="31" ry="6" fill="#b9a88e" opacity=".22"/>
            <path className="leg leg-a" d="M39 91 L27 112 L13 120" fill="none" stroke="#b68b69" strokeWidth="12" strokeLinecap="round"/>
            <path className="leg leg-b" d="M57 91 L70 112 L87 116" fill="none" stroke="#b68b69" strokeWidth="12" strokeLinecap="round"/>
            <path d="M30 57 Q48 48 66 58 L72 91 Q49 101 26 92Z" fill="#f0d58e" stroke="#39332f" strokeWidth="3"/>
            <path d="M33 64 L17 77 L8 68 M64 64 L80 77 L89 68" fill="none" stroke="#39332f" strokeWidth="8" strokeLinecap="round"/>
            <circle cx="48" cy="37" r="23" fill="#f2c6a6" stroke="#39332f" strokeWidth="3"/>
            <path d="M25 42 Q17 8 49 9 Q78 11 72 47 L65 29 Q53 17 42 22 Q32 24 25 42Z" fill="#5a3d32"/>
            <circle cx="68" cy="17" r="9" fill="#5a3d32"/>
            <circle cx="40" cy="39" r="2.5" fill="#302b29"/><circle cx="56" cy="39" r="2.5" fill="#302b29"/>
            <path d="M43 49 Q49 55 55 48" fill="none" stroke="#9b5c50" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M13 120 Q3 117 6 111 Q16 106 25 114" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
            <path d="M82 117 Q93 112 99 120 Q98 127 86 127 L76 123" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
          </g>
          <g className="chase-runner boy" transform="translate(596 8)">
            <ellipse cx="48" cy="127" rx="31" ry="6" fill="#b9a88e" opacity=".22"/>
            <path className="leg leg-a" d="M39 91 L27 112 L12 120" fill="none" stroke="#4a4542" strokeWidth="12" strokeLinecap="round"/>
            <path className="leg leg-b" d="M57 91 L70 111 L87 115" fill="none" stroke="#4a4542" strokeWidth="12" strokeLinecap="round"/>
            <path d="M30 57 Q48 48 66 58 L72 91 Q49 101 26 92Z" fill="#b7a6a0" stroke="#39332f" strokeWidth="3"/>
            <path d="M33 64 L17 77 L8 68 M64 64 L80 77 L89 68" fill="none" stroke="#39332f" strokeWidth="8" strokeLinecap="round"/>
            <circle cx="48" cy="37" r="23" fill="#e7b995" stroke="#39332f" strokeWidth="3"/>
            <path d="M25 34 Q23 9 48 10 Q70 10 72 34 L63 25 L54 18 L44 26 L35 18Z" fill="#49362f"/>
            <circle cx="40" cy="39" r="2.5" fill="#302b29"/><circle cx="56" cy="39" r="2.5" fill="#302b29"/>
            <path d="M43 49 Q49 55 55 48" fill="none" stroke="#9b5c50" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M12 120 Q3 117 6 111 Q16 106 25 114" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
            <path d="M82 116 Q93 111 99 119 Q98 126 86 126 L76 122" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
          </g>
          <g className="chase-runner girl" transform="translate(742 8)">
            <ellipse cx="48" cy="127" rx="31" ry="6" fill="#b9a88e" opacity=".22"/>
            <path className="leg leg-a" d="M39 91 L27 112 L13 120" fill="none" stroke="#8c7c9d" strokeWidth="12" strokeLinecap="round"/>
            <path className="leg leg-b" d="M57 91 L70 112 L87 116" fill="none" stroke="#8c7c9d" strokeWidth="12" strokeLinecap="round"/>
            <path d="M30 57 Q48 48 66 58 L72 91 Q49 101 26 92Z" fill="#c7b7d8" stroke="#39332f" strokeWidth="3"/>
            <path d="M33 64 L17 77 L8 68 M64 64 L80 77 L89 68" fill="none" stroke="#39332f" strokeWidth="8" strokeLinecap="round"/>
            <circle cx="48" cy="37" r="23" fill="#f2c6a6" stroke="#39332f" strokeWidth="3"/>
            <path d="M25 42 Q17 8 49 9 Q78 11 72 47 L65 29 Q53 17 42 22 Q32 24 25 42Z" fill="#44302d"/>
            <path d="M28 31 Q10 42 18 62" fill="none" stroke="#44302d" strokeWidth="9" strokeLinecap="round"/>
            <circle cx="40" cy="39" r="2.5" fill="#302b29"/><circle cx="56" cy="39" r="2.5" fill="#302b29"/>
            <path d="M43 49 Q49 55 55 48" fill="none" stroke="#9b5c50" strokeWidth="2.5" strokeLinecap="round"/>
            <path d="M13 120 Q3 117 6 111 Q16 106 25 114" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
            <path d="M82 117 Q93 112 99 120 Q98 127 86 127 L76 123" fill="#f7efe1" stroke="#39332f" strokeWidth="3"/>
          </g>
          <path d="M0 132 l-15 -5 m20 13 l-12 1 M890 128 l15 -5 m-17 13 l13 2" stroke="#d59a70" strokeWidth="3" strokeLinecap="round" opacity=".7"/>
          <text x="105" y="26" fontSize="19" fill="#e69a72">✳</text><text x="545" y="23" fontSize="17" fill="#d7a84e">✦</text><text x="865" y="27" fontSize="18" fill="#d7a84e">✳</text>
        </g>
      </svg>
    </div>
    <style jsx>{`
      .friends-chase-lane{height:112px;width:100%;overflow:hidden;position:relative;display:flex;align-items:center;background:transparent;isolation:isolate}
      .friends-chase-art{width:min(900px,94vw);height:100%;overflow:visible;flex:none;animation:friends-run-across 22s linear infinite}
      .chase-pack{transform-box:fill-box;transform-origin:center;animation:friends-bounce .42s ease-in-out infinite alternate}
      .chase-runner{transform-box:fill-box;transform-origin:center bottom;animation:runner-hop .38s ease-in-out infinite alternate}
      .chase-runner:nth-of-type(2){animation-delay:-.09s}.chase-runner:nth-of-type(3){animation-delay:-.18s}.chase-runner:nth-of-type(4){animation-delay:-.27s}.chase-runner:nth-of-type(5){animation-delay:-.12s}.chase-runner:nth-of-type(6){animation-delay:-.22s}
      .leg{transform-box:fill-box;transform-origin:top center;animation:leg-run .24s ease-in-out infinite alternate}
      .leg-b{animation-delay:-.24s}
      @keyframes friends-run-across{from{transform:translateX(-102%)}to{transform:translateX(102vw)}}
      @keyframes friends-bounce{from{translate:0 2px}to{translate:0 -5px}}
      @keyframes runner-hop{from{translate:0 2px}to{translate:0 -3px}}
      @keyframes leg-run{from{rotate:-17deg}to{rotate:19deg}}
      @media(max-width:760px){.friends-chase-lane{height:82px}.friends-chase-art{width:760px;max-width:none;animation-duration:18s}}
      @media(prefers-reduced-motion:reduce){.friends-chase-art,.chase-pack,.chase-runner,.leg{animation:none!important}.friends-chase-art{transform:none}}
    `}</style>
    <div className="ticker"><div className="ticker-track"><span>THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span> THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span> THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span></span><span aria-hidden="true">THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span> THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span> THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span></span></div></div>

    <section className="intro-section wrap" id="about">
      <div className="section-kicker">a note from me, Atifur <span>✳ written somewhere between memories</span></div>
      <div className="intro-grid"><h2>This is the story<br/>of my <em>2026.</em></h2><div><p>A year filled with people, unexpected connections, countless memories, and bonds that became a part of who I am. It’s about the people who came closer than I ever imagined, became an important part of my life, and are still here, making new memories with me.</p><p className="intro-memory-highlight">But it’s also about the ones who were once super-duper close to me, but are no longer part of my everyday life. Some bonds came to an end before this year did, and some people quietly became memories instead of companions. And yet, this story wouldn’t be complete without them.</p><p>Not everyone who leaves my life disappears from my story. Some people will always have their own chapter here, their own little corner in my memories, and a place in the moments that made me who I am.</p><p>And if you’re visiting this website, maybe you’ll find your name somewhere in these pages. Maybe you’ll recognise a familiar face, remember a moment we shared, or discover a little story you never knew. I hope you laugh, feel nostalgic, and find a little piece of yourself here too.</p><p><strong>Every bond mattered. Every chapter belongs. And every one of you will always have a place in my story.</strong></p><p className="intro-sign">welcome to my 2026 — a little piece of my life, kept here forever. <span>— Atifur Rahman ♡</span></p></div></div>
    </section>

    <section className="people-section" id="people"><div className="wrap people-inner">
      <div className="section-top"><div><div className="section-kicker">THE LITTLE ROLL CALL <span>✳ YOUR NAME BELONGS HERE</span></div><h2>Hey, <em>is that you?</em></h2></div><span className="count-pill">{friends.length.toString().padStart(2,"0")} PEOPLE IN MY LITTLE WORLD</span></div>
      <div className="find-box"><div className="find-copy"><span className="tiny-label">I made a page for you ♡</span><h3>Your little corner<br/>is waiting.</h3><p>Search the name I call you by. I might have tucked a few memories in there.</p></div><form onSubmit={findFriend} className="find-form"><label htmlFor="friend-name">তোর নামটা ইংরেজিতে লিখে খুঁজে দেখ তো ♡</label><div className="input-row"><input id="friend-name" value={name} onChange={e=>{setName(e.target.value);setSearched(false)}} placeholder="নামটা এখানে লিখ..." required/><button aria-label="Find my page"><ArrowUpRight/></button></div>{searched&&!openingFriend&&<div className="search-result" role="alert">Oops! You don’t meet the minimum criteria for being a friend of Atif. :P<br/><span>Either that, or I know you by a completely different name. Try again!</span></div>}</form><div className="find-doodle">✳</div></div>
      <div className="find-box group-find-box"><div className="find-copy"><span className="tiny-label">A chapter we made together ✳</span><h3>Looking for<br/>your people?</h3><p>Search a group name and step into the memories you all made together.</p></div><form onSubmit={findGroup} className="find-form"><label htmlFor="group-name">গ্রুপের নামটা লিখে খুঁজে দেখ ♡</label><div className="input-row"><input id="group-name" value={groupName} onChange={e=>{setGroupName(e.target.value);setGroupSearched(false)}} placeholder="e.g. Introvert Hangouts" required/><button aria-label="Find group"><ArrowUpRight/></button></div>{matchingGroups.length>0&&<div className="group-search-results" aria-label="Matching groups">{matchingGroups.map(g=><a className="group-search-result" href={`/groups/${g.slug}`} key={g.id}><span>{g.name}</span><small>OPEN GROUP MEMORIES ↗</small></a>)}</div>}{groupSearched&&matchingGroups.length===0&&<div className="search-result" role="alert">Oops! Couldn’t find that group. Maybe it goes by another name? Try again. ♡</div>}</form><div className="find-doodle">✳</div></div>
    </div></section>

    <section className="playground-invite"><div className="wrap playground-invite-inner"><div><span className="section-kicker">A LITTLE DETOUR · JUST FOR FUN ✳</span><h2>Memories are nice.<br/><em>But have you played?</em></h2><p>Take a tiny break at the aYearOfUss arcade. Three games, zero seriousness.</p></div><a className="playground-invite-link" href="/playground">ENTER THE PLAYGROUND ↗</a><span className="invite-doodle">✳</span></div></section>

    <section className="quote-section"><div className="wrap quote-inner"><span className="quote-mark">“</span><blockquote>Funny how people<br/>become <em>part of your story.</em></blockquote><span className="quote-credit">A LITTLE SOMETHING FROM ME · MADE WITH FONDNESS</span></div></section>

    <footer className="footer"><div className="wrap footer-top"><a className="wordmark" href="#">aYearOfUss<span>.</span><small> by Atifur Rahman</small></a><span>MY PEOPLE, MY MEMORIES, MY LITTLE CORNER OF THE INTERNET.</span><a href="/admin">THE BACKSTAGE ↗</a></div><div className="wrap footer-bottom"><span>© 2026 aYearOfUss. ALL THE USUAL RIGHTS.</span><span>TO EVERYONE WHO LEFT A MARK. ♡</span></div></footer>
    {openingFriend&&<div className="friend-transition" role="status" aria-live="polite"><div className="friend-transition-card"><div className="transition-ticket-top"><span>aYearOfUss EXPRESS</span><span>NO. 2026 ♡</span></div><div className="transition-route"><span className="transition-station active">HOME</span><span className="transition-rail"><i/></span><span className="transition-station">YOUR CHAPTER</span></div><div className="transition-ticket-body">{openingFriend.avatar_url?<img src={openingFriend.avatar_url} alt=""/>:<span className="friend-transition-avatar">{openingFriend.name.slice(0,1)}</span>}<div className="transition-found"><small>✳ LOOK WHO I FOUND!</small><h2>{openingFriend.name}</h2><p>Your little corner is just around the bend...</p></div></div><div className="transition-ticket-bottom"><span>ONE FRIEND · A MILLION LITTLE MEMORIES</span><div className="friend-transition-dots"><i/><i/><i/></div></div><span className="transition-ticket-stamp">ADMIT<br/>ONE</span></div></div>}
  </main>;
}