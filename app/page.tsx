"use client";
import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Asterisk, Camera, ChevronRight, CircleHelp, Clock3, Heart, Mail, Menu, Sparkles, Users, X } from "lucide-react";
import { supabase } from "@/lib/supabase";

const features = [
  { n:"01", title:"Meet Your File", sub:"A little page about you, from my point of view.", tag:"THE PEOPLE", icon:Users, href:"#people", tone:"peach" },
  { n:"02", title:"Memory Lane", sub:"The blurry photos, the best days, the tiny details.", tag:"THE ARCHIVE", icon:Camera, href:"#memories", tone:"yellow" },
  { n:"03", title:"Open When...", sub:"Little notes for the days that need them.", tag:"THE LETTERS", icon:Mail, href:"#open-when", tone:"lavender" },
  { n:"04", title:"How Well Do You Know Me?", sub:"Let's see what you actually remember.", tag:"THE GAME", icon:CircleHelp, href:"#quiz", tone:"blue" },
  { n:"05", title:"The Friend Groups", sub:"Different chapters, shared memories, lasting connections.", tag:"THE CREWS", icon:Users, href:"#groups", tone:"green" },
  { n:"06", title:"Where It All Started", sub:"Every friendship has a first chapter.", tag:"THE BEGINNING", icon:Clock3, href:"#origins", tone:"pink" },
  { n:"07", title:"The Hall of Chaos", sub:"Unfiltered moments that deserve their own wall.", tag:"THE NONSENSE", icon:Asterisk, href:"#chaos", tone:"orange" },
];

