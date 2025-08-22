"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { db } from "@/lib/firebase.client";
import { collection, onSnapshot, query, orderBy, limit, Timestamp } from "firebase/firestore";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

type Post = {
  id:string;
  pinned:boolean;
  type:string;
  content:string;
  mediaUrls?:string[];
  createdAt?: Timestamp;
  authorRole?: "organizer" | "media" | "fan";
};

export default function LiveFeedClient({ eventId }:{ eventId:string }) {
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const ref = collection(db, `events/${eventId}/feed`);
    const q = query(ref, orderBy("pinned", "desc"), orderBy("createdAt", "desc"), limit(50));
    const unsub = onSnapshot(q, snap => {
      setPosts(snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Post, 'id'>) })));
    });
    return () => unsub();
  }, [eventId]);

  if (!posts.length) return <div className="p-3 text-sm text-center text-muted-foreground">No updates yet.</div>;

  return (
    <ul className="space-y-4">
      {posts.map(p => (
        <li key={p.id} className="rounded-lg border bg-card/50 p-4">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {p.pinned && <Badge variant="default">Pinned</Badge>}
            {p.authorRole && <Badge variant="secondary" className="capitalize">{p.authorRole}</Badge>}
            <span className="text-xs text-muted-foreground">
              {p.createdAt?.toDate?.().toLocaleString() ?? ""}
            </span>
          </div>
          <p className="text-sm leading-relaxed">{p.content}</p>
          {Array.isArray(p.mediaUrls) && p.mediaUrls.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {p.mediaUrls.map((u, i) => (
                <div key={i} className="relative aspect-video w-full overflow-hidden rounded-md">
                   <Image src={u} alt="Feed media" layout="fill" className="object-cover" data-ai-hint="rally media"/>
                </div>
              ))}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
