import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { FileText, Upload, Trash2 } from 'lucide-react';
export function MarketDocuments({table,id,userId,canUpload}:{table:string;id:string;userId:string;canUpload:boolean}) {
 const qc=useQueryClient(); const key=['marketplace-documents',table,id];
 const docs=useQuery({queryKey:key,queryFn:async()=>{const r=await supabase.from('marketplace_documents').select('*').eq('entity_table',table).eq('entity_id',id).order('created_at',{ascending:false});if(r.error)throw r.error;return r.data;}});
 const upload=useMutation({mutationFn:async(file:File)=>{
 if(file.size===0||file.size>15*1024*1024)throw new Error('Choose a nonempty file smaller than 15 MB');
 const path=`${userId}/${table}/${id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;
 const r=await supabase.storage.from('marketplace-documents').upload(path,file);if(r.error)throw r.error;
 const meta=await supabase.from('marketplace_documents').insert({entity_table:table,entity_id:id,storage_path:path,name:file.name,mime_type:file.type||'application/octet-stream',size_bytes:file.size,created_by:userId});
 if(meta.error){await supabase.storage.from('marketplace-documents').remove([path]);throw meta.error;}
 },onSuccess:()=>{qc.invalidateQueries({queryKey:key});toast.success('Document uploaded');},onError:e=>toast.error(e.message)});
 const open=useMutation({mutationFn:async(path:string)=>{const r=await supabase.storage.from('marketplace-documents').createSignedUrl(path,60);if(r.error)throw r.error;window.open(r.data.signedUrl,'_blank','noopener,noreferrer');},onError:e=>toast.error(e.message)});
 const remove=useMutation({mutationFn:async(d:{id:string;storage_path:string})=>{const r=await supabase.storage.from('marketplace-documents').remove([d.storage_path]);if(r.error)throw r.error;const m=await supabase.from('marketplace_documents').delete().eq('id',d.id);if(m.error)throw m.error;},onSuccess:()=>qc.invalidateQueries({queryKey:key}),onError:e=>toast.error(e.message)});
 return <section className="mt-5 border-t pt-4"><h3 className="mb-3 flex items-center gap-2 font-semibold"><FileText className="h-4 w-4"/>Linked documents</h3>{docs.error&&<p role="alert">Documents could not be loaded.</p>}{docs.data?.map(d=><div key={d.id} className="flex items-center justify-between gap-2 border-b py-2"><Button variant="link" className="min-w-0 truncate p-0" disabled={open.isPending} onClick={()=>open.mutate(d.storage_path)}>{d.name}</Button>{d.created_by===userId&&canUpload&&<Button variant="ghost" size="icon" aria-label={`Delete ${d.name}`} disabled={remove.isPending} onClick={()=>confirm('Delete this document?')&&remove.mutate(d)}><Trash2 className="h-4 w-4"/></Button>}</div>)}{!docs.isLoading&&!docs.data?.length&&<p className="mb-3 text-sm text-muted-foreground">No documents attached.</p>}{canUpload&&<label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm"><Upload className="h-4 w-4"/>{upload.isPending?'Uploading…':'Upload document'}<input aria-label="Upload document" type="file" className="sr-only" disabled={upload.isPending} accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv,.docx,.xlsx" onChange={e=>{const f=e.target.files?.[0];if(f)upload.mutate(f);e.target.value='';}}/></label>}</section>;
}
