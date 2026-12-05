import agents from '../data/agents.json' with { type:'json' };
import { brand } from './platform.mjs';

export function weidianId(value) {
  const id=String(value??'').trim();
  return /^\d{8,16}$/.test(id) ? id : null;
}

export function usfansListing(value) {
  if (!value) return null;
  try {
    const url=new URL(value);
    if (url.protocol!=='https:' || !['usfans.com','www.usfans.com'].includes(url.hostname) || url.port || url.username || url.password) return null;
    const match=/^\/product\/([123])\/(\d{8,16})\/?$/.exec(url.pathname);
    return match ? { url:url.href, channel:match[1], id:match[2] } : null;
  } catch { return null; }
}

const otherAgents=agents.filter(agent=>agent.id!=='usfans').map(agent=>({
  name:agent.name,
  logo:agent.logo,
  template:agent.template,
  homepage:new URL(agent.template).origin+'/',
}));

export function purchaseOptions(item) {
  const official=usfansListing(item.purchase);
  const id=official ? (official.channel==='3'?official.id:null) : weidianId(item.productId);
  const direct=official?.url || (id ? brand.buy(id) : null);
  const search=new URL('https://usfans.com/search');
  const title=String(item.title??'').trim();
  if(title) search.searchParams.set('keyWord',title);
  return {
    href:direct || (title ? search.href : 'https://usfans.com/'),
    direct:!!direct,
    agentProducts:!!id,
    links:otherAgents.map(agent=>({
      name:agent.name,
      logo:agent.logo,
      href:id ? agent.template.replaceAll('{productId}',id) : agent.homepage,
    })),
  };
}
