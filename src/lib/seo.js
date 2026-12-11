export function seo({title,description,url,image,article,context,paper}){
 const path=url.pathname,base=url.origin;
 const person={'@type':'Person','@id':base+'/about/#author',name:'Indrit Zeqiri',jobTitle:'Software engineer and application architect',knowsAbout:['Application architecture','Distributed systems','Enterprise integration','PBX','VoIP','SIP'],url:base+'/about/',sameAs:['https://github.com/ilstarno','https://www.linkedin.com/in/indrit-z-3b6b8ba6/']};
 const website={'@type':'WebSite','@id':base+'/#website',name:'Indrit Zeqiri',alternateName:'ilstarno',url:base+'/',publisher:{'@id':person['@id']},inLanguage:'en'};
 const project=path.startsWith('/projects/')&&path!=='/projects/';
 const section=paper?(article?.category==='personal'?'Personal blog':'Technical research'):project?'Projects':null;
 const sectionUrl=paper?(article?.category==='personal'?'/personal/':'/blog/'):'/projects/';
 const crumbs=[{name:'Home',url:base+'/'}];
 if(section)crumbs.push({name:section,url:base+sectionUrl});
 if(path!=='/')crumbs.push({name:title,url:url.href});
 const breadcrumb={'@type':'BreadcrumbList','@id':url.href+'#breadcrumbs',itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,item:c.url}))};
 const page={'@type':path==='/about/'?'ProfilePage':(['/blog/','/personal/','/projects/'].includes(path)?'CollectionPage':'WebPage'),'@id':url.href+'#page',url:url.href,name:title,description,...(path==='/about/'?{mainEntity:{'@id':person['@id']}}:{}),isPartOf:{'@id':website['@id']},inLanguage:'en',primaryImageOfPage:{'@type':'ImageObject',url:image.href,width:1200,height:630},...(path!=='/'?{breadcrumb:{'@id':breadcrumb['@id']}}:{})};
 const graph=[person,website,page,...(path!=='/'?[breadcrumb]:[])];
 if(paper)graph.push({'@type':article?.category==='personal'?'BlogPosting':'Article','@id':url.href+'#article',headline:title,description,image:[image.href],author:{'@id':person['@id']},publisher:{'@id':person['@id']},mainEntityOfPage:{'@id':page['@id']},articleSection:context,inLanguage:'en',wordCount:article?.body?.trim().split(/\s+/).length,keywords:[context,...(Array.isArray(article?.tags)?article.tags:[])],...(article?.published?{datePublished:article.published}:{}),...(article?.updated?{dateModified:article.updated}:{})});
 if(project)graph.push({'@type':'SoftwareApplication','@id':url.href+'#software',name:title,description,url:url.href,author:{'@id':person['@id']},applicationCategory:'DeveloperApplication'});
 return {title:path==='/'?title:title+' | Indrit Zeqiri',graph:{'@context':'https://schema.org','@graph':graph},crumbs,noindex:path.includes('404')};
}
