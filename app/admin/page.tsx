"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  ArrowLeft, ArrowUpRight, Camera, Check, ChevronDown, FileHeart, FolderOpen,
  ImagePlus, LogOut, Plus, Save, Search, Settings2, Trash2, Users, X
} from "lucide-react";

type Row = Record<string, any>;
type Field = { key: string; label: string; type?: "text"|"textarea"|"date"|"number"|"boolean"|"select"|"images"|"file"; options?: {value:string;label:string}[]; hint?: string };
type Section = { key:string; label:string; icon:any; table:string; description:string; fields:Field[] };

const sections: Section[] = [
  { key:"friends",label:"People",icon:Users,table:"friends",description:"The people who made it into your story.",fields:[
    {key:"name",label:"Name you call them",hint:"This is the name they will type on the homepage."},
    {key:"nickname",label:"Full / other name"},
    {key:"slug",label:"Page link (slug)",hint:"Example: nuren or takrim — no spaces."},
    {key:"short_intro",label:"Little introduction",type:"textarea"},
    {key:"personal_thoughts",label:"What you want to say about them",type:"textarea"},
    {key:"school_label",label:"School / where you met"},
    {key:"avatar_url",label:"Profile photo",type:"file"},
    {key:"is_featured",label:"Featured on the site",type:"boolean"},
    {key:"is_published",label:"Publish this person's page",type:"boolean"}
  ]},
  { key:"stations",label:"Journey Stations",icon:FolderOpen,table:"friend_stations",description:"The railway stops along each person's story.",fields:[
    {key:"friend_id",label:"Which person's route?",type:"select"},
    {key:"name",label:"Station name",hint:"Example: Strangers, Ideal School, Hazera Taju College."},
    {key:"station_type",label:"Station kind",type:"select",options:[{value:"beginning",label:"Beginning"},{value:"school",label:"School"},{value:"college",label:"College"},{value:"university",label:"University"},{value:"place",label:"Place / chapter"},{value:"milestone",label:"Milestone"}]},
    {key:"description",label:"A little memory about this stop",type:"textarea"},
    {key:"logo_url",label:"School / college logo",type:"file"},
    {key:"happened_at",label:"Date (optional)",type:"date"},
    {key:"sort_order",label:"Station order",type:"number",hint:"1, 2, 3... controls the railway order."},
    {key:"is_published",label:"Show this station on their route",type:"boolean"}
  ]},
  { key:"stories",label:"Stories",icon:FileHeart,table:"stories",description:"The chapters and incidents along a friendship trail.",fields:[
    {key:"title",label:"Story title"},{key:"body",label:"Tell the story",type:"textarea"},
    {key:"happened_at",label:"When did it happen?",type:"date"},
    {key:"story_type",label:"Kind of story",type:"select",options:[{value:"friendship",label:"Friendship"},{value:"funny",label:"Funny incident"},{value:"milestone",label:"Milestone"},{value:"school",label:"School memory"}]},
    {key:"friend_id",label:"Belongs to which person?",type:"select"},
    {key:"group_id",label:"Related group (optional)",type:"select"},
    {key:"institution_id",label:"Related place / institution (optional)",type:"select"},
    {key:"cover_url",label:"Story photo",type:"file"},
    {key:"is_published",label:"Show on their page",type:"boolean"}
  ]},
  { key:"groups",label:"Friend groups",icon:FolderOpen,table:"friend_groups",description:"The little gangs, group chats and shared chaos.",fields:[
    {key:"name",label:"Group name"},{key:"slug",label:"Group link (slug)"},
    {key:"description",label:"What's this group?",type:"textarea"},
    {key:"inside_jokes",label:"Inside jokes / group lore",type:"textarea"},
    {key:"friend_id",label:"Add a person to this group",type:"select"},
    {key:"cover_url",label:"Cover photo",type:"file"},
    {key:"group_photo_url",label:"Group photo",type:"file"},
    {key:"is_published",label:"Publish this group",type:"boolean"}
  ]},
  { key:"institutions",label:"Places & schools",icon:FolderOpen,table:"institutions",description:"Where you crossed paths.",fields:[
    {key:"name",label:"School / place name"},{key:"location",label:"Location"},
    {key:"description",label:"A little context",type:"textarea"},
    {key:"friend_id",label:"Connect to a person",type:"select"},
    {key:"note",label:"Their connection to this place",type:"textarea"},
    {key:"from_year",label:"From year",type:"number"},{key:"to_year",label:"To year",type:"number"}
  ]},
  { key:"letters",label:"Open when notes",icon:FileHeart,table:"open_when_messages",description:"Little notes for the days they need them.",fields:[
    {key:"title",label:"Open when..."},{key:"message",label:"Write your note",type:"textarea"},
    {key:"friend_id",label:"For whom? (leave blank for everyone)",type:"select"},
    {key:"image_url",label:"Optional photo",type:"file"},
    {key:"is_published",label:"Publish this note",type:"boolean"}
  ]},
  { key:"chaos",label:"The nonsense",icon:Settings2,table:"chaos_entries",description:"Quotes, incidents and the unofficial history.",fields:[
    {key:"title",label:"Incident / quote title"},{key:"story",label:"What happened?",type:"textarea"},
    {key:"quote",label:"The legendary quote",type:"textarea"},
    {key:"category",label:"Category",hint:"Example: inside joke, chaos, legendary moment."},
    {key:"group_id",label:"Which group? (optional)",type:"select"},
    {key:"image_urls",label:"Photos",type:"images"},
    {key:"is_published",label:"Publish this entry",type:"boolean"}
  ]}
];

