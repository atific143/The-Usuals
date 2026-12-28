"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft, ArrowUpRight, Camera, Check, ChevronDown, FileHeart, FolderOpen,
  ImagePlus, LogOut, Mail, Plus, Save, Search, Settings2, Trash2, Users, X
} from "lucide-react";

type Row = Record<string, any>;
type Field = { key: string; label: string; type?: "text"|"textarea"|"date"|"number"|"boolean"|"select"|"images"|"file"|"json"; options?: {value:string;label:string}[]; hint?: string };
type Section = { key:string; label:string; icon:any; table:string; description:string; fields:Field[] };

const sections: Section[] = [
  { key:"notes",label:"Inbox",icon:Mail,table:"takrim_notes",description:"Private messages left on your friends’ pages.",fields:[] },
  { key:"visitors",label:"Visitor log",icon:Users,table:"takrim_visitors",description:"See the names visitors have left on the friend page.",fields:[] },
  { key:"friends",label:"People",icon:Users,table:"friends",description:"The people who made it into your story.",fields:[
    {key:"name",label:"Name you call them",hint:"This is the name they will type on the homepage."},
    {key:"nickname",label:"Full / other name"},
    {key:"slug",label:"Page link (slug)",hint:"Example: nuren or takrim — no spaces."},
    {key:"short_intro",label:"Little introduction",type:"textarea"},
    {key:"personal_thoughts",label:"What you want to say about them",type:"textarea"},
    {key:"cover_url",label:"Cover / banner image",type:"file"},
    {key:"friendship_status",label:"Friendship status · controls the badge on their page",type:"select",options:[{value:"Active",label:"Best Friend"},{value:"No contact but friend",label:"No contact but friend"},{value:"Closed",label:"Broken Friendships"}]},
    {key:"school_label",label:"School label"},
    {key:"sort_order",label:"Homepage order",type:"number",hint:"Lower numbers appear first."},
    {key:"avatar_url",label:"Profile photo",type:"file"},
    {key:"is_featured",label:"Featured on the site",type:"boolean"},
    {key:"is_published",label:"Publish this person's page",type:"boolean"}
  ]},
  { key:"stories",label:"Stories",icon:FileHeart,table:"stories",description:"The chapters and incidents along a friendship trail.",fields:[
    {key:"title",label:"Story title"},{key:"body",label:"Tell the story",type:"textarea"},
    {key:"happened_at",label:"When did it happen?",type:"date"},
    {key:"story_type",label:"Kind of story",type:"select",options:[{value:"friendship",label:"Friendship"},{value:"funny",label:"Funny incident"},{value:"milestone",label:"Milestone"},{value:"school",label:"School memory"}]},
    {key:"friend_id",label:"Belongs to which person?",type:"select"},
    {key:"group_id",label:"Related group (optional)",type:"select"},
    {key:"institution_id",label:"Related place / institution (optional)",type:"select"},
    {key:"cover_url",label:"Story photo",type:"file"},
    {key:"sort_order",label:"Display order",type:"number"},
    {key:"is_published",label:"Show on their page",type:"boolean"}
  ]},
  { key:"groups",label:"Groups",icon:FolderOpen,table:"friend_groups",description:"The little gangs, group chats and shared chaos.",fields:[
    {key:"name",label:"Group name"},{key:"slug",label:"Group link (slug)"},
    {key:"description",label:"What's this group?",type:"textarea"},
    {key:"inside_jokes",label:"Inside jokes / group lore",type:"textarea"},
    {key:"cover_url",label:"Cover photo",type:"file"},
    {key:"group_photo_url",label:"Group photo",type:"file"},
    {key:"sort_order",label:"Display order",type:"number"},
    {key:"is_published",label:"Publish this group",type:"boolean"}
  ]},
  { key:"letters",label:"Open when notes",icon:FileHeart,table:"open_when_messages",description:"Little notes for the days they need them.",fields:[
    {key:"title",label:"Open when..."},{key:"message",label:"Write your note",type:"textarea"},
    {key:"friend_id",label:"For whom? (leave blank for everyone)",type:"select"},
    {key:"image_url",label:"Optional photo",type:"file"},
    {key:"is_published",label:"Publish this note",type:"boolean"}
  ]},
  { key:"memories",label:"Photo memories",icon:Camera,table:"memories",description:"Photo sets, captions and shared moments.",fields:[
    {key:"title",label:"Photo set title"},{key:"caption",label:"Caption",type:"textarea"},{key:"memory_date",label:"Date",type:"date"},
    {key:"category",label:"Category"},{key:"friend_id",label:"Belongs to which person?",type:"select"},{key:"group_id",label:"Related group",type:"select"},
    {key:"image_urls",label:"Photo URLs (one per line)",type:"images"},{key:"is_published",label:"Show on the website",type:"boolean"}
  ]},
  { key:"institutions",label:"Schools & places",icon:FolderOpen,table:"institutions",description:"Manage the institutions available for friendship journeys.",fields:[
    {key:"name",label:"Institution name"},{key:"location",label:"Location"},{key:"description",label:"Description",type:"textarea"}
  ]},
  { key:"openCategories",label:"Open-when categories",icon:Mail,table:"open_when_categories",description:"Manage the categories shown in the open-when notes area.",fields:[
    {key:"title",label:"Category title"},{key:"prompt",label:"Prompt / description",type:"textarea"},{key:"emoji",label:"Emoji"},{key:"sort_order",label:"Display order",type:"number"},{key:"is_published",label:"Publish category",type:"boolean"}
  ]},
  { key:"quiz",label:"Arcade quiz",icon:Settings2,table:"quiz_questions",description:"Edit the emoji quiz questions in the playground.",fields:[
    {key:"question",label:"Question"},{key:"options",label:"Answer options (JSON array)",type:"json"},{key:"correct_answer",label:"Correct option index (starts at 0)",type:"number"},{key:"feedback",label:"Explanation",type:"textarea"},{key:"sort_order",label:"Display order",type:"number"},{key:"is_published",label:"Publish question",type:"boolean"}
  ]},
  { key:"settings",label:"Site settings",icon:Settings2,table:"site_settings",description:"Key/value settings for website features that read from the settings table.",fields:[
    {key:"key",label:"Setting key"},{key:"value",label:"Setting value (JSON)",type:"json"}
  ]},
  { key:"chaos",label:"The nonsense",icon:Settings2,table:"chaos_entries",description:"Quotes, incidents and the unofficial history.",fields:[
    {key:"title",label:"Incident / quote title"},{key:"story",label:"What happened?",type:"textarea"},
    {key:"quote",label:"The legendary quote",type:"textarea"},
    {key:"category",label:"Category",hint:"Use random-o-matic for the Random-O-Matic game."},
    {key:"sort_order",label:"Display order",type:"number",hint:"Lower numbers appear first. Change these numbers to rearrange the game results."},
    {key:"group_id",label:"Which group? (optional)",type:"select"},
    {key:"image_urls",label:"Photos",type:"images"},
    {key:"is_published",label:"Publish this entry",type:"boolean"}
  ]}
];

