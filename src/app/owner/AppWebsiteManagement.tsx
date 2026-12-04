'use client';

import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';

type NavItem = { id:string; title:string; url:string; visible:boolean; order:number };
type Section = { id:string; title:string; visible:boolean; order:number };
type AppSettings = {
  logoUrl:string; bannerUrl:string; tagline:string; intro:string;
  menuOpenMode:'drawer'|'page';
  navigation:NavItem[]; sections:Section[]; footerLinks:NavItem[];
  officialLinks:{id:string;title:string;url:string}[];
};
const KEY='beat-verse-app-website-settings-v1';
const uid=()=>crypto.randomUUID();
const defaults:AppSettings={
  logoUrl:'',bannerUrl:'',tagline:'',intro:'',menuOpenMode:'drawer',
  navigation:[{id:'home',title:'Home',url:'/',visible:true,order:1}],
  sections:[{id:'batches',title:'Batches',visible:true,order:1}],
  footerLinks:[{id:'privacy',title:'Privacy Policy',url:'/privacy',visible:true,order:1},{id:'terms',title:'Terms & Conditions',url:'/terms',visible:true,order:2}],
  officialLinks:[]
};

export default function AppWebsiteManagement({appId,appName}:{appId:string;appName:string}) {
  const [settings,setSettings]=useState<AppSettings>(defaults);
  const [notice,setNotice]=useState('');
  useEffect(()=>{
    try{
      const all=JSON.parse(localStorage.getItem(KEY)||'{}') as Record<string,AppSettings>;
      setSettings({...defaults,...(all[appId]||{}),navigation:all[appId]?.navigation||defaults.navigation,sections:all[appId]?.sections||defaults.sections,footerLinks:all[appId]?.footerLinks||defaults.footerLinks,officialLinks:all[appId]?.officialLinks||[]});
    }catch{setSettings(defaults);}
    setNotice('');
  },[appId]);
  function patch(p:Partial<AppSettings>){setSettings(current=>({...current,...p}));}
  function updateList(kind:'navigation'|'sections'|'footerLinks',id:string,p:Partial<NavItem|Section>){
    patch({[kind]:settings[kind].map(item=>item.id===id?{...item,...p}:item)} as Partial<AppSettings>);
  }
  function addNav(kind:'navigation'|'footerLinks'){
    patch({[kind]:[...settings[kind],{id:uid(),title:kind==='navigation'?'Menu item':'Footer link',url:'/',visible:true,order:settings[kind].length+1}]});
  }
  function addSection(){
    const title=window.prompt('Section name?');if(!title?.trim())return;
    patch({sections:[...settings.sections,{id:uid(),title:title.trim(),visible:true,order:settings.sections.length+1}]});
  }
  function save(){
    try{const all=JSON.parse(localStorage.getItem(KEY)||'{}') as Record<string,AppSettings>;all[appId]=settings;localStorage.setItem(KEY,JSON.stringify(all));setNotice('App Website settings saved in this browser preview.');}
    catch{setNotice('Could not save settings in this browser.');}
  }
  return <section className="owner-panel owner-overview-editor">
    <div className="owner-panel-title"><h2>{appName} · App Website Management</h2><span>Website</span></div>
    <p className="owner-muted">Settings are saved per app in this browser preview. App name and app logo card identity are not edited here.</p>
    <div className="owner-form">
      <label>App logo URL<input type="url" value={settings.logoUrl} onChange={e=>patch({logoUrl:e.target.value})}/></label>
      <label>App banner URL<input type="url" value={settings.bannerUrl} onChange={e=>patch({bannerUrl:e.target.value})}/></label>
      <label>Tagline<input value={settings.tagline} onChange={e=>patch({tagline:e.target.value})}/></label>
      <label>Home introduction<textarea value={settings.intro} onChange={e=>patch({intro:e.target.value})}/></label>
      <label>Menu behavior<select value={settings.menuOpenMode} onChange={e=>patch({menuOpenMode:e.target.value as AppSettings['menuOpenMode']})}><option value="drawer">Open side drawer</option><option value="page">Open menu page</option></select></label>
      <div className="owner-panel-title"><h3>App Navigation / Menu</h3><button type="button" className="owner-secondary" onClick={()=>addNav('navigation')}><Plus size={14}/> Add menu item</button></div>
      {settings.navigation.map(item=><div className="owner-form-row" key={item.id}>
        <label>Title<input value={item.title} onChange={e=>updateList('navigation',item.id,{title:e.target.value})}/></label>
        <label>Destination<input value={item.url} onChange={e=>updateList('navigation',item.id,{url:e.target.value})}/></label>
        <label>Order<input type="number" min="1" value={item.order} onChange={e=>updateList('navigation',item.id,{order:Number(e.target.value)})}/></label>
        <label><input type="checkbox" checked={item.visible} onChange={e=>updateList('navigation',item.id,{visible:e.target.checked})}/> Show</label>
        <button type="button" className="owner-delete" onClick={()=>patch({navigation:settings.navigation.filter(x=>x.id!==item.id)})}><Trash2 size={14}/> Remove</button>
      </div>)}
      <div className="owner-panel-title"><h3>Home Sections</h3><button type="button" className="owner-secondary" onClick={addSection}><Plus size={14}/> Add section</button></div>
      {settings.sections.map(section=><div className="owner-form-row" key={section.id}>
        <label>Section title<input value={section.title} onChange={e=>updateList('sections',section.id,{title:e.target.value})}/></label>
        <label>Order<input type="number" min="1" value={section.order} onChange={e=>updateList('sections',section.id,{order:Number(e.target.value)})}/></label>
        <label><input type="checkbox" checked={section.visible} onChange={e=>updateList('sections',section.id,{visible:e.target.checked})}/> Show</label>
        <button type="button" className="owner-delete" onClick={()=>patch({sections:settings.sections.filter(x=>x.id!==section.id)})}><Trash2 size={14}/> Remove</button>
      </div>)}
      <div className="owner-panel-title"><h3>Footer Links</h3><button type="button" className="owner-secondary" onClick={()=>addNav('footerLinks')}><Plus size={14}/> Add footer link</button></div>
      {settings.footerLinks.map(item=><div className="owner-form-row" key={item.id}>
        <label>Title<input value={item.title} onChange={e=>updateList('footerLinks',item.id,{title:e.target.value})}/></label>
        <label>Destination<input value={item.url} onChange={e=>updateList('footerLinks',item.id,{url:e.target.value})}/></label>
        <label>Order<input type="number" min="1" value={item.order} onChange={e=>updateList('footerLinks',item.id,{order:Number(e.target.value)})}/></label>
        <label><input type="checkbox" checked={item.visible} onChange={e=>updateList('footerLinks',item.id,{visible:e.target.checked})}/> Show</label>
        <button type="button" className="owner-delete" onClick={()=>patch({footerLinks:settings.footerLinks.filter(x=>x.id!==item.id)})}><Trash2 size={14}/> Remove</button>
      </div>)}
      <div className="owner-panel-title"><h3>Official Links</h3><button type="button" className="owner-secondary" onClick={()=>patch({officialLinks:[...settings.officialLinks,{id:uid(),title:'',url:''}]})}><Plus size={14}/> Add link</button></div>
      {settings.officialLinks.map(item=><div className="owner-form-row" key={item.id}>
        <label>Link title<input value={item.title} onChange={e=>patch({officialLinks:settings.officialLinks.map(x=>x.id===item.id?{...x,title:e.target.value}:x)})}/></label>
        <label>URL<input type="url" value={item.url} onChange={e=>patch({officialLinks:settings.officialLinks.map(x=>x.id===item.id?{...x,url:e.target.value}:x)})}/></label>
        <button type="button" className="owner-delete" onClick={()=>patch({officialLinks:settings.officialLinks.filter(x=>x.id!==item.id)})}><Trash2 size={14}/> Remove</button>
      </div>)}
      <p className="owner-muted" role="status">{notice}</p>
      <button type="button" className="owner-primary" onClick={save}><Save size={15}/> Save App Website Management</button>
    </div>
  </section>;
}
