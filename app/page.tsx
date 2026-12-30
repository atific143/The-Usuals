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
      <div className="beta-launch-tag" aria-label="Beta version, pre-launch testing on 30 December 2026"><span className="beta-tag-dot"/> <strong>BETA VERSION</strong><span className="beta-tag-divider"/> PRE-LAUNCH TEST · 30 DEC 2026</div>
      <a className="nav-cta" href="/create-corner">Create your corner <ArrowUpRight size={15}/></a>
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
      <img
        className="friends-chase-gif"
        src="/images/chibi-friends-running.gif"
        alt="Six cartoon friends running together"
        draggable="false"
      />
    </div>
    <style jsx>{`
      .friends-chase-lane{height:190px;width:100%;overflow:hidden;position:relative;display:block;background:transparent;isolation:isolate}
      .friends-chase-gif{display:block;position:absolute;left:-100%;top:50%;height:145px;width:auto;max-width:min(650px,45vw);object-fit:contain;object-position:center;flex:none;animation:friends-walk-across 12s linear infinite}
      @keyframes friends-walk-across{0%{left:-100%;transform:translateY(-50%)}25%{transform:translateY(calc(-50% - 5px))}50%{transform:translateY(calc(-50% + 4px))}75%{transform:translateY(calc(-50% - 4px))}100%{left:100%;transform:translateY(-50%)}}
      @media(max-width:760px){.friends-chase-lane{height:145px}.friends-chase-gif{height:108px;max-width:88vw;animation-duration:13s}}
      @media(prefers-reduced-motion:reduce){.friends-chase-gif{animation:none;right:50%;top:50%;transform:translate(50%,-50%)}}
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