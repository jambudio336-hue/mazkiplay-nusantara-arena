export type SkinTier = "free" | "coin" | "premium";
export interface HeroSkin { id:string; heroId:string; name:string; tier:SkinTier; priceCoin:number; rarity:"Common"|"Rare"|"Epic"|"Legendary"; description:string }
export const SKINS:HeroSkin[]=[
{id:"wiro-default",heroId:"wiro",name:"Pendekar 212",tier:"free",priceCoin:0,rarity:"Common",description:"Tampilan klasik Wiro."},
{id:"wiro-naga-emas",heroId:"wiro",name:"Naga Emas",tier:"coin",priceCoin:12000,rarity:"Epic",description:"Aura naga berlapis emas."},
{id:"gatot-bima-sakti",heroId:"gatotkaca",name:"Bima Sakti",tier:"coin",priceCoin:18000,rarity:"Epic",description:"Zirah kosmik biru."},
{id:"siliwangi-maung-putih",heroId:"prabu-siliwangi",name:"Maung Putih",tier:"coin",priceCoin:26000,rarity:"Legendary",description:"Busana raja Pajajaran."},
{id:"pitung-jago-betawi",heroId:"si-pitung",name:"Jago Betawi",tier:"free",priceCoin:0,rarity:"Common",description:"Busana pendekar Betawi."},
{id:"mak-lampir-ratu-kabut",heroId:"mak-lampir",name:"Ratu Kabut",tier:"coin",priceCoin:24000,rarity:"Epic",description:"Jubah kabut mistis."},
{id:"gajah-mada-mahapati",heroId:"gajah-mada",name:"Mahapatih Wilwatikta",tier:"coin",priceCoin:22000,rarity:"Rare",description:"Busana kebesaran Majapahit."},
{id:"mazkiplay-cosmic",heroId:"mazkiplay",name:"Cosmic Overlord",tier:"premium",priceCoin:0,rarity:"Legendary",description:"Skin premium eksklusif."}
];