type Friend = { id:string; name:string; slug:string; short_intro:string|null; avatar_url:string|null; is_featured:boolean };
export default function Home() {
  const [friends,setFriends] = useState<Friend[]>([]);
  const [menu,setMenu] = useState(false);
  const [name,setName] = useState("");
  const [found,setFound] = useState<Friend|null>(null);
  const [searched,setSearched] = useState(false);
  useEffect(()=>{ if(!supabase) return; supabase.from("friends").select("id,name,slug,short_intro,avatar_url,is_featured").eq("is_published",true).order("sort_order").then(({data})=>setFriends((data||[]) as Friend[])); },[]);
  function findFriend(e:React.FormEvent){e.preventDefault(); const match=friends.find(f=>f.name.toLowerCase()===name.trim().toLowerCase());setFound(match||null);setSearched(true);}
  return <main>
    <div className="announcement"><span>✳</span> EST. IN THE LAST DAYS OF 2026 <span className="announce-right">A PLACE FOR OUR KIND OF PEOPLE ↗</span></div>
    <header className="nav wrap">
      <a className="wordmark" href="#">the usuals<span>.</span></a>
      <nav className={menu?"nav-links open":"nav-links"}><a href="#people">The people</a><a href="#the-world">Explore</a><a href="#memories">Memory lane</a><a href="#about">The story</a></nav>
      <a className="nav-cta" href="#people">Find your file <ArrowUpRight size={15}/></a>
      <button className="mobile-menu" onClick={()=>setMenu(!menu)} aria-label="Toggle menu">{menu?<X/>:<Menu/>}</button>
    </header>

    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot"/> A DIGITAL SCRAPBOOK OF US</div>
        <h1>Ordinary days.<br/><em>Unusual</em> people<span className="period">.</span></h1>
        <p className="hero-lede">A personal little archive for the people who have found a place in my heart — those who are part of my life today, and those who will always be part of my story.</p>
        <div className="hero-actions"><a className="button-dark" href="#the-world">Come on in <ArrowUpRight size={17}/></a><span className="hand-note">no particular order <span>↗</span></span></div>
        <div className="hero-foot"><span>FOR EVERYONE WHO LEFT A MARK</span><span>VOL. 01 — 2026</span></div>
      </div>
      <div className="hero-art">
        <div className="sunburst">✳</div>
        <div className="photo-stack">
          <div className="photo-main"><div className="photo-placeholder"><span>YOUR<br/>FAVOURITE<br/>MEMORY GOES<br/>HERE.</span><Camera size={26}/></div><span className="photo-caption">the good old days, probably.</span></div>
          <div className="photo-small"><span>✳</span><small>THE<br/>USUAL<br/>SUSPECTS</small></div>
          <div className="tape tape-one"/><div className="tape tape-two"/>
        </div>
        <div className="scribble-note">made of memories<br/> & a little bit of chaos <span>♡</span></div>
        <div className="floating-star">✳</div>
      </div>
    </section>

    <div className="ticker"><div>THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span> THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span></div></div>

    <section className="intro-section wrap" id="about">
      <div className="section-kicker">A NOTE FROM ATIFUR RAHMAN <span>001 / 007</span></div>
      <div className="intro-grid"><h2>Not just a list of friends.<br/><em>A part of my life, kept here.</em></h2><div><p>This is for the people who have connected with my heart in their own way — the ones who are still beside me, and the ones whose chapters in my life may have changed but whose place in my story remains. For the memories, the little moments, the lessons, the laughter, and everything that made them matter.</p><p className="intro-sign">With fondness, <span>— Atifur Rahman</span></p></div></div>
    </section>

    <section className="people-section" id="people"><div className="wrap people-inner">
      <div className="section-top"><div><div className="section-kicker">PEOPLE WHO MATTER / 001</div><h2>Hey, that's <em>you.</em></h2></div><span className="count-pill">{friends.length.toString().padStart(2,"0")} FILES & COUNTING</span></div>
      <div className="find-box"><div className="find-copy"><span className="tiny-label">A LITTLE SELF-DISCOVERY</span><h3>What do you think<br/>I think about you?</h3><p>Type your name. Let's see if your file is ready.</p></div><form onSubmit={findFriend} className="find-form"><label htmlFor="friend-name">YOUR NAME, PLEASE</label><div className="input-row"><input id="friend-name" value={name} onChange={e=>{setName(e.target.value);setSearched(false)}} placeholder="The name your friends call you..." required/><button aria-label="Find my file"><ArrowUpRight/></button></div>{searched&&<div className="search-result">{found?<>Your file is ready, {found.name}. <a href={"/friends/"+found.slug}>Open it <ChevronRight size={15}/></a></>:<>No file found just yet. Try the name you usually go by.</>}</div>}</form><div className="find-doodle">✳</div></div>
      {friends.length>0&&<div className="friend-strip">{friends.filter(f=>f.is_featured).slice(0,4).map((f,i)=><a className="friend-chip" key={f.id} href={"/friends/"+f.slug}><span className="friend-number">0{i+1}</span><span>{f.name}</span><ArrowUpRight size={14}/></a>)}</div>}
    </div></section>

    <section className="features-section wrap" id="the-world"><div className="section-top"><div><div className="section-kicker">TAKE A LOOK AROUND / 007</div><h2>Pick your <em>adventure.</em></h2></div><p className="section-aside">Seven little corners.<br/>One very big story.</p></div>
      <div className="feature-grid">{features.map(f=>{const Icon=f.icon;return <a href={f.href} key={f.n} className={"feature-card "+f.tone}><div className="feature-head"><span>{f.tag}</span><span>{f.n}</span></div><div className="feature-icon"><Icon size={23}/></div><div className="feature-bottom"><div><h3>{f.title}</h3><p>{f.sub}</p></div><span className="feature-arrow"><ArrowUpRight size={19}/></span></div></a>})}</div>
    </section>

    <section className="memory-banner wrap" id="memories"><div className="memory-copy"><div className="section-kicker">THE ARCHIVE IS OPEN / 002</div><h2>Some things<br/>deserve a <em>rewind.</em></h2><p>Little moments. Big memories. The stuff that makes you say, remember when?</p><a className="button-dark" href="/memories">Walk down memory lane <ArrowUpRight size={16}/></a></div><div className="memory-art"><div className="polaroid p-one"><div>PHOTO<br/>COMING<br/>SOON</div><small>the beginning of something</small></div><div className="polaroid p-two"><div>BEST<br/>DAY<br/>EVER</div><small>proof we were there</small></div><span className="memory-spark">✳</span></div></section>

    <section className="quote-section"><div className="wrap quote-inner"><span className="quote-mark">“</span><blockquote>We didn't plan to make<br/>all these memories. <em>We just did.</em></blockquote><span className="quote-credit">A PERSONAL ARCHIVE BY ATIFUR RAHMAN — 2026</span></div></section>

    <section className="last-call wrap" id="open-when"><div><div className="section-kicker">BEFORE YOU LEAVE / 007</div><h2>There's always<br/>room for <em>one more.</em></h2></div><a className="round-link" href="#people">Find your<br/>little corner <ArrowUpRight/></a></section>
    <footer className="footer"><div className="wrap footer-top"><a className="wordmark" href="#">the usuals<span>.</span></a><span>A PERSONAL ARCHIVE OF PEOPLE, PLACES & MOMENTS — BY ATIFUR RAHMAN.</span><a href="/admin">THE BACKSTAGE ↗</a></div><div className="wrap footer-bottom"><span>© 2026 THE USUALS. ALL THE USUAL RIGHTS.</span><span>TO EVERYONE WHO LEFT A MARK. ♡</span></div></footer>
  </main>;
}