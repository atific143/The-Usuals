"use client";
import {useState} from "react";
import {supabase} from "@/lib/supabase";

export function TakrimStatusBadge({status="Active"}:{status?:string}) {
  const normalized=status==="No contact but friend"?"no-contact":status==="Closed"?"closed":"active";
  const displayStatus=status==="Active"?"Best Friend":status==="Closed"?"Broken Friendships":status;
  return <div className="takrim-status-row" aria-label={`Friendship status: ${status}`}>
    <strong className={`takrim-status status-${normalized}`}>{displayStatus}</strong>
  </div>;
}

export function FriendNoteSection({friendId,friendName}:{friendId:string;friendName:string}) {
  const [visitorName,setVisitorName]=useState("");
  const [message,setMessage]=useState("");
  const [notice,setNotice]=useState("");
  const [sending,setSending]=useState(false);
  async function sendNote(){
    const name=visitorName.trim();
    const clean=message.trim();
    if(!name){setNotice("Please enter your name first.");return;}
    if(!clean){setNotice("Write something first.");return;}
    if(!supabase){setNotice("Could not send just now. Please try again.");return;}
    setSending(true);setNotice("");
    const {error}=await supabase.from("takrim_notes").insert({
      friend_id:friendId,
      visitor_name:name.slice(0,80),
      message:clean.slice(0,500),
      entry_type:"note"
    });
    setSending(false);
    if(error){setNotice("Could not send just now. Please try again.");return;}
    setVisitorName("");
    setMessage("");
    setNotice("Your note has been sent. Thank you.");
  }
  return <section className="takrim-note-section friend-note-section">
    <h2>Leave a note for me.</h2>
    <p className="friend-note-context">A little note for me about this keepsake, what it means to you, or our friendship.</p>
    <input className="friend-note-name" type="text" maxLength={80} required value={visitorName} onChange={e=>{setVisitorName(e.target.value);if(notice)setNotice("");}} placeholder="Your name" aria-label="Your name"/>
    <textarea maxLength={500} rows={4} value={message} onChange={e=>{setMessage(e.target.value);if(notice)setNotice("");}} placeholder="Write a little note..." aria-label="Your note"/>
    <div className="takrim-note-actions"><small>{message.length}/500</small><button type="button" onClick={()=>void sendNote()} disabled={sending}>{sending?"Sending...":"Send"}</button></div>
    {notice&&<p className="takrim-note-confirm" role="status">{notice}</p>}
  </section>;
}
