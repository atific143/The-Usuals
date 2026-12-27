"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Camera, Heart, MapPin, Mountain, Sparkles } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Item = any;
export default function FriendJourney() {
  const params = useParams<{slug:string}>();
  const [friend,setFriend] = useState<Item>(null);
  const [stories,setStories] = useState<Item[]>([]);
  const [memories,setMemories] = useState<Item[]>([]);
  const [groups,setGroups] = useState<Item[]>([]);
  const [schools,setSchools] = useState<Item[]>([]);
  const [stations,setStations] = useState<Item[]>([]);
  const [letters,setLetters] = useState<Item[]>([]);
  const [chaos,setChaos] = useState<Item[]>([]);
  const [loading,setLoading] = useState(true);
  const [loadError,setLoadError] = useState<string|null>(null);
  const isTakrim = String(friend?.name || "").trim().toLowerCase() === "takrim";
  const heroStations = useMemo(() => {
    const base = [
      {id:"default-strangers",name:"STRANGERS",logo_url:null},
      {id:"default-ideal-school",name:"Ideal School",logo_url:null},
      {id:"default-hazera-taju",name:"Hazera Taju College",logo_url:null}
    ];
    return isTakrim ? [
      ...base.map((item:any)=>stations.find((station:any)=>String(station.name||"").trim().toLowerCase()===item.name.toLowerCase())||item),
      ...stations.filter((station:any)=>!base.some((item:any)=>item.name.toLowerCase()===String(station.name||"").trim().toLowerCase()))
    ] : stations;
  },[stations,isTakrim]);

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase || !params.slug) { setLoadError("The connection to my memory archive is unavailable right now. Please refresh in a moment."); setLoading(false); return; }
      setLoading(true);
      const {data:f,error:fError} = await supabase.from("friends").select("*").eq("slug",params.slug).eq("is_published",true).maybeSingle();
      if (!alive) return;
      if (fError) { setLoadError("I couldn’t load this chapter from my archive. Please refresh and try again."); setLoading(false); return; }
      if (!f) { setFriend(null); setLoading(false); return; }
      setFriend(f);
      const [s,m,g,i,l,st] = await Promise.all([
        supabase.from("story_friends").select("story:stories(*)").eq("friend_id",f.id),
        supabase.from("memory_friends").select("memory:memories(*)").eq("friend_id",f.id),
        supabase.from("friend_group_members").select("group:friend_groups(*)").eq("friend_id",f.id),
        supabase.from("friend_institutions").select("note,from_year,to_year,institution:institutions(*)").eq("friend_id",f.id),
        supabase.from("open_when_messages").select("*").eq("friend_id",f.id).eq("is_published",true),
        supabase.from("friend_stations").select("*").eq("friend_id",f.id).eq("is_published",true).order("sort_order",{ascending:true}).order("created_at",{ascending:true})
      ]);
      if (!alive) return;
      setStories((s.data||[]).map((x:any)=>x.story).filter(Boolean).filter((x:any)=>x.is_published));
      setMemories((m.data||[]).map((x:any)=>x.memory).filter(Boolean).filter((x:any)=>x.is_published));
      setGroups((g.data||[]).map((x:any)=>x.group).filter(Boolean).filter((x:any)=>x.is_published));
      setSchools((i.data||[]).filter((x:any)=>x.institution));
      setStations(st.data||[]);
      setLetters(l.data||[]);
      const {data:chaosData} = await supabase.from("chaos_entries").select("*").eq("is_published",true);
      if (alive) setChaos((chaosData||[]).filter((x:any)=>x.group_id && (g.data||[]).some((y:any)=>y.group?.id===x.group_id)));
      if (alive) setLoading(false);
    }
    load();
    return () => { alive = false; };
  },[params.slug]);

  const railwayPathRef = useRef<SVGPathElement|null>(null);
  const [railwayStations,setRailwayStations] = useState<{x:number;y:number}[]>([]);
  const [railwaySleepers,setRailwaySleepers] = useState<{x:number;y:number;angle:number}[]>([]);
  useEffect(() => {
    const path = railwayPathRef.current;
    if (!path) return;
    const measure = () => {
      const length = path.getTotalLength();
      const stationCount = Math.max(heroStations.length,3);
      const start = length * 0.17;
      const end = length * 0.97;
      const points = Array.from({length:stationCount},(_,index) => {
        const distance = start + (end-start) * ((index+0.5)/stationCount);
        const point = path.getPointAtLength(distance);
        return {x:point.x,y:point.y};
      });
      const sleepers = [];
      for(let distance=0; distance<=length; distance+=24) {
        const point=path.getPointAtLength(distance);
        const before=path.getPointAtLength(Math.max(0,distance-1));
        const after=path.getPointAtLength(Math.min(length,distance+1));
        const angle=Math.atan2(after.y-before.y,after.x-before.x)*180/Math.PI+90;
        sleepers.push({x:point.x,y:point.y,angle});
      }
      setRailwayStations(points);
      setRailwaySleepers(sleepers);
    };
    const frame=requestAnimationFrame(measure);
    window.addEventListener("resize",measure);
    return () => {cancelAnimationFrame(frame);window.removeEventListener("resize",measure);};
  },[heroStations]);
  const featuredStory = useMemo(() => {
    const personal = String(friend?.personal_thoughts || "").toLowerCase();
    if (!personal.trim()) return null;
    const words = new Set(personal.match(/[a-z0-9]+/g) || []);
    if (words.size < 12) return null;
    return stories.find((story:any) => {
      const body = String(story.body || "").toLowerCase();
      const storyWords = new Set(body.match(/[a-z0-9]+/g) || []);
      if (storyWords.size < 12) return false;
      let shared = 0;
      words.forEach((word:string) => { if (storyWords.has(word)) shared++; });
      return shared / Math.min(words.size, storyWords.size) >= 0.28;
    }) || null;
  },[friend,stories]);

  const featuredThought = featuredStory && String(featuredStory.body || "").length > String(friend?.personal_thoughts || "").length
    ? featuredStory.body
    : friend?.personal_thoughts;

  const moments = useMemo(() => {
    const all = [
      ...stories.filter((x:any)=>!featuredStory || x.id!==featuredStory.id).map((x:any)=>({kind:"story",date:x.happened_at||x.created_at,title:x.title,body:x.body,image:x.cover_url,tag:"A SHARED STORY"})),
      ...memories.map((x:any)=>({kind:"memory",date:x.memory_date||x.created_at,title:x.title,body:x.caption,images:x.image_urls,tag:"A LITTLE MEMORY"})),
    ];
    return all.sort((a:any,b:any)=>String(a.date||"9999").localeCompare(String(b.date||"9999")));
  },[stories,memories,featuredStory]);

  if (loading) return <main className="journey-loading"><span>aYearOfUss</span><h1>Finding your chapter...</h1><div className="loading-path"/></main>;
  if (loadError) return <main className="journey-loading"><span>aYearOfUss</span><h1>My archive is taking a moment.</h1><p>{loadError}</p><a href="/">← Back to my little archive</a></main>;
  if (!friend) return <main className="journey-loading"><a href="/">← Back to aYearOfUss</a><h1>This chapter is not here yet.</h1><p>Check the name you entered, or ask Atif to add your file.</p></main>;



  return <main className="journey-page">
    <header className="journey-nav"><a href="/" className="journey-brand">aYearOfUss<span>.</span></a><a href="/" className="back-link"><ArrowLeft size={15}/> ALL CHAPTERS</a></header>
    <section className={`journey-hero ${isTakrim ? "journey-hero-takrim" : ""}`} style={{backgroundColor:"#f8f3e7"}}>
      {isTakrim ? <div className="takrim-built-hero">
        <div className="takrim-built-copy">
          <div className="takrim-built-tag"><Sparkles size={15}/> A CHAPTER IN MY STORY</div>
          <div className="takrim-built-photo">{friend.avatar_url?<img src={friend.avatar_url} alt={friend.name}/>:<span>{friend.name.slice(0,1).toUpperCase()}</span>}</div>
          <div className="takrim-built-heading">
            <p>THIS ONE'S FOR</p>
            <h1>{friend.name}<span>.</span></h1>
            {friend.short_intro&&<div className="takrim-built-subtitle">{friend.short_intro}</div>}
            <div className="takrim-built-scroll">SCROLL THROUGH OUR STORY <span>↓</span></div>
          </div>
        </div>
        <div className="takrim-railway-scroll"><div className="takrim-railway">
          <svg className="takrim-railway-svg" viewBox="0 0 1986 792" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="takrimRailGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#e8a18d"/><stop offset="28%" stopColor="#aa8bcf"/><stop offset="52%" stopColor="#efc96c"/><stop offset="76%" stopColor="#e8a18d"/><stop offset="100%" stopColor="#b8d9c3"/>
              </linearGradient>
            </defs>
            <path ref={railwayPathRef} id="takrim-rail-route" d="M -30 480 C 160 430 250 650 510 660 C 790 675 850 350 1110 355 C 1300 355 1350 565 1530 545 C 1725 525 1670 235 1865 275 C 1940 290 1980 340 2030 365" fill="none"/>
            {railwaySleepers.map((tie,index)=><rect key={index} x={tie.x-5} y={tie.y-18} width="10" height="36" rx="2" transform={`rotate(${tie.angle} ${tie.x} ${tie.y})`} fill="#b99b83" opacity=".78"/>)}
            <use href="#takrim-rail-route" fill="none" stroke="#9d826e" strokeWidth="18" opacity=".24"/>
            <use href="#takrim-rail-route" fill="none" stroke="url(#takrimRailGradient)" strokeWidth="13" strokeLinecap="round"/>
            <use href="#takrim-rail-route" fill="none" stroke="#fff4e5" strokeWidth="3" opacity=".75"/>
            <g className="takrim-train">
              <g transform="translate(-58,-27)">
                <rect x="0" y="17" width="39" height="28" rx="5" fill="#9b7bc8" stroke="#65518b" strokeWidth="3"/>
                <rect x="6" y="22" width="9" height="9" rx="1.5" fill="#fff8e9"/><rect x="21" y="22" width="10" height="9" rx="1.5" fill="#fff8e9"/>
                <rect x="42" y="10" width="39" height="35" rx="5" fill="#a58bd0" stroke="#65518b" strokeWidth="3"/>
                <rect x="49" y="17" width="9" height="10" rx="1.5" fill="#fff8e9"/><rect x="65" y="17" width="9" height="10" rx="1.5" fill="#fff8e9"/>
                <path d="M82 45V22Q82 14 90 14H98V7H106V14H113Q121 14 121 23V45Z" fill="#a58bd0" stroke="#65518b" strokeWidth="3"/>
                <rect x="90" y="21" width="10" height="9" rx="1.5" fill="#fff8e9"/>
                <path d="M0 45H121" stroke="#594d61" strokeWidth="5" strokeLinecap="round"/>
                <circle cx="20" cy="48" r="5" fill="#544a5d"/><circle cx="60" cy="48" r="5" fill="#544a5d"/><circle cx="99" cy="48" r="5" fill="#544a5d"/>
              </g>
              <animateMotion dur="55s" repeatCount="indefinite" rotate="auto"><mpath href="#takrim-rail-route"/></animateMotion>
            </g>
          </svg>
          {heroStations.map((station:any,index:number)=>{
            const point=railwayStations[index];
            if(!point) return null;
            return <div className={"takrim-live-station "+(index%2===1?"takrim-station-raised":"")} key={station.id||station.name} style={{left:`${point.x/1986*100}%`,top:`${point.y/792*100}%`}}>
              <span className="takrim-live-station-card">{station.logo_url&&<img src={station.logo_url} alt=""/>}{station.name}</span>
              <span className="takrim-live-station-pole"/>
              <span className="takrim-live-station-dot"/>
            </div>;
          })}
        </div></div>
      </div> : <>
      <div className="hero-railway-background" aria-hidden="true">
        <svg className="hero-railway-svg" viewBox="0 0 1600 500" preserveAspectRatio="none">
          <defs>
            <linearGradient id="routeGradient" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1600" y2="0">
              <stop offset="0%" stopColor="#e87952"/><stop offset="15%" stopColor="#e87952"/>
              <stop offset="15.1%" stopColor="#f2cf55"/><stop offset="32%" stopColor="#f2cf55"/>
              <stop offset="32.1%" stopColor="#b8dfd4"/><stop offset="49%" stopColor="#b8dfd4"/>
              <stop offset="49.1%" stopColor="#5a3ba4"/><stop offset="66%" stopColor="#5a3ba4"/>
              <stop offset="66.1%" stopColor="#e87952"/><stop offset="82%" stopColor="#e87952"/>
              <stop offset="82.1%" stopColor="#f2cf55"/><stop offset="100%" stopColor="#b8dfd4"/>
            </linearGradient>
          </defs>
          <path d="M -20 300 C 90 100 210 115 340 185 S 560 390 680 270 S 860 100 1000 195 S 1210 380 1320 180 S 1500 90 1620 250" stroke="url(#routeGradient)" strokeWidth="13" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div className="hero-station-label hero-station-one" style={{left:"50%",top:"33%"}}><span className="hero-station-dot"/>STRANGERS</div>
        {stations.map((station:any,index:number)=><div className={"hero-station-label hero-station-"+index} key={station.id} style={{left:index===0?"70%":"88%",top:index===0?"57%":"17%"}}>
          <span className="hero-station-dot"/>
          {station.logo_url&&<img src={station.logo_url} alt=""/>}
          {station.name}
        </div>)}
      </div>
      <div className="journey-hero-inner">
        <div className="journey-eyebrow"><Sparkles size={14}/> A CHAPTER IN MY STORY</div>
        <div className="journey-avatar">{friend.avatar_url?<img src={friend.avatar_url} alt={friend.name}/>:<span>{friend.name.slice(0,1).toUpperCase()}</span>}</div>
        <p className="journey-pretitle">THIS ONE'S FOR</p>
        <h1>{friend.name}<span>.</span></h1>
        {friend.short_intro&&<p className="journey-intro">{friend.short_intro}</p>}

        <div className="journey-scroll">SCROLL THROUGH OUR STORY <span>↓</span></div>
      </div>
      <div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/>
      </>}
    </section>

    <section className="thought-section">
      <div className="journey-label">01 / WHAT YOU MEAN TO MY LIFE</div>
      <div className="thought-card"><Heart size={19}/><h2>What you mean<br/>to my life.</h2><p>{featuredThought||"Some people become part of your story in ways that are hard to put into words. Your chapter is still being written."}</p><span>— Atif</span></div>
    </section>

    {moments.length>0&&<section className="journey-track-section">
      <div className="route-moments">
        <header className="moments-heading"><span className="journey-label">02 / OUR LITTLE MEMORIES</span><h2>Things we did, <em>places we went.</em></h2><p>Trips, hangouts, silly incidents and the little days I still remember.</p></header>
        {moments.map((item:any,index:number)=><article className={"trail-stop stop-"+(index%2===0?"left":"right")} key={item.kind+index}>
          <div className="trail-dot"><span>{String(index+1).padStart(2,"0")}</span></div>
          <div className="trail-card">
            {item.image&&<img className="trail-image" src={item.image} alt={item.title}/>}
            {item.images?.length>0&&<div className="trail-gallery">{item.images.map((src:string,i:number)=><img src={src} alt={item.title+" "+(i+1)} key={src+i}/>)}</div>}
            <div className="trail-copy"><div className="trail-tag">{item.tag}</div><h3>{item.title}</h3>
              {item.date&&<time>{String(item.date).slice(0,10)}</time>}
              {item.body&&<p>{item.body}</p>}
            </div>
          </div>
        </article>)}
      </div>
    </section>}

    <section className="journey-extra photos-of-us-section">
      <div className="journey-label">03 / THE CAMERA ROLL</div>
      <h2>Photos <em>of us.</em></h2>
      {memories.some((m:any)=>Array.isArray(m.image_urls)&&m.image_urls.length>0) ? <div className="photo-memory-grid">
        {memories.flatMap((m:any)=>(Array.isArray(m.image_urls)?m.image_urls:[]).map((src:string,i:number)=>({src,title:m.title,key:m.id+"-"+i}))).map((photo:any)=><figure className="photo-memory-item" key={photo.key}>
          <img src={photo.src} alt={photo.title||"A photo of us"} loading="lazy"/>
        </figure>)}
      </div> : <div className="empty-trail"><Camera size={30}/><p>Our photos are waiting to be added.</p><span>When I add pictures of us, they’ll live here.</span></div>}
    </section>

    {groups.length>0&&<section className="journey-extra"><div className="journey-label">04 / OUR CORNERS OF THE WORLD</div><h2>Where we <em>belonged.</em></h2><div className="group-cards">{groups.map((g:any)=><article className="group-card" key={g.id}>{g.cover_url&&<img src={g.cover_url} alt={g.name}/>}<div><span>OUR PEOPLE</span><h3>{g.name}</h3><p>{g.description}</p>{g.inside_jokes&&<small>{g.inside_jokes}</small>}</div></article>)}</div></section>}

    {letters.length>0&&<section className="journey-extra letters-section"><div className="journey-label">05 / A NOTE FOR YOU</div><h2>Open when <em>you need it.</em></h2><div className="letter-grid">{letters.map((x:any)=><article className="letter-card" key={x.id}><span>✉ OPEN WHEN...</span><h3>{x.title}</h3><p>{x.message}</p></article>)}</div></section>}

    {chaos.length>0&&<section className="journey-extra"><div className="journey-label">06 / THE UNOFFICIAL HISTORY</div><h2>A little <em>chaos.</em></h2><div className="letter-grid">{chaos.map((x:any)=><article className="letter-card" key={x.id}><span>THE HALL OF CHAOS</span><h3>{x.title}</h3><p>{x.quote||x.story}</p></article>)}</div></section>}

    <footer className="journey-footer"><span>aYearOfUss</span><p>Not every chapter lasts forever. Every chapter leaves something with me.</p><small>WITH FONDNESS, ATIF ♡</small><a href="/">BACK TO THE BEGINNING <ArrowUpRight size={14}/></a></footer>
  </main>;
}
