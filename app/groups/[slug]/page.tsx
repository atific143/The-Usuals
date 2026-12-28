"use client";
import {useEffect,useState} from "react";
import {useParams} from "next/navigation";
import {ArrowLeft,ArrowUpRight,Camera,MapPin,Users} from "lucide-react";
import {supabase} from "@/lib/supabase";
type Row=Record<string,any>;
export default function GroupMemoryPage(){
 const params=useParams<{slug:string}>();
 const [group,setGroup]=useState<Row|null>(null),[people,setPeople]=useState<Row[]>([]),[stories,setStories]=useState<Row[]>([]),[memories,setMemories]=useState<Row[]>([]),[lore,setLore]=useState<Row[]>([]),[loading,setLoading]=useState(true);
 useEffect(()=>{let alive=true;async function load(){
  if(!supabase||!params.slug){setLoading(false);return;}
  const {data:g,error}=await supabase.from("friend_groups").select("*").eq("slug",params.slug).eq("is_published",true).maybeSingle();
  if(error||!g){if(alive){setGroup(null);setLoading(false);}return;}
  const [members,storyRows,memoryRows,loreRows]=await Promise.all([
   supabase.from("friend_group_members").select("friend:friends(id,name,slug,avatar_url,short_intro)").eq("group_id",g.id),
   supabase.from("stories").select("*").eq("group_id",g.id).eq("is_published",true).order("sort_order",{ascending:true,nullsFirst:false}).order("happened_at",{ascending:true}),
   supabase.from("memories").select("*").eq("group_id",g.id).eq("is_published",true).order("memory_date",{ascending:true}),
   supabase.from("chaos_entries").select("*").eq("group_id",g.id).eq("is_published",true).order("sort_order",{ascending:true,nullsFirst:false})
  ]);
  if(!alive)return;
  setGroup(g);setPeople((members.data||[]).map((x:any)=>x.friend).filter(Boolean));
  setStories(storyRows.data||[]);setMemories(memoryRows.data||[]);setLore(loreRows.data||[]);setLoading(false);
 }void load();return()=>{alive=false};},[params.slug]);
 if(loading)return <main className="group-memory-page"><p>Finding our little corner...</p></main>;
 if(!group)return <main className="group-memory-page"><header className="journey-nav"><a href="/" className="journey-brand">aYearOfUss<span>.</span></a><a href="/" className="back-link"><ArrowLeft size={15}/> ALL CHAPTERS</a></header><h1>This group chapter isn't here yet.</h1></main>;
 const photos=memories.flatMap((m:any)=>Array.isArray(m.image_urls)?m.image_urls.map((url:string)=>({url,title:m.title})):[]);
 return <main className="group-memory-page">
  <header className="journey-nav"><a href="/" className="journey-brand">aYearOfUss<span>.</span></a><a href="/" className="back-link"><ArrowLeft size={15}/> ALL CHAPTERS</a></header>
  <header className="group-memory-hero">{group.cover_url&&<img className="group-memory-cover" src={group.cover_url} alt=""/>}<div className="group-memory-hero-copy"><div className="group-memory-kicker">✳ A SHARED CHAPTER · OUR PEOPLE</div><h1>{group.name}<em>.</em></h1>{group.description&&<p>{group.description}</p>}{group.inside_jokes&&<p>{group.inside_jokes}</p>}</div></header>
  <section className="group-memory-section"><div className="group-memory-section-label"><Users size={14}/> 01 / THE PEOPLE</div><h2>The ones who made it ours.</h2><div className="group-memory-people">{people.length?people.map((p:any)=><a className="group-memory-person" href={`/friends/${p.slug}`} key={p.id}>{p.avatar_url&&<img src={p.avatar_url} alt=""/>}<span><strong>{p.name}</strong><small>VISIT THEIR CHAPTER ↗</small></span></a>):<div className="group-memory-empty">The group people will appear here.</div>}</div></section>
  <section className="group-memory-section"><div className="group-memory-section-label">02 / THE THINGS WE DID</div><h2>Our shared stories.</h2><div className="group-memory-grid">{stories.length?stories.map((s:any)=><article className="group-memory-card" key={s.id}>{s.cover_url&&<img src={s.cover_url} alt=""/>}<h3>{s.title}</h3>{s.happened_at&&<time>{String(s.happened_at).slice(0,10)}</time>}{s.body&&<p>{s.body}</p>}</article>):<div className="group-memory-empty">Our group stories will find their place here.</div>}</div></section>
  <section className="group-memory-section"><div className="group-memory-section-label"><Camera size={14}/> 03 / THE CAMERA ROLL</div><h2>Little moments, kept.</h2>{photos.length?<div className="group-memory-gallery">{photos.map((p:any,i:number)=><img key={p.url+i} src={p.url} alt={p.title||"Group memory"}/>)}</div>:<div className="group-memory-empty">The group's photos will appear here when they're added in Backstage.</div>}{memories.filter((m:any)=>m.caption).map((m:any)=><article className="group-memory-card" key={m.id}><h3>{m.title}</h3><p>{m.caption}</p></article>)}</section>
  <section className="group-memory-section"><div className="group-memory-section-label"><MapPin size={14}/> 04 / THE UNOFFICIAL HISTORY</div><h2>Inside our little universe.</h2><div className="group-memory-grid">{lore.length?lore.map((x:any)=><article className="group-memory-card" key={x.id}><h3>{x.title}</h3><p>{x.story||x.quote}</p></article>):<div className="group-memory-empty">The inside jokes and group lore will live here.</div>}</div></section>
  {group.group_photo_url&&<section className="group-memory-section"><h2>Us, together.</h2><img src={group.group_photo_url} alt={group.name} style={{width:"100%",maxHeight:560,objectFit:"cover",borderRadius:20}}/></section>}
  <footer className="journey-footer"><span>aYearOfUss</span><p>Different people, one little corner of the story.</p><a href="/">BACK TO THE BEGINNING <ArrowUpRight size={14}/></a></footer>
 </main>;
}