import React,{useState,useEffect} from 'react';
import {Share2,Link,Mail,MessageCircle,ExternalLink,Copy,X,Download,Image,RotateCcw,Send} from 'lucide-react';
import {Button,Dialog,Modal,ModalOverlay} from 'react-aria-components';
const platforms=[['LinkedIn','linkedin'],['X','x'],['WhatsApp','whatsapp'],['Facebook','facebook'],['Instagram','instagram'],['Reddit','reddit'],['Telegram','telegram'],['Email','']];
function DestinationIcon({slug}){return slug?<Send size={19} aria-hidden="true"/>:<Mail size={19} aria-hidden="true"/>;}
export default function Share({title,url,description='',image,context='Engineering'}){
 const [status,setStatus]=useState(''),[network,setNetwork]=useState('LinkedIn'),[message,setMessage]=useState(title+'\n\n'+description),[ready,setReady]=useState(false),[format,setFormat]=useState('wide'),[tags,setTags]=useState(false),[style,setStyle]=useState('summary');
 const [open,setOpen]=useState(false),[sharing,setSharing]=useState(false);
 useEffect(()=>setReady(true),[]);
 const preview=image||new URL('/assets/social/'+(new URL(url).pathname.split('/').filter(Boolean).join('--')||'home')+'.png?v=2',url).href;
 const square=new URL(preview);square.pathname=square.pathname.replace(/\.png$/,'-square.png');
 const imageUrl=format==='square'?square.href:preview;
 const topic=context==='Engineering'&&new URL(url).pathname.includes('/blog/')?'Writing':context;
 const hashtag='#'+topic.replace(/[^a-zA-Z0-9]/g,'');
 const text=message.trim()+(tags?'\n\n'+hashtag:''),full=text+'\n\n'+url,u=encodeURIComponent(url);
 const links={LinkedIn:'https://www.linkedin.com/sharing/share-offsite/?url='+u,X:'https://twitter.com/intent/tweet?url='+u+'&text='+encodeURIComponent(text),WhatsApp:'https://wa.me/?text='+encodeURIComponent(full),Facebook:'https://www.facebook.com/sharer/sharer.php?u='+u,Reddit:'https://www.reddit.com/submit?url='+u+'&title='+encodeURIComponent(title),Telegram:'https://t.me/share/url?url='+u+'&text='+encodeURIComponent(text),Email:'mailto:?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(full)};
 async function copy(value,label){try{await navigator.clipboard.writeText(value);setStatus(label+' copied');}catch{setStatus('Select and copy the text manually.');}}
 function supportsNative(){try{return typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare({title,url}));}catch{return false;}}
 async function native(){if(sharing)return;if(!supportsNative()){setOpen(true);return;}setSharing(true);try{await navigator.share({title,url});setOpen(false);}catch(e){if(e.name!=='AbortError'){setStatus('Choose a sharing option.');setOpen(true);}}finally{setSharing(false);}}
 function launch(){setStatus('');if(supportsNative())void native();else setOpen(true);}
 function select(n){setNetwork(n);setFormat(n==='Instagram'?'square':'wide');setStatus('');}
 return <><Button onPress={launch} isDisabled={!ready||sharing} className="share-trigger" title="Share" aria-label={'Share '+title}><Share2 size={21} aria-hidden="true"/></Button><ModalOverlay isOpen={open} onOpenChange={setOpen} isDismissable className="share-overlay"><Modal className="share-modal quick-share-modal"><Dialog aria-label={'Share '+title} className="share-dialog quick-share">{({close})=><><div className="share-heading"><strong>Share</strong><Button aria-label="Close" onPress={close}><X size={22}/></Button></div><div className="quick-share-preview"><img src={preview} alt="" width="120" height="63"/><strong>{title}</strong></div><div className="quick-share-grid">{platforms.map(([n,slug])=>n==='Instagram'?<Button key={n} onPress={()=>select(n)} aria-expanded={network===n}><DestinationIcon slug={slug}/><span>{n}</span></Button>:<a key={n} aria-label={'Open '+n} href={links[n]} target={n==='Email'?undefined:'_blank'} rel="noopener noreferrer"><DestinationIcon slug={slug}/><span>{n}</span></a>)}</div>{network==='Instagram'&&<div className="share-networks"><a href={square.href} download="article.png">Save image</a><Button onPress={()=>copy(full,'Caption')}>Copy caption</Button></div>}<div className="quick-share-link"><input aria-label="Page link" readOnly value={url} onFocus={e=>e.target.select()}/><Button aria-label="Copy link" onPress={()=>copy(url,'Link')}><Link size={18}/></Button></div>{ready&&supportsNative()&&<Button className="quick-native" isDisabled={sharing} onPress={native}><Share2 size={18}/> Share on device</Button>}<span role="status">{status}</span></>}</Dialog></Modal></ModalOverlay></>;
}
