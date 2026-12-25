"use client";
import { useEffect, useMemo, useState } from "react";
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

  useEffect(() => {
    let alive = true;
    async function load() {
      if (!supabase || !params.slug) { setLoading(false); return; }
      setLoading(true);
      const {data:f} = await supabase.from("friends").select("*").eq("slug",params.slug).eq("is_published",true).maybeSingle();
      if (!alive) return;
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

  const moments = useMemo(() => {
    const all = [
      ...stories.map((x:any)=>({kind:"story",date:x.happened_at||x.created_at,title:x.title,body:x.body,image:x.cover_url,tag:"A CHAPTER"})),
      ...memories.map((x:any)=>({kind:"memory",date:x.memory_date||x.created_at,title:x.title,body:x.caption,images:x.image_urls,tag:"A MEMORY"})),
      ...schools.map((x:any)=>({kind:"school",date:x.from_year?String(x.from_year)+"-01-01":null,title:x.institution.name,body:x.note||x.institution.description,image:null,tag:"WHERE WE CROSSED PATHS"}))
    ];
    return all.sort((a:any,b:any)=>String(a.date||"9999").localeCompare(String(b.date||"9999")));
  },[stories,memories,schools]);

  if (loading) return <main className="journey-loading"><span>THE USUALS.</span><h1>Finding your chapter...</h1><div className="loading-path"/></main>;
  if (!friend) return <main className="journey-loading"><a href="/">← Back to The Usuals</a><h1>This chapter is not here yet.</h1><p>Check the name you entered, or ask Atif to add your file.</p></main>;

  return <main className="journey-page">
    <header className="journey-nav"><a href="/" className="journey-brand">the usuals<span>.</span></a><a href="/" className="back-link"><ArrowLeft size={15}/> ALL CHAPTERS</a></header>
    <section className="journey-hero">
      <div className="journey-hero-inner">
        <div className="journey-eyebrow"><Sparkles size={14}/> A CHAPTER IN ATIFUR RAHMAN'S STORY</div>
        <div className="journey-avatar">{friend.avatar_url?<img src={friend.avatar_url} alt={friend.name}/>:<span>{friend.name.slice(0,1).toUpperCase()}</span>}</div>
        <p className="journey-pretitle">THIS ONE'S FOR</p>
        <h1>{friend.name}<span>.</span></h1>
        {friend.short_intro&&<p className="journey-intro">{friend.short_intro}</p>}
        <div className="hero-route-heading">
          <div className="journey-label">02 / THE ROUTE WE TOOK</div>
          <h2>Every friendship<br/>has its <em>own trail.</em></h2>
          <p>A few places, moments and memories that make up our chapter.</p>
        </div>
        <div className="railway-route hero-railway-route">
          <div className="railway-line"><span/><span/><span/><span/><span/><span/></div>
          <article className="railway-station railway-origin">
            <div className="railway-marker">01</div>
            <div className="railway-card">
              <div className="railway-kind">THE BEGINNING</div>
              <h3>Strangers</h3>
              <p>Before we knew each other, we were just two people yet to meet.</p>
            </div>
          </article>
          {stations.map((station:any,index:number)=><article className="railway-station" key={station.id}>
            <div className="railway-marker">{String(index+2).padStart(2,"0")}</div>
            <div className="railway-card">
              <div className="railway-kind">{String(station.station_type||"place").replace(/_/g," ").toUpperCase()}</div>
              {station.logo_url&&<div className="railway-logo"><img src={station.logo_url} alt={station.name+" logo"}/></div>}
              <h3>{station.name}</h3>
              {station.happened_at&&<time>{String(station.happened_at).slice(0,10)}</time>}
              {station.description&&<p>{station.description}</p>}
            </div>
          </article>)}
          <div className="railway-finish"><Mountain size={24}/><span>THE STORY CONTINUES</span></div>
        </div>
        <div className="journey-scroll">SCROLL THROUGH OUR STORY <span>↓</span></div>
      </div>
      <div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/>
    </section>

    <section className="thought-section">
      <div className="journey-label">01 / A FEW WORDS FROM ATIF</div>
      <div className="thought-card"><Heart size={19}/><h2>What you mean<br/>in my story.</h2><p>{friend.personal_thoughts||"Some people become part of your story in ways that are hard to put into words. Your chapter is still being written."}</p><span>— Atifur Rahman</span></div>
    </section>

    {moments.length>0&&<section className="journey-track-section">
      <div className="route-moments">
        <div className="journey-label">03 / MOMENTS ALONG THE WAY</div>
        <div className="journey-label">MOMENTS ALONG THE WAY</div>
        {moments.map((item:any,index:number)=><article className={"trail-stop stop-"+(index%2===0?"left":"right")} key={item.kind+index}>
          <div className="trail-dot"><span>{String(index+1).padStart(2,"0")}</span></div>
          <div className="trail-card"><div className="trail-tag">{item.tag}</div><h3>{item.title}</h3>
            {item.date&&<time>{String(item.date).slice(0,10)}</time>}
            {item.body&&<p>{item.body}</p>}
            {item.image&&<img className="trail-image" src={item.image} alt={item.title}/>}
            {item.images?.length>0&&<div className="trail-gallery">{item.images.map((src:string,i:number)=><img src={src} alt={item.title+" "+(i+1)} key={src+i}/>)}</div>}
          </div>
        </article>)}
      </div>
    </section>}

    <section className="journey-extra photos-of-us-section">
      <div className="journey-label">03 / THE CAMERA ROLL</div>
      <h2>Photos <em>of us.</em></h2>
      <p className="track-lede">Little moments, familiar faces, and memories I want to keep.</p>
      {memories.some((m:any)=>Array.isArray(m.image_urls)&&m.image_urls.length>0) ? <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,220px),1fr))",gap:"14px",marginTop:"28px"}}>
        {memories.flatMap((m:any)=>(Array.isArray(m.image_urls)?m.image_urls:[]).map((src:string,i:number)=>({src,title:m.title,caption:m.caption,key:m.id+"-"+i}))).map((photo:any)=><figure key={photo.key} style={{margin:0,background:"var(--card, #fff)",padding:"10px",borderRadius:"14px",transform:"rotate(-0.5deg)"}}>
          <img src={photo.src} alt={photo.title||"A photo of us"} loading="lazy" style={{display:"block",width:"100%",aspectRatio:"4 / 5",objectFit:"cover",borderRadius:"9px"}}/>
          <figcaption style={{padding:"10px 3px 3px"}}><strong>{photo.title}</strong>{photo.caption&&<p style={{margin:"5px 0 0"}}>{photo.caption}</p>}</figcaption>
        </figure>)}
      </div> : <div className="empty-trail"><Camera size={30}/><p>Our photos are waiting to be added.</p><span>When I add pictures of us, they’ll live here.</span></div>}
    </section>

    {groups.length>0&&<section className="journey-extra"><div className="journey-label">04 / OUR CORNERS OF THE WORLD</div><h2>Where we <em>belonged.</em></h2><div className="group-cards">{groups.map((g:any)=><article className="group-card" key={g.id}>{g.cover_url&&<img src={g.cover_url} alt={g.name}/>}<div><span>OUR PEOPLE</span><h3>{g.name}</h3><p>{g.description}</p>{g.inside_jokes&&<small>{g.inside_jokes}</small>}</div></article>)}</div></section>}

    {letters.length>0&&<section className="journey-extra letters-section"><div className="journey-label">05 / A NOTE FOR YOU</div><h2>Open when <em>you need it.</em></h2><div className="letter-grid">{letters.map((x:any)=><article className="letter-card" key={x.id}><span>✉ OPEN WHEN...</span><h3>{x.title}</h3><p>{x.message}</p></article>)}</div></section>}

    {chaos.length>0&&<section className="journey-extra"><div className="journey-label">06 / THE UNOFFICIAL HISTORY</div><h2>A little <em>chaos.</em></h2><div className="letter-grid">{chaos.map((x:any)=><article className="letter-card" key={x.id}><span>THE HALL OF CHAOS</span><h3>{x.title}</h3><p>{x.quote||x.story}</p></article>)}</div></section>}

    <footer className="journey-footer"><span>THE USUALS.</span><p>Not every chapter lasts forever. Every chapter leaves something behind.</p><small>WITH FONDNESS, ATIFUR RAHMAN ♡</small><a href="/">BACK TO THE BEGINNING <ArrowUpRight size={14}/></a></footer>
  </main>;
}
