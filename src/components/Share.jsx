import React,{useState} from 'react';
import {Share2,Link,Mail,MessageCircle,ExternalLink} from 'lucide-react';
import {Button,Dialog,DialogTrigger,Popover} from 'react-aria-components';
export default function Share({title,url,description=''}){
 const [status,setStatus]=useState('');
 const u=encodeURIComponent(url),t=encodeURIComponent(title);
 const links=[['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+u],['X','https://twitter.com/intent/tweet?url='+u+'&text='+t],['WhatsApp','https://wa.me/?text='+encodeURIComponent(title+' '+url)],['Email','mailto:?subject='+t+'&body='+encodeURIComponent(title+'\n\n'+url)]];
 async function copy(){try{await navigator.clipboard.writeText(url);setStatus('Link copied');}catch{setStatus('Select and copy the link below.');}}
 async function native(){try{if(navigator.share){await navigator.share({title,text:description,url});}else await copy();}catch(e){if(e.name!=='AbortError')setStatus('Use one of the sharing options below.');}}
 return <DialogTrigger><Button className="share-trigger" aria-label={'Share '+title}><Share2 size={16} aria-hidden="true"/> Share</Button><Popover className="share-popover" placement="bottom end"><Dialog aria-label={'Share '+title} className="share-dialog"><strong>Share this page</strong><Button onPress={native}><Share2 size={16} aria-hidden="true"/> Share on device</Button><Button onPress={copy}><Link size={16} aria-hidden="true"/> Copy link</Button>{links.map(([label,href])=><a key={label} href={href} target={label==='Email'?undefined:'_blank'} rel="noopener noreferrer">{label==='Email'?<Mail size={16} aria-hidden="true"/>:label==='WhatsApp'?<MessageCircle size={16} aria-hidden="true"/>:<ExternalLink size={16} aria-hidden="true"/>}{label}</a>)}<input aria-label="Page link" readOnly value={url} onFocus={e=>e.target.select()}/><span role="status">{status}</span></Dialog></Popover></DialogTrigger>;
}
