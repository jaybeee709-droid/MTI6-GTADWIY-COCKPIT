/* Bot Lab internet catalog (owner Dec 19 late): search public
 * items/images, official links only. NO copyrighted assets are
 * embedded — cards are procedural swatches; "wear" applies a
 * procedural style + custom colours inspired by the item type,
 * never the image itself. Links go to official public sources. */
import type { BotLabLook } from './bot-lab';

export interface CatalogItem {
  id: string; name: string; category: string;
  source: string; url: string; // official public source / search
  swatch: string; look: BotLabLook;
}
const q = (base: string, term: string) => `${base}${encodeURIComponent(term)}`;
const WMC = 'https://commons.wikimedia.org/w/index.php?search=';
const MET = 'https://www.metmuseum.org/art/collection/search#!?q=';
const SI = 'https://www.si.edu/search/collection-images?edan_q=';

export const CATALOG_CATEGORIES = ['Crowns', 'Armor', 'Wings', 'Robes & Capes', 'Weapons', 'Jewelry', 'Clothes — High Brand', 'Clothes — Low / Everyday', 'Clothes — Independent'] as const;

export const BOT_LAB_CATALOG: CatalogItem[] = [
  { id: 'cat-crown-royal', name: 'Royal gold crown, jewel spikes', category: 'Crowns', source: 'Wikimedia Commons', url: q(WMC, 'gold crown jewels'), swatch: '#f5c542', look: { crown: true, crownDesign: 'royal', crownColor: '#f5c542', crownJewel: '#e11d48' } },
  { id: 'cat-crown-tall', name: 'Tall ceremonial crown', category: 'Crowns', source: 'Met Open Access', url: q(MET, 'ceremonial crown gold'), swatch: '#c8cfd8', look: { crown: true, crownDesign: 'tall', crownColor: '#c8cfd8', crownJewel: '#38bdf8' } },
  { id: 'cat-crown-sun', name: 'Sun-ray crown', category: 'Crowns', source: 'Smithsonian Open Access', url: q(SI, 'sun crown gold'), swatch: '#f59e0b', look: { crown: true, crownDesign: 'sun', crownColor: '#f5c542', crownJewel: '#f59e0b' } },
  { id: 'cat-crown-laurel', name: 'Laurel wreath crown', category: 'Crowns', source: 'Wikimedia Commons', url: q(WMC, 'laurel wreath gold'), swatch: '#d9a441', look: { crown: true, crownDesign: 'laurel', crownColor: '#d9a441', crownJewel: '#10b981' } },
  { id: 'cat-armor-gold', name: 'Ornate gold breastplate armor', category: 'Armor', source: 'Met Open Access', url: q(MET, 'gold breastplate armor'), swatch: '#e8b64c', look: { armorOn: true, armor: '#e8b64c', trim: '#f5c542', gem: '#e11d48' } },
  { id: 'cat-armor-silver', name: 'Silver parade armor, engraved', category: 'Armor', source: 'Wikimedia Commons', url: q(WMC, 'silver parade armor engraved'), swatch: '#c8cfd8', look: { armorOn: true, armor: '#c8cfd8', trim: '#e5e7eb', gem: '#38bdf8' } },
  { id: 'cat-armor-black', name: 'Black & gold armor', category: 'Armor', source: 'Smithsonian Open Access', url: q(SI, 'black gold armor'), swatch: '#111827', look: { armorOn: true, armor: '#1f2937', trim: '#d9a441', gem: '#f59e0b' } },
  { id: 'cat-wings-white', name: 'White feather angel wings', category: 'Wings', source: 'Wikimedia Commons', url: q(WMC, 'angel wings feathers'), swatch: '#f8fafc', look: { wings: true, wingsColor: '#f8fafc' } },
  { id: 'cat-wings-gold', name: 'Golden feather wings', category: 'Wings', source: 'Met Open Access', url: q(MET, 'gold wings'), swatch: '#fef3c7', look: { wings: true, wingsColor: '#fef3c7' } },
  { id: 'cat-wings-silver', name: 'Silver feather wings', category: 'Wings', source: 'Smithsonian Open Access', url: q(SI, 'silver wings'), swatch: '#e2e8f0', look: { wings: true, wingsColor: '#e2e8f0' } },
  { id: 'cat-robe-white', name: 'White & gold ceremonial robe + cape', category: 'Robes & Capes', source: 'Wikimedia Commons', url: q(WMC, 'white gold ceremonial robe'), swatch: '#f5f0e1', look: { robe: '#f5f0e1', capeOn: true, cape: '#ffffff', trim: '#8a6d1f' } },
  { id: 'cat-robe-purple', name: 'Purple royal robe + cape', category: 'Robes & Capes', source: 'Met Open Access', url: q(MET, 'purple royal robe'), swatch: '#4c1d95', look: { robe: '#4c1d95', capeOn: true, cape: '#2e1065', trim: '#e8b64c' } },
  { id: 'cat-robe-crimson', name: 'Crimson robe, gold trim', category: 'Robes & Capes', source: 'Smithsonian Open Access', url: q(SI, 'crimson robe gold'), swatch: '#7a1f2b', look: { robe: '#7a1f2b', capeOn: true, cape: '#450a0a', trim: '#d9a441' } },
  { id: 'cat-weapon-sword', name: 'Jeweled ceremonial sword', category: 'Weapons', source: 'Met Open Access', url: q(MET, 'jeweled sword gold'), swatch: '#e5e7eb', look: { weapon: 'sword', gem: '#e11d48' } },
  { id: 'cat-weapon-spear', name: 'Ornate spear', category: 'Weapons', source: 'Wikimedia Commons', url: q(WMC, 'ornate spear gold'), swatch: '#d9a441', look: { weapon: 'spear' } },
  { id: 'cat-weapon-axe', name: 'Ceremonial axe', category: 'Weapons', source: 'Smithsonian Open Access', url: q(SI, 'ceremonial axe'), swatch: '#c8cfd8', look: { weapon: 'axe' } },
  { id: 'cat-jewel-chains', name: 'Layered gold chains + pendant', category: 'Jewelry', source: 'Met Open Access', url: q(MET, 'gold chain necklace pendant'), swatch: '#f5c542', look: { necklace: true, earrings: true, jewelry: '#f5c542', gem: '#e11d48' } },
  { id: 'cat-jewel-gems', name: 'Gemstone jewelry set', category: 'Jewelry', source: 'Wikimedia Commons', url: q(WMC, 'gemstone jewelry gold'), swatch: '#a855f7', look: { necklace: true, earrings: true, jewelry: '#e8b64c', gem: '#a855f7' } },

    { id: 'cat-brand-high-suit', name: 'High-brand style tailored suit (no logo)', category: 'Clothes — High Brand', source: 'Official brand search — view only', url: 'https://www.google.com/search?tbm=shop&q=luxury+tailored+suit+men', swatch: '#111827', look: { outfit: 'tailored-suit', outfitColor: '#111827', outfitAccent: '#f5c542', armorOn: false } },
  { id: 'cat-brand-high-street', name: 'High-brand streetwear set (no logo)', category: 'Clothes — High Brand', source: 'Official brand search — view only', url: 'https://www.google.com/search?tbm=shop&q=luxury+streetwear+set+men', swatch: '#4c1d95', look: { outfit: 'streetwear', outfitColor: '#4c1d95', outfitAccent: '#ffffff', armorOn: false } },
  { id: 'cat-brand-low-denim', name: 'Everyday denim jacket + jeans style', category: 'Clothes — Low / Everyday', source: 'Public search — view only', url: 'https://www.google.com/search?tbm=shop&q=mens+denim+jacket+jeans', swatch: '#1d4ed8', look: { outfit: 'denim', outfitColor: '#1d4ed8', outfitAccent: '#f59e0b', armorOn: false } },
  { id: 'cat-brand-low-athletic', name: 'Everyday athletic tracksuit style', category: 'Clothes — Low / Everyday', source: 'Public search — view only', url: 'https://www.google.com/search?tbm=shop&q=mens+athletic+tracksuit', swatch: '#14532d', look: { outfit: 'athletic', outfitColor: '#14532d', outfitAccent: '#ffffff', armorOn: false } },
  { id: 'cat-brand-indie-leather', name: 'Independent designer leather jacket style', category: 'Clothes — Independent', source: 'Independent designers — view only', url: 'https://www.google.com/search?tbm=shop&q=independent+designer+leather+jacket+men', swatch: '#451a03', look: { outfit: 'leather', outfitColor: '#451a03', outfitAccent: '#d9a441', armorOn: false } },
  { id: 'cat-brand-indie-custom', name: 'Independent custom robe / couture style', category: 'Clothes — Independent', source: 'Independent designers — view only', url: 'https://www.google.com/search?tbm=shop&q=independent+custom+couture+robe+men', swatch: '#7a1f2b', look: { outfit: 'royal-robe', outfitColor: '#7a1f2b', outfitAccent: '#e8b64c', capeOn: true, cape: '#450a0a' } },
];

export function searchCatalog(term: string): CatalogItem[] {
  const t = term.trim().toLowerCase();
  if (!t) return BOT_LAB_CATALOG;
  return BOT_LAB_CATALOG.filter((i) =>
    `${i.name} ${i.category} ${i.source}`.toLowerCase().includes(t));
}
/** Official public search links for any typed term. */
export function catalogSearchLinks(term: string): Array<{ label: string; url: string }> {
  const t = term.trim() || 'gold crown armor wings';
  return [
    { label: 'Wikimedia Commons images', url: q(WMC, t) },
    { label: 'Met Open Access', url: q(MET, t) },
    { label: 'Smithsonian Open Access', url: q(SI, t) },
    { label: 'Brand shopping search (high/low/independent)', url: `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(t)}` },];
}
