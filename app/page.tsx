"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Camera } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Friend = { id:string; name:string; slug:string; short_intro:string|null; avatar_url:string|null; is_featured:boolean };
export default function Home() {
  const [friends,setFriends] = useState<Friend[]>([]);
  const [name,setName] = useState("");
  const [openingFriend,setOpeningFriend] = useState<Friend|null>(null);
  const router = useRouter();
  const [friendGroups,setFriendGroups] = useState<{friend_id:string;group:{id:string;name:string;slug:string|null;is_published:boolean}|null}[]>([]);
  const [searched,setSearched] = useState(false);
  useEffect(()=>{ if(!supabase) return; Promise.all([supabase.from("friends").select("id,name,slug,short_intro,avatar_url,is_featured").eq("is_published",true).order("sort_order"),supabase.from("friend_group_members").select("friend_id,group:friend_groups(id,name,slug,is_published)")]).then(([people,links])=>{setFriends((people.data||[]) as Friend[]);setFriendGroups((links.data||[]) as any[]);}); },[]);
  function findFriend(e:React.FormEvent){e.preventDefault(); const query=name.trim().toLowerCase(); const match=friends.find(f=>f.name.toLowerCase()===query||f.name.toLowerCase().includes(query)); if(!match){setSearched(true);setOpeningFriend(null);return;} setSearched(false);setOpeningFriend(match);window.setTimeout(()=>router.push(`/friends/${match.slug}`),720);}
  return <main>
    <div className="announcement"><span>✳</span> EST. IN THE LAST DAYS OF 2026 <span className="announce-right">A PLACE FOR OUR KIND OF PEOPLE ↗</span></div>
    <header className="nav wrap">
      <a className="wordmark" href="#">the usuals<span>.</span><small> by Atifur Rahman</small></a>
      <a className="nav-cta" href="#people">Find your place <ArrowUpRight size={15}/></a>
    </header>

    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot"/> a little corner made by me</div>
        <h1>Ordinary days.<br/><em>Extraordinary</em> people<span className="period">.</span></h1>
        <p className="hero-lede">A little corner for the extraordinary people who became The Usuals in my life — the ones around today, the ones from another chapter, and everyone who left a little something behind.</p>
        <div className="hero-actions"><a className="button-dark" href="#people">Find your name <ArrowUpRight size={17}/></a><span className="hand-note">come find your little corner <span>♡</span></span></div>
        <div className="hero-foot"><span>COLLECTED WITH LOVE, NOT IN ORDER</span><span>MY LITTLE ARCHIVE · 2026</span></div>
      </div>
      <div className="hero-art">
        <div className="sunburst">✳</div>
        <div className="photo-stack">
          <div className="photo-main"><div className="photo-placeholder"><span>ONE DAY<br/>WE WILL<br/>LOOK BACK<br/>AT ALL THIS.</span><Camera size={26}/></div><span className="photo-caption">a bunch of people, a million little stories.</span></div>
          <div className="photo-small"><span>✳</span><small>THE<br/>USUAL<br/>SUSPECTS</small></div>
          <div className="tape tape-one"/><div className="tape tape-two"/>
        </div>
        <div className="scribble-note">put together by<br/>Atifur Rahman <span>♡</span></div>
        <div className="floating-star">✳</div>
      </div>
    </section>

    <div className="ticker"><div className="ticker-track"><span>THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span></span><span aria-hidden="true">THE PEOPLE <span>✳</span> THE STORIES <span>✳</span> THE MEMORIES <span>✳</span> THE NONSENSE <span>✳</span></span></div></div>

    <section className="intro-section wrap" id="about">
      <div className="section-kicker">a note from me, Atifur <span>✳ written somewhere between memories</span></div>
      <div className="intro-grid"><h2>Some people just<br/><em>stay with you, you know?</em></h2><div><p>This is for my people. The ones who made ordinary days less ordinary, the ones I grew up with, the ones I still talk to, and the ones I may not see much anymore. Different chapters, different kinds of closeness — but all part of my life. I just didn’t want these little pieces to get lost.</p><p className="intro-sign">anyway, this is me keeping the memories close. <span>— Atifur Rahman ♡</span></p></div></div>
    </section>

    <section className="people-section" id="people"><div className="wrap people-inner">
      <div className="section-top"><div><div className="section-kicker">okay, your turn <span>✳ don’t be shy</span></div><h2>Is that <em>you?</em></h2></div><span className="count-pill">{friends.length.toString().padStart(2,"0")} FILES & COUNTING</span></div>
      <div className="find-box"><div className="find-copy"><span className="tiny-label">psst... looking for you</span><h3>Find your name.<br/>There’s stuff in here.</h3><p>Type the name I usually call you by — the one you know I use for you. :)</p></div><form onSubmit={findFriend} className="find-form"><label htmlFor="friend-name">যে নামে আমি তোকে ডাকতাম সবসময়</label><div className="input-row"><input id="friend-name" value={name} onChange={e=>{setName(e.target.value);setSearched(false)}} placeholder="নামটা এখানে লিখ..." required/><button aria-label="Find my file"><ArrowUpRight/></button></div>{searched&&!openingFriend&&<div className="search-result">No file found just yet. Try the name I usually call you.</div>}</form><div className="find-doodle">✳</div></div>
    </div></section>

    <section className="quote-section"><div className="wrap quote-inner"><span className="quote-mark">“</span><blockquote>Funny how people<br/>become <em>part of your story.</em></blockquote><span className="quote-credit">A LITTLE SOMETHING FROM ME · MADE WITH FONDNESS</span></div></section>

    <footer className="footer"><div className="wrap footer-top"><a className="wordmark" href="#">the usuals<span>.</span><small> by Atifur Rahman</small></a><span>MY PEOPLE, MY MEMORIES, MY LITTLE CORNER OF THE INTERNET.</span><a href="/admin">THE BACKSTAGE ↗</a></div><div className="wrap footer-bottom"><span>© 2026 THE USUALS. ALL THE USUAL RIGHTS.</span><span>TO EVERYONE WHO LEFT A MARK. ♡</span></div></footer>
    {openingFriend&&<div className="friend-transition" role="status" aria-live="polite"><div className="friend-transition-card">{openingFriend.avatar_url?<img src={openingFriend.avatar_url} alt=""/>:<span className="friend-transition-avatar">{openingFriend.name.slice(0,1)}</span>}<small>FOUND YOU IN MY MEMORIES</small><h2>{openingFriend.name}</h2><p>Taking you to your chapter...</p><div className="friend-transition-dots"><i/><i/><i/></div></div></div>}
  </main>;
}