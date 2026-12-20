import React from 'react';
import {moneyWaysFor} from '../place-money';
// Money ways under the place name, every building/place.
export function PlaceMoneyLine({place}:{place:string}){
 return <span style={{display:'block',fontSize:12,color:'#32D74B',fontWeight:600}}>
  💰 Money here: {moneyWaysFor(place).join(' · ')}</span>;}
