# Real store ordering + for-sale map + place earnings (Dec 19, 2026)

- Free Roam health 939299e integrated onto design head b582cdb (cherry-pick clean).
- Real stores on map: enter Walmart/Target/Amazon/CVS/Walgreens/Kroger/Instacart/DoorDash/Uber Eats/Grubhub, official store + delivery links, cart prepare-only persisted `mti6_store_cart_v1`, owner approves/pays on official site, delivery status NOT_CONNECTED, total NO_DATA never $0, CAN_EXECUTE=false.
- Houses for sale (Zillow/Realtor.com/Redfin) + businesses for sale (LoopNet/BizBuySell/BizQuest): official public-listing links, map pins NO_DATA until recorded public evidence, nothing invented.
- Earnings show in a store/business/place ONLY if earning in that field (recorded PAPER/VERIFIED in `mti6_place_earnings_v1`); else no earnings panel at all. Wired stores, businesses, finance places, for-sale.
- Screens stay 25. Tests: store-ordering 25/25, freeroam-health 15/15.
- Money ways line under every building/place (stores, finance, businesses, for-sale, shops, marketplace).
- Marketplace buy/sell/rent-out/rent: houses, businesses, vehicles, equipment, electronics, furniture, clothes, boats/planes; official links, drafts PREPARED persisted, owner approves.