const blank = (section:Section) => Object.fromEntries(section.fields.map(f=>[f.key,f.type==="boolean"?false:f.type==="images"?"":f.type==="json"?(f.key==="options"?"[]":"{}"):""]));

const slugify = (value:string) => value.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

export default function Backstage() {
  const db = supabase;
  const [user,setUser] = useState<any>(null);
  const [isAdmin,setIsAdmin] = useState(false);
  const [authLoading,setAuthLoading] = useState(true);
  const [loginId,setLoginId] = useState("");
  const [password,setPassword] = useState("");
  const [authError,setAuthError] = useState("");
  const [sectionKey,setSectionKey] = useState("friends");
  const [rows,setRows] = useState<Row[]>([]);
  const [friends,setFriends] = useState<Row[]>([]);
  const [groups,setGroups] = useState<Row[]>([]);
  const [institutions,setInstitutions] = useState<Row[]>([]);
  const [personStations,setPersonStations] = useState<Row[]>([]);
  const [stationDraft,setStationDraft] = useState<Row>({name:"",station_type:"school",description:"",logo_url:"",sort_order:1,is_published:true});
  const [stationEditing,setStationEditing] = useState<string|null>(null);
  const [groupPeople,setGroupPeople] = useState<string[]>([]);
  const [editing,setEditing] = useState<string|null>(null);
  const [form,setForm] = useState<Row>({});
  const [search,setSearch] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");
  const [uploading,setUploading] = useState<string|null>(null);
  const [peoplePhotos,setPeoplePhotos] = useState<string[]>([]);
  const [existingPeoplePhotos,setExistingPeoplePhotos] = useState<string[]>([]);
  const [peoplePhotoTitle,setPeoplePhotoTitle] = useState("");
  const [peoplePhotoCaption,setPeoplePhotoCaption] = useState("");

  const active = sections.find(s=>s.key===sectionKey) || sections[0];
  const refresh = useCallback(async () => {
    if(!db || !isAdmin) return;
    setError("");
    const [main,people,gangs,places] = await Promise.all([
      db.from(active.table).select("*").order(active.key==="settings"?"key":active.key==="chaos"||active.key==="memories"||active.key==="quiz"||active.key==="openCategories"?"sort_order":"created_at",{ascending:active.key==="chaos"||active.key==="memories"||active.key==="quiz"||active.key==="openCategories",nullsFirst:false}),
      db.from("friends").select("id,name,slug").order("name"),
      db.from("friend_groups").select("id,name").order("name"),
      db.from("institutions").select("id,name").order("name")
    ]);
    if(main.error) setError(main.error.message);
    else setRows(main.data||[]);
    setFriends(people.data||[]);
    setGroups(gangs.data||[]);
    setInstitutions(places.data||[]);
  },[db,isAdmin,active.table,active.key]);

  useEffect(()=>{
    if(!db){setAuthLoading(false);setAuthError("Supabase connection is not configured for this deployment.");return;}
    let alive=true;
    const check=async()=>{
      try{
        const {data:{user:current},error:authCheckError}=await db.auth.getUser();
        if(authCheckError) throw authCheckError;
        if(!alive)return;
        setUser(current);
        if(current){
          const {data,error:roleError}=await db.from("app_admins").select("user_id").eq("user_id",current.id).maybeSingle();
          if(roleError) throw roleError;
          if(!alive)return;
          setIsAdmin(!!data);
        } else setIsAdmin(false);
      }catch(e:any){
        if(alive){setIsAdmin(false);setAuthError(e?.message||"Could not connect to the admin service. Please reload and try again.");}
      }finally{
        if(alive)setAuthLoading(false);
      }
    };
    void check();
    const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>{
      // Defer the profile lookup so it doesn't run inside Supabase's auth event lock.
      setTimeout(async()=>{
        if(!alive)return;
        const current=session?.user||null;
        setUser(current);
        if(!current){setIsAdmin(false);return;}
        const {data}=await db.from("app_admins").select("user_id").eq("user_id",current.id).maybeSingle();
        if(alive)setIsAdmin(!!data);
      },0);
    });
    return ()=>{alive=false;subscription.unsubscribe();};
  },[db]);

  useEffect(()=>{refresh();setEditing(null);setForm(blank(active));},[refresh,active.key]);

  const filtered=useMemo(()=>rows.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase())),[rows,search]);

  async function sendLogin(e:React.FormEvent){
    e.preventDefault();if(!db)return;
    setBusy(true);setAuthError("");
    const submittedEmail=loginId.trim().toLowerCase();
    try{
      const {error}=await db.auth.signInWithPassword({email:submittedEmail,password});
      if(error)throw error;
    }catch(e:any){setAuthError(e?.message||"Sign-in failed. Please try again.");}
    finally{setBusy(false);}
  }

  async function uploadOne(file:File,folder:string){
    if(!db)throw new Error("Supabase is not configured.");
    if(!file.type.startsWith("image/"))throw new Error("Please choose an image file.");
    if(file.size>10*1024*1024)throw new Error("Images must be 10 MB or smaller.");
    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"-");
    const path=folder+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+"-"+safeName;
    const {error}=await db.storage.from("usuals-media").upload(path,file,{upsert:false,contentType:file.type});
    if(error)throw error;
    return db.storage.from("usuals-media").getPublicUrl(path).data.publicUrl;
  }

  async function handleFile(field:Field,files:FileList|null){
    if(!files?.length||!db)return;
    setUploading(field.key);setError("");setNotice("");
    try{
      if(field.type==="images"){
        const urls:string[]=[];
        for(const file of Array.from(files)) urls.push(await uploadOne(file,"memories"));
        const existing=String(form.image_urls||"").split("\n").map((x:string)=>x.trim()).filter(Boolean);
        setForm((v:Row)=>({...v,image_urls:[...existing,...urls].join("\n")}));
      }else{
        const folder=sectionKey==="friends"?"friends":sectionKey;
        const url=await uploadOne(files[0],folder);
        setForm((v:Row)=>({...v,[field.key]:url}));
      }
      setNotice("Photo uploaded. Remember to save your changes.");
    }catch(e:any){setError(e.message||"Upload failed.");}
    setUploading(null);
  }

  function startNew(){setEditing(null);setForm(blank(active));setPersonStations([]);setStationDraft({name:"",station_type:"school",description:"",logo_url:"",sort_order:1,is_published:true});setStationEditing(null);setGroupPeople([]);setPeoplePhotos([]);setExistingPeoplePhotos([]);setPeoplePhotoTitle("");setPeoplePhotoCaption("");setNotice("");setError("");}

  async function loadPeoplePhotos(friendId:string){
    if(!db)return;
    setExistingPeoplePhotos([]);
    const {data:links,error:linkError}=await db.from("memory_friends").select("memory_id").eq("friend_id",friendId);
    if(linkError){setError(linkError.message);return;}
    const ids=(links||[]).map((x:Row)=>x.memory_id);
    if(!ids.length)return;
    const {data,error:memoryError}=await db.from("memories").select("image_urls").in("id",ids);
    if(memoryError){setError(memoryError.message);return;}
    setExistingPeoplePhotos((data||[]).flatMap((m:Row)=>Array.isArray(m.image_urls)?m.image_urls:[]));
  }

  async function handlePeoplePhotos(files:FileList|null){
    if(!files?.length)return;
    setUploading("people-photos");setError("");setNotice("");
    try{
      const urls:string[]=[];
      for(const file of Array.from(files))urls.push(await uploadOne(file,"memories"));
      setPeoplePhotos(v=>[...v,...urls]);
      setNotice("Photos uploaded. Save the person’s profile to add them to their gallery.");
    }catch(e:any){setError(e.message||"Photo upload failed.");}
    setUploading(null);
  }
  function startEdit(row:Row){
    const next:Row={...blank(active),...row};
    if(active.key==="stories"||active.key==="memories"){
      const relTable=active.key==="stories"?"story_friends":"memory_friends";
      const fk=active.key==="stories"?"story_id":"memory_id";
      db?.from(relTable).select("friend_id").eq(fk,row.id).maybeSingle().then(({data})=>setForm((v:Row)=>({...v,friend_id:data?.friend_id||""})));
    }
    if(active.key==="groups"){
      db?.from("friend_group_members").select("friend_id").eq("group_id",row.id).then(({data})=>setGroupPeople((data||[]).map((x:Row)=>x.friend_id)));
    }
    if(active.key==="friends"){
      db?.from("friend_stations").select("*").eq("friend_id",row.id).order("sort_order").then(({data,error})=>{if(error)setError(error.message);setPersonStations(data||[]);});
    }
    if(active.key==="memories"||active.key==="chaos") next.image_urls=(row.image_urls||[]).join("\n");
    if(active.key==="quiz") next.options=JSON.stringify(row.options||[],null,2);
    if(active.key==="settings") next.value=JSON.stringify(row.value??{},null,2);
    setEditing(active.key==="settings"?row.key:row.id);setForm(next);setStationDraft({name:"",station_type:"school",description:"",logo_url:"",sort_order:1,is_published:true});setStationEditing(null);setPeoplePhotos([]);setExistingPeoplePhotos([]);setPeoplePhotoTitle("");setPeoplePhotoCaption("");setNotice("");setError("");
    if(active.key==="friends")loadPeoplePhotos(row.id);
    window.scrollTo({top:0,behavior:"smooth"});
  }

  async function saveRecord(e:React.FormEvent){
    e.preventDefault();if(!db)return;
    setBusy(true);setError("");setNotice("");
    try{
      const payload:Row={...form};
      delete payload.id;
      delete payload.created_at;
      delete payload.updated_at;
      const friendId=payload.friend_id||null;
      delete payload.friend_id;
      if(active.key==="memories"||active.key==="chaos") payload.image_urls=String(payload.image_urls||"").split("\n").map((x:string)=>x.trim()).filter(Boolean);
      if(active.key==="quiz"||active.key==="settings"){try{Object.keys(payload).forEach(k=>{if(typeof payload[k]==="string"&&(k==="options"||k==="value"))payload[k]=JSON.parse(payload[k]);});}catch{throw new Error("Please enter valid JSON for this field.");}}
      if(active.key==="friends"&&!payload.slug)payload.slug=slugify(payload.name||"");
      if(active.key==="groups"&&!payload.slug)payload.slug=slugify(payload.name||"");
      Object.keys(payload).forEach(k=>{if(payload[k]==="")payload[k]=null;});
      let saved:Row;
      if(editing){
        const primaryKey=active.key==="settings"?"key":"id";
        const {data,error}=await db.from(active.table).update(payload).eq(primaryKey,editing).select().single();
        if(error)throw error;saved=data;
      }else if(active.key==="settings"){
        const {data,error}=await db.from(active.table).upsert(payload,{onConflict:"key"}).select().single();
        if(error)throw error;saved=data;
      }else{
        const {data,error}=await db.from(active.table).insert(payload).select().single();
        if(error)throw error;saved=data;
      }
      if(active.key==="friends"&&peoplePhotos.length){
        const {data:memory,error:memoryError}=await db.from("memories").insert({
          title:peoplePhotoTitle.trim()||"Photos of Us",
          caption:peoplePhotoCaption.trim()||null,
          category:"memory",
          image_urls:peoplePhotos,
          is_published:true
        }).select().single();
        if(memoryError)throw memoryError;
        const {error:relationError}=await db.from("memory_friends").insert({memory_id:memory.id,friend_id:saved.id});
        if(relationError)throw relationError;
      }
      if(active.key==="stories"){
        const {error:deleteError}=await db.from("story_friends").delete().eq("story_id",saved.id);if(deleteError)throw deleteError;
        if(friendId){const {error}=await db.from("story_friends").insert({story_id:saved.id,friend_id:friendId});if(error)throw error;}
      }
      if(active.key==="memories"){
        const {error:deleteError}=await db.from("memory_friends").delete().eq("memory_id",saved.id);if(deleteError)throw deleteError;
        if(friendId){const {error}=await db.from("memory_friends").insert({memory_id:saved.id,friend_id:friendId});if(error)throw error;}
      }
      if(active.key==="groups"){
        const {error:deleteError}=await db.from("friend_group_members").delete().eq("group_id",saved.id);if(deleteError)throw deleteError;
        if(groupPeople.length){const {error}=await db.from("friend_group_members").insert(groupPeople.map(friend_id=>({group_id:saved.id,friend_id})));if(error)throw error;}
      }
      setNotice(editing?"Changes saved.":"Added to the archive.");
      setEditing(null);setForm(blank(active));setPeoplePhotos([]);setExistingPeoplePhotos([]);setPeoplePhotoTitle("");setPeoplePhotoCaption("");await refresh();
    }catch(e:any){setError(e.message||"Could not save this entry.");}
    setBusy(false);
  }

  async function removeRecord(row:Row){
    if(!db||!window.confirm("Delete this entry? This cannot be undone."))return;
    setBusy(true);setError("");
    try{
      const id=active.key==="settings"?row.key:row.id;
      if(active.key==="stories")await db.from("story_friends").delete().eq("story_id",id);
      if(active.key==="memories")await db.from("memory_friends").delete().eq("memory_id",id);
      if(active.key==="groups")await db.from("friend_group_members").delete().eq("group_id",id);
      if(active.key==="friends"){
        const cleanup=[
          db.from("story_friends").delete().eq("friend_id",id),
          db.from("memory_friends").delete().eq("friend_id",id),
          db.from("friend_group_members").delete().eq("friend_id",id),
          db.from("friend_institutions").delete().eq("friend_id",id),
          db.from("friend_stations").delete().eq("friend_id",id),
          db.from("open_when_messages").update({friend_id:null}).eq("friend_id",id)
        ];
        const results=await Promise.all(cleanup);const failed=results.find(x=>x.error);if(failed?.error)throw failed.error;
      }
      const primaryKey=active.key==="settings"?"key":"id";
      const {error}=await db.from(active.table).delete().eq(primaryKey,active.key==="settings"?row.key:id);if(error)throw error;
      setNotice("Entry deleted.");await refresh();
    }catch(e:any){setError(e.message||"Could not delete this entry.");}
    setBusy(false);
  }

  if(authLoading)return <main className="backstage-screen"><div className="backstage-loading">OPENING THE BACKSTAGE…</div></main>;
  if(!user)return <main className="backstage-screen"><section className="backstage-login"><a className="backstage-back" href="/"><ArrowLeft size={16}/> BACK TO aYearOfUss</a><div className="backstage-sticker">PRIVATE ROOM · ATIF ONLY</div><p className="backstage-kicker">THE BACKSTAGE</p><h1>Come on in,<br/><em>Atif.</em></h1><p className="backstage-sub">Your private archive. Sign in with your administrator credentials.</p><form onSubmit={sendLogin} className="backstage-login-form"><label htmlFor="admin-id">ADMIN EMAIL</label><input id="admin-id" type="email" autoCapitalize="none" autoComplete="username" required value={loginId} onChange={e=>setLoginId(e.target.value)} placeholder="Enter administrator email"/><label htmlFor="admin-password">PASSWORD</label><input id="admin-password" type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button disabled={busy}>{busy?"SIGNING IN…":"ENTER THE BACKSTAGE"} <ArrowUpRight size={17}/></button></form>{(authError||error)&&<p className="backstage-error">{authError||error}</p>}<small className="backstage-footnote">This door is private. Only approved admin accounts can edit the archive.</small></section></main>;
  if(!isAdmin)return <main className="backstage-screen"><section className="backstage-login"><div className="backstage-sticker">ALMOST THERE</div><p className="backstage-kicker">THE BACKSTAGE</p><h1>Not on<br/><em>the list.</em></h1><p className="backstage-sub">This account does not have permission to enter the Backstage. Only the authorised administrator can access this room.</p><button className="backstage-secondary" onClick={()=>db?.auth.signOut()}>SIGN OUT <LogOut size={16}/></button></section></main>;

  return <main className="backstage-app">
    <header className="backstage-topbar"><a className="backstage-brand" href="/">aYearOfUss<span>.</span><small> / BACKSTAGE</small></a><div className="backstage-user"><span>ATIF / ADMIN</span><button onClick={()=>db?.auth.signOut()} aria-label="Sign out"><LogOut size={17}/></button></div></header>
    <div className="backstage-layout">
      <nav className="backstage-sidebar" aria-label="Backstage sections"><div className="backstage-side-title">YOUR LITTLE ARCHIVE</div>{[{key:"friends",label:"People",icon:Users},{key:"groups",label:"Groups",icon:FolderOpen},{key:"visitors",label:"Visitors log",icon:Users},{key:"notes",label:"Inbox",icon:Mail}].map(item=>{const selected=item.key==="friends"?["friends","stories","memories","letters","institutions","openCategories","quiz","settings","chaos"].includes(sectionKey):sectionKey===item.key;return <button type="button" key={item.key} aria-current={selected?"page":undefined} className={selected?"active":""} onClick={()=>setSectionKey(item.key)}><item.icon size={17}/><span>{item.label}</span></button>})}</nav>
      <section className="backstage-content">
{!["groups","notes","visitors"].includes(sectionKey)&&<details className="backstage-people-subnav" aria-label="People management"><summary>People controls <span>Manage profiles, stories, photos and page features</span></summary><div className="backstage-subnav-items"><span>PEOPLE / PROFILE CONTENT</span>{sections.filter(s=>["friends","stories","memories","letters","institutions","openCategories","quiz","settings","chaos"].includes(s.key)).map(s=><button type="button" key={s.key} className={sectionKey===s.key?"active":""} onClick={()=>setSectionKey(s.key)}>{s.label}</button>)}</div></details>}{sectionKey==="groups"&&<details className="backstage-people-subnav" aria-label="Group management"><summary>Group controls <span>Manage group details and shared content</span></summary><div className="backstage-subnav-items"><span>GROUPS / SHARED CONTENT</span>{sections.filter(s=>["groups","stories","memories","chaos"].includes(s.key)).map(s=><button type="button" key={s.key} className={sectionKey===s.key?"active":""} onClick={()=>setSectionKey(s.key)}>{s.key==="stories"?"Group stories":s.key==="memories"?"Group photos":s.key==="chaos"?"Group lore":s.label}</button>)}</div></details>}
        <div className="backstage-heading"><div><p className="backstage-kicker">THE BACKSTAGE / {active.key.toUpperCase()}</p><h1>{active.label}<span>.</span></h1><p>{active.description}</p></div><div className="backstage-total">{String(rows.length).padStart(2,"0")}<small>IN THE FILES</small></div></div>
        {notice&&<div className="backstage-notice"><Check size={16}/>{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
        {error&&<div className="backstage-error">{error}</div>}
        {(sectionKey==="notes"||sectionKey==="visitors")?<section className="backstage-notes-inbox">
          <div className="backstage-list-head"><div><span>{sectionKey==="notes"?"MESSAGES FROM YOUR FRIENDS":"VISITOR CHECK-INS"}</span><h2>{sectionKey==="notes"?"Your inbox.":"Who stopped by."}</h2></div><button type="button" onClick={()=>void refresh()}><ArrowUpRight size={16}/> Refresh</button></div>
          <div className="backstage-notes-list">
            {rows.map(note=>{const sender=friends.find(person=>person.id===note.friend_id);return <article className="backstage-note-card" key={note.id}>
              <div className="backstage-note-top"><div><span className="backstage-note-person">{note.visitor_name?.trim()||"Anonymous"}</span><span className="backstage-note-for">{sectionKey==="notes"?`FROM ${sender?.name||"A FRIEND"}’S PAGE · FOR ME`:`VISITED ${sender?.name||"FRIEND"}’S PAGE`}</span></div><time>{note.created_at?new Date(note.created_at).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}):""}</time></div>
              {sectionKey==="notes"&&<p>{note.message}</p>}
              <button type="button" className="backstage-note-delete" disabled={busy} onClick={()=>void removeRecord(note)}><Trash2 size={14}/> {sectionKey==="notes"?"Delete message":"Delete visit"}</button>
            </article>})}
            {rows.length===0&&<div className="backstage-empty">{sectionKey==="notes"?"No notes have arrived yet. They’ll appear here when someone sends one. ♡":"No visitor names have been recorded yet."}</div>}
          </div>
        </section>:<div className="backstage-workspace">
          <form className="backstage-editor" onSubmit={saveRecord}>
            <div className="backstage-editor-head"><div><span>{editing?"EDITING AN ENTRY":"ADD SOMETHING NEW"}</span><h2>{editing?"Make it better.":"Put it in the story."}</h2></div>{editing&&<button type="button" className="backstage-cancel" onClick={startNew}><X size={16}/> Cancel</button>}</div>
            <div className="backstage-fields">
              {active.fields.map(field=><label key={field.key} className={field.type==="textarea"||field.type==="images"||field.type==="json"?"wide":""}>
                <span>{field.label}</span>
                {field.type==="textarea"||field.type==="json"?<textarea rows={field.type==="json"?8:4} value={form[field.key]??""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))} placeholder={field.type==="json"?"Enter valid JSON…":"Write it the way you remember it…"}/>:
                field.type==="boolean"?<span className="backstage-toggle"><input type="checkbox" checked={!!form[field.key]} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.checked}))}/><span>{form[field.key]?"Yes, it's on":"Not yet"}</span></span>:
                field.type==="select"?<select value={form[field.key]||""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))}><option value="">Choose one…</option>{(field.options|| (field.key==="friend_id"?friends:field.key==="group_id"?groups:institutions).map((o:Row)=>({value:o.id,label:o.name}))).map((o:Row)=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:
                field.type==="file"||field.type==="images"?<div className="backstage-upload"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple={field.type==="images"} onChange={e=>handleFile(field,e.target.files)}/>{uploading===field.key?<small>Uploading…</small>:<small><ImagePlus size={14}/> {field.type==="images"?"Choose photos":"Choose an image"} · max 10 MB each</small>}{field.type==="images"?<textarea rows={2} value={form[field.key]||""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))} placeholder="Uploaded photo URLs appear here…"/>:form[field.key]?<img className="backstage-preview" src={form[field.key]} alt="Selected upload"/>:null}</div>:
                <input type={field.type==="date"?"date":field.type==="number"?"number":"text"} value={form[field.key]??""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))} placeholder={field.hint||"Write here…"}/>}
                {field.hint&&<small className="backstage-hint">{field.hint}</small>}
              </label>)}
            </div>
            {active.key==="friends"&&editing&&<section className="backstage-people-gallery backstage-stations-editor">
              <div className="backstage-people-gallery-heading"><FolderOpen size={18}/><div><strong>School & college journey</strong><small>Manage every railway stop for this person. Rename it, change its logo or reorder it here.</small></div></div>
              {personStations.map((station,index)=><article className="backstage-record" key={station.id}>
                <div className="backstage-record-no">{String(index+1).padStart(2,"0")}</div><div className="backstage-record-main"><strong>{station.name}</strong><span>{station.station_type||"PLACE"} · {station.is_published?"VISIBLE":"HIDDEN"}</span></div>
                {station.logo_url&&<img src={station.logo_url} alt="" style={{width:36,height:36,objectFit:"contain"}}/>}
                <button type="button" onClick={()=>{setStationEditing(station.id);setStationDraft({...station});}} aria-label="Edit station"><Settings2 size={15}/></button>
                <button type="button" onClick={async()=>{const {error}=await db!.from("friend_stations").delete().eq("id",station.id);if(error)setError(error.message);else setPersonStations(v=>v.filter(x=>x.id!==station.id));}} aria-label="Delete station"><Trash2 size={15}/></button>
              </article>)}
              <div className="backstage-fields">
                <label><span>Station name</span><input value={stationDraft.name||""} onChange={e=>setStationDraft(v=>({...v,name:e.target.value}))} placeholder="e.g. Ideal School"/></label>
                <label><span>Station type</span><select value={stationDraft.station_type||"school"} onChange={e=>setStationDraft(v=>({...v,station_type:e.target.value}))}>{["beginning","school","college","university","place","milestone"].map(x=><option key={x} value={x}>{x}</option>)}</select></label>
                <label className="wide"><span>Memory at this stop</span><textarea rows={2} value={stationDraft.description||""} onChange={e=>setStationDraft(v=>({...v,description:e.target.value}))}/></label>
                <label><span>Railway order</span><input type="number" value={stationDraft.sort_order??1} onChange={e=>setStationDraft(v=>({...v,sort_order:Number(e.target.value)}))}/></label>
                <label><span>School / college logo</span><div className="backstage-upload"><input type="file" accept="image/*" onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setUploading("station-logo");try{const url=await uploadOne(file,"stations");setStationDraft(v=>({...v,logo_url:url}));}catch(err:any){setError(err.message||"Logo upload failed.");}setUploading(null);}}/><small>{uploading==="station-logo"?"Uploading…":"Upload or replace logo"}</small>{stationDraft.logo_url&&<img className="backstage-preview" src={stationDraft.logo_url} alt="Station logo"/>}</div></label>
                <label><span>Visible on route</span><span className="backstage-toggle"><input type="checkbox" checked={stationDraft.is_published!==false} onChange={e=>setStationDraft(v=>({...v,is_published:e.target.checked}))}/><span>{stationDraft.is_published!==false?"Yes":"No"}</span></span></label>
              </div>
              <button type="button" className="backstage-save" disabled={!stationDraft.name?.trim()||!!uploading} onClick={async()=>{const payload={...stationDraft,friend_id:editing,sort_order:Number(stationDraft.sort_order)||1,happened_at:stationDraft.happened_at||null};const q=stationEditing?db!.from("friend_stations").update(payload).eq("id",stationEditing):db!.from("friend_stations").insert(payload);const {data,error}=await q.select().single();if(error){setError(error.message);return;}setPersonStations(v=>(stationEditing?v.map(x=>x.id===data.id?data:x):[...v,data]).sort((a,b)=>(a.sort_order||0)-(b.sort_order||0)));setStationEditing(null);setStationDraft({name:"",station_type:"school",description:"",logo_url:"",sort_order:personStations.length+2,is_published:true});setNotice("Journey station saved.");}}><Save size={15}/>{stationEditing?"Save station changes":"Add station"}</button>
              <small className="backstage-hint">Save the person first. Then add or edit their school and college stops here. No separate Journey Stations section.</small>
            </section>}
            {active.key==="friends"&&<section className="backstage-people-gallery">
              <div className="backstage-people-gallery-heading"><Camera size={18}/><div><strong>Photos of Us</strong><small>Upload shared photos right here while editing this person.</small></div></div>
              {existingPeoplePhotos.length>0&&<div className="backstage-existing-photos"><span>ALREADY IN THIS PERSON’S GALLERY</span><div>{existingPeoplePhotos.map((url,i)=><img key={url+i} src={url} alt="Existing gallery photo"/> )}</div></div>}
              <label className="backstage-photo-picker"><span>ADD PHOTOS TO THEIR GALLERY</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={e=>handlePeoplePhotos(e.target.files)}/><small>{uploading==="people-photos"?"Uploading photos…":"Choose multiple photos · max 10 MB each"}</small></label>
              {peoplePhotos.length>0&&<div className="backstage-new-photos">{peoplePhotos.map((url,i)=><img key={url+i} src={url} alt="New gallery upload"/> )}</div>}
              <label className="backstage-gallery-field"><span>Photo set title (optional)</span><input value={peoplePhotoTitle} onChange={e=>setPeoplePhotoTitle(e.target.value)} placeholder="e.g. Our CUET visit"/></label>
              <label className="backstage-gallery-field"><span>Caption (optional)</span><textarea rows={2} value={peoplePhotoCaption} onChange={e=>setPeoplePhotoCaption(e.target.value)} placeholder="A little story behind these photos…"/></label>
              <small className="backstage-hint">New photos are attached to this person when you save the profile. They will appear in their own Photos of Us gallery.</small>
            </section>}
            {active.key==="groups"&&<section className="backstage-people-gallery">
              <div className="backstage-people-gallery-heading"><Users size={18}/><div><strong>Who's in this group?</strong><small>Select as many people as belong to this group.</small></div></div>
              <div className="backstage-group-members">{friends.map(person=><label key={person.id}><input type="checkbox" checked={groupPeople.includes(person.id)} onChange={e=>setGroupPeople(v=>e.target.checked?[...v,person.id]:v.filter(id=>id!==person.id))}/><span>{person.name}</span></label>)}</div>
              <small className="backstage-hint">Every selected person will show this group on their profile.</small>
            </section>}
            <button className="backstage-save" disabled={busy||!!uploading}><Save size={17}/>{busy?"SAVING…":editing?"SAVE CHANGES":"SAVE TO THE ARCHIVE"}</button>
          </form>
          <section className="backstage-list"><div className="backstage-list-head"><div><span>ALREADY HERE</span><h2>The files.</h2></div><button onClick={startNew}><Plus size={16}/> New</button></div><div className="backstage-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find an entry…"/></div><div className="backstage-records">{filtered.map((row,i)=><article key={row.id} className="backstage-record"><div className="backstage-record-no">{String(i+1).padStart(2,"0")}</div><div className="backstage-record-main"><strong>{row.name||row.title||row.slug||"Untitled entry"}</strong><span>{row.slug?"/friends/"+row.slug:row.is_published===true?"PUBLISHED":row.is_published===false?"DRAFT":row.location||row.category||"IN THE ARCHIVE"}</span>{active.key==="friends"&&<label className="backstage-status-quick"><span>PAGE STATUS</span><select aria-label={`Friendship status for ${row.name}`} value={row.friendship_status||"Active"} onChange={async e=>{const value=e.target.value;setBusy(true);setError("");const {error}=await db!.from("friends").update({friendship_status:value}).eq("id",row.id);if(error)setError(error.message);else{setRows(v=>v.map(item=>item.id===row.id?{...item,friendship_status:value}:item));setNotice(`${row.name} status updated.`);}setBusy(false);}}><option value="Active">Best Friend</option><option value="No contact but friend">No contact but friend</option><option value="Closed">Broken Friendships</option></select></label>}</div><button onClick={()=>startEdit(row)} aria-label="Edit entry"><Settings2 size={16}/></button><button onClick={()=>removeRecord(row)} aria-label="Delete entry"><Trash2 size={16}/></button></article>)}{filtered.length===0&&<div className="backstage-empty">Nothing here yet. Add the first one. ✳</div>}</div></section>
        </div>}
        <p className="backstage-bottom-note">SAVE AS YOU GO. PUBLISH WHEN YOU’RE READY. ♡</p>
      </section>
    </div>
  </main>;
}