const blank = (section:Section) => Object.fromEntries(section.fields.map(f=>[f.key,f.type==="boolean"?false:f.type==="images"?"": ""]));
const slugify = (value:string) => value.toLowerCase().trim().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

export default function Backstage() {
  const db = supabase;
  const [user,setUser] = useState<any>(null);
  const [isAdmin,setIsAdmin] = useState(false);
  const [authLoading,setAuthLoading] = useState(true);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [authError,setAuthError] = useState("");
  const [sectionKey,setSectionKey] = useState("friends");
  const [rows,setRows] = useState<Row[]>([]);
  const [friends,setFriends] = useState<Row[]>([]);
  const [groups,setGroups] = useState<Row[]>([]);
  const [institutions,setInstitutions] = useState<Row[]>([]);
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
      db.from(active.table).select("*").order("created_at",{ascending:false}),
      db.from("friends").select("id,name,slug").order("name"),
      db.from("friend_groups").select("id,name").order("name"),
      db.from("institutions").select("id,name").order("name")
    ]);
    if(main.error) setError(main.error.message);
    else setRows(main.data||[]);
    setFriends(people.data||[]);
    setGroups(gangs.data||[]);
    setInstitutions(places.data||[]);
  },[db,isAdmin,active.table]);

  useEffect(()=>{
    if(!db){setAuthLoading(false);setAuthError("Supabase connection is not configured for this deployment.");return;}
    let alive=true;
    const check=async()=>{
      const {data:{user:current}}=await db.auth.getUser();
      if(!alive)return;
      setUser(current);
      if(current){
        const {data,error:roleError}=await db.from("app_admins").select("user_id").eq("user_id",current.id).maybeSingle();
        if(!alive)return;
        setIsAdmin(!!data && !roleError);
      } else setIsAdmin(false);
      setAuthLoading(false);
    };
    check();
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
    const {error}=await db.auth.signInWithPassword({email:email.trim(),password});
    if(error)setAuthError(error.message);
    setBusy(false);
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

  function startNew(){setEditing(null);setForm(blank(active));setPeoplePhotos([]);setExistingPeoplePhotos([]);setPeoplePhotoTitle("");setPeoplePhotoCaption("");setNotice("");setError("");}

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
      db?.from("friend_group_members").select("friend_id").eq("group_id",row.id).maybeSingle().then(({data})=>setForm((v:Row)=>({...v,friend_id:data?.friend_id||""})));
    }
    if(active.key==="institutions"){
      db?.from("friend_institutions").select("friend_id,note,from_year,to_year").eq("institution_id",row.id).maybeSingle().then(({data})=>setForm((v:Row)=>({...v,...data})));
    }
    if(active.key==="memories"||active.key==="chaos") next.image_urls=(row.image_urls||[]).join("\n");
    setEditing(row.id);setForm(next);setPeoplePhotos([]);setExistingPeoplePhotos([]);setPeoplePhotoTitle("");setPeoplePhotoCaption("");setNotice("");setError("");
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
      if(active.key!=="stations")delete payload.friend_id;
      if(active.key==="memories"||active.key==="chaos") payload.image_urls=String(payload.image_urls||"").split("\n").map((x:string)=>x.trim()).filter(Boolean);
      if(active.key==="friends"&&!payload.slug)payload.slug=slugify(payload.name||"");
      if(active.key==="groups"&&!payload.slug)payload.slug=slugify(payload.name||"");
      if(active.key==="institutions"){delete payload.note;delete payload.from_year;delete payload.to_year;}
      Object.keys(payload).forEach(k=>{if(payload[k]==="")payload[k]=null;});
      let saved:Row;
      if(editing){
        const {data,error}=await db.from(active.table).update(payload).eq("id",editing).select().single();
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
        if(friendId){const {error}=await db.from("friend_group_members").insert({group_id:saved.id,friend_id:friendId});if(error)throw error;}
      }
      if(active.key==="institutions"){
        const {error:deleteError}=await db.from("friend_institutions").delete().eq("institution_id",saved.id);if(deleteError)throw deleteError;
        if(friendId){
          const {error}=await db.from("friend_institutions").insert({institution_id:saved.id,friend_id:friendId,note:form.note||null,from_year:form.from_year?Number(form.from_year):null,to_year:form.to_year?Number(form.to_year):null});
          if(error)throw error;
        }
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
      const id=row.id;
      if(active.key==="stories")await db.from("story_friends").delete().eq("story_id",id);
      if(active.key==="memories")await db.from("memory_friends").delete().eq("memory_id",id);
      if(active.key==="groups")await db.from("friend_group_members").delete().eq("group_id",id);
      if(active.key==="institutions")await db.from("friend_institutions").delete().eq("institution_id",id);
      const {error}=await db.from(active.table).delete().eq("id",id);if(error)throw error;
      setNotice("Entry deleted.");await refresh();
    }catch(e:any){setError(e.message||"Could not delete this entry.");}
    setBusy(false);
  }

  if(authLoading)return <main className="backstage-screen"><div className="backstage-loading">OPENING THE BACKSTAGE…</div></main>;
  if(!user)return <main className="backstage-screen"><section className="backstage-login"><a className="backstage-back" href="/"><ArrowLeft size={16}/> BACK TO THE USUALS</a><div className="backstage-sticker">PRIVATE ROOM · ATIF ONLY</div><p className="backstage-kicker">THE BACKSTAGE</p><h1>Come on in,<br/><em>Atif.</em></h1><p className="backstage-sub">Your private archive. Sign in with your administrator credentials.</p><form onSubmit={sendLogin} className="backstage-login-form"><label htmlFor="admin-email">ADMIN EMAIL</label><input id="admin-email" type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="Administrator email"/><label htmlFor="admin-password">PASSWORD</label><input id="admin-password" type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/><button disabled={busy}>{busy?"SIGNING IN…":"ENTER THE BACKSTAGE"} <ArrowUpRight size={17}/></button></form>{(authError||error)&&<p className="backstage-error">{authError||error}</p>}<small className="backstage-footnote">This door is private. Only approved admin accounts can edit the archive.</small></section></main>;
  if(!isAdmin)return <main className="backstage-screen"><section className="backstage-login"><div className="backstage-sticker">ALMOST THERE</div><p className="backstage-kicker">THE BACKSTAGE</p><h1>Not on<br/><em>the list.</em></h1><p className="backstage-sub">This account does not have permission to enter the Backstage. Only the authorised administrator can access this room.</p><button className="backstage-secondary" onClick={()=>db?.auth.signOut()}>SIGN OUT <LogOut size={16}/></button></section></main>;

  return <main className="backstage-app">
    <header className="backstage-topbar"><a className="backstage-brand" href="/">the usuals<span>.</span><small> / BACKSTAGE</small></a><div className="backstage-user"><span>ATIF / ADMIN</span><button onClick={()=>db?.auth.signOut()} aria-label="Sign out"><LogOut size={17}/></button></div></header>
    <div className="backstage-layout">
      <nav className="backstage-sidebar" aria-label="Backstage sections"><div className="backstage-side-title">YOUR LITTLE ARCHIVE</div>{sections.map(s=><button type="button" key={s.key} aria-current={sectionKey===s.key?"page":undefined} className={sectionKey===s.key?"active":""} onClick={()=>setSectionKey(s.key)}><s.icon size={17}/><span>{s.label}</span></button>)}</nav>
      <section className="backstage-content">
        <div className="backstage-heading"><div><p className="backstage-kicker">THE BACKSTAGE / {active.key.toUpperCase()}</p><h1>{active.label}<span>.</span></h1><p>{active.description}</p></div><div className="backstage-total">{String(rows.length).padStart(2,"0")}<small>IN THE FILES</small></div></div>
        {notice&&<div className="backstage-notice"><Check size={16}/>{notice}<button onClick={()=>setNotice("")}><X size={14}/></button></div>}
        {error&&<div className="backstage-error">{error}</div>}
        <div className="backstage-workspace">
          <form className="backstage-editor" onSubmit={saveRecord}>
            <div className="backstage-editor-head"><div><span>{editing?"EDITING AN ENTRY":"ADD SOMETHING NEW"}</span><h2>{editing?"Make it better.":"Put it in the story."}</h2></div>{editing&&<button type="button" className="backstage-cancel" onClick={startNew}><X size={16}/> Cancel</button>}</div>
            <div className="backstage-fields">
              {active.fields.map(field=><label key={field.key} className={field.type==="textarea"||field.type==="images"?"wide":""}>
                <span>{field.label}</span>
                {field.type==="textarea"?<textarea rows={4} value={form[field.key]??""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))} placeholder="Write it the way you remember it…"/>:
                field.type==="boolean"?<span className="backstage-toggle"><input type="checkbox" checked={!!form[field.key]} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.checked}))}/><span>{form[field.key]?"Yes, it's on":"Not yet"}</span></span>:
                field.type==="select"?<select value={form[field.key]||""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))}><option value="">Choose one…</option>{(field.options|| (field.key==="friend_id"?friends:field.key==="group_id"?groups:institutions).map((o:Row)=>({value:o.id,label:o.name}))).map((o:Row)=><option key={o.value} value={o.value}>{o.label}</option>)}</select>:
                field.type==="file"||field.type==="images"?<div className="backstage-upload"><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple={field.type==="images"} onChange={e=>handleFile(field,e.target.files)}/>{uploading===field.key?<small>Uploading…</small>:<small><ImagePlus size={14}/> {field.type==="images"?"Choose photos":"Choose an image"} · max 10 MB each</small>}{field.type==="images"?<textarea rows={2} value={form[field.key]||""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))} placeholder="Uploaded photo URLs appear here…"/>:form[field.key]?<img className="backstage-preview" src={form[field.key]} alt="Selected upload"/>:null}</div>:
                <input type={field.type==="date"?"date":field.type==="number"?"number":"text"} value={form[field.key]??""} onChange={e=>setForm((v:Row)=>({...v,[field.key]:e.target.value}))} placeholder={field.hint||"Write here…"}/>}
                {field.hint&&<small className="backstage-hint">{field.hint}</small>}
              </label>)}
            </div>
            {active.key==="friends"&&<section className="backstage-people-gallery">
              <div className="backstage-people-gallery-heading"><Camera size={18}/><div><strong>Photos of Us</strong><small>Upload shared photos right here while editing this person.</small></div></div>
              {existingPeoplePhotos.length>0&&<div className="backstage-existing-photos"><span>ALREADY IN THIS PERSON’S GALLERY</span><div>{existingPeoplePhotos.map((url,i)=><img key={url+i} src={url} alt="Existing gallery photo"/> )}</div></div>}
              <label className="backstage-photo-picker"><span>ADD PHOTOS TO THEIR GALLERY</span><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={e=>handlePeoplePhotos(e.target.files)}/><small>{uploading==="people-photos"?"Uploading photos…":"Choose multiple photos · max 10 MB each"}</small></label>
              {peoplePhotos.length>0&&<div className="backstage-new-photos">{peoplePhotos.map((url,i)=><img key={url+i} src={url} alt="New gallery upload"/> )}</div>}
              <label className="backstage-gallery-field"><span>Photo set title (optional)</span><input value={peoplePhotoTitle} onChange={e=>setPeoplePhotoTitle(e.target.value)} placeholder="e.g. Our CUET visit"/></label>
              <label className="backstage-gallery-field"><span>Caption (optional)</span><textarea rows={2} value={peoplePhotoCaption} onChange={e=>setPeoplePhotoCaption(e.target.value)} placeholder="A little story behind these photos…"/></label>
              <small className="backstage-hint">New photos are attached to this person when you save the profile. They will appear in their own Photos of Us gallery.</small>
            </section>}
            <button className="backstage-save" disabled={busy||!!uploading}><Save size={17}/>{busy?"SAVING…":editing?"SAVE CHANGES":"SAVE TO THE ARCHIVE"}</button>
          </form>
          <section className="backstage-list"><div className="backstage-list-head"><div><span>ALREADY HERE</span><h2>The files.</h2></div><button onClick={startNew}><Plus size={16}/> New</button></div><div className="backstage-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find an entry…"/></div><div className="backstage-records">{filtered.map((row,i)=><article key={row.id} className="backstage-record"><div className="backstage-record-no">{String(i+1).padStart(2,"0")}</div><div className="backstage-record-main"><strong>{row.name||row.title||row.slug||"Untitled entry"}</strong><span>{row.slug?"/friends/"+row.slug:row.is_published===true?"PUBLISHED":row.is_published===false?"DRAFT":row.location||row.category||"IN THE ARCHIVE"}</span></div><button onClick={()=>startEdit(row)} aria-label="Edit entry"><Settings2 size={16}/></button><button onClick={()=>removeRecord(row)} aria-label="Delete entry"><Trash2 size={16}/></button></article>)}{filtered.length===0&&<div className="backstage-empty">Nothing here yet. Add the first one. ✳</div>}</div></section>
        </div>
        <p className="backstage-bottom-note">SAVE AS YOU GO. PUBLISH WHEN YOU’RE READY. ♡</p>
      </section>
    </div>
  </main>;
}
