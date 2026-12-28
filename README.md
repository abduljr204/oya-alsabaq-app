# Oya Al Sabaq shipping app: clickable demo

A demo of a customer app for Oya Al Sabaq, for shipping between cities inside Libya, in Arabic (default) and English. It exists so the company can try the idea before the real app is built.

Open `index.html` in a browser. There is nothing to install or build.

## What works

| Screen | What it does | Where the idea comes from |
| --- | --- | --- |
| Tracking | Map, stages and expected date | Darb Assabil |
| New shipment | Three steps, live price, tracking number | Darb Assabil |
| Courier pickup | Collect from the sender's door | Confirmed by the company |
| Payment | Cash only, from the sender or the recipient | Cash only is confirmed; who pays is assumed |
| Product money | The sender can have the product price collected on delivery; the office passes it on | Confirmed as an option; how the sender gets the money is assumed |
| Label and scanning | The office prints a label with a real QR code of the shipment number. Couriers scan before they take or deliver a parcel, and a wrong parcel is refused | Asked for by Abdul |
| Proof of delivery | The recipient's four-digit code, or a photo by the courier, or an ID check at the office | Asked for by Abdul; the ID check is assumed |
| Offices | 17 offices, in the same places as Darb Assabil's (sabil.ly/branches, read 2026-12-28) | Asked for by Abdul; addresses and hours still to be confirmed |
| Prices | One price per delivery area, searchable by town | The company's price leaflet |

The delivery rules follow Darb Assabil's public website (sabil.ly): 24 hours in one city, two to three days to others and up to four to far ones; three attempts, then the parcel goes back; returns collected within a week; partial delivery; a delivery pin; banned items; problem reports. Oya Al Sabaq still has to confirm them. Left out: the wallet (cash only for now), international shipping, storage for shops and the API.

Light and dark mode follow the device until someone uses the button beside the language.

## Four users

The switch at the top (beside the phone on a computer) shows the app as each user. All four share the same shipments, so a step taken by one shows for the others. Add `#customer`, `#courier`, `#office` or `#manager` to the address to open one directly.

| User | What they can do |
| --- | --- |
| Customer | Everything in the table above, for their own shipments |
| Courier | Today's pickups and deliveries, cash to collect, failed attempts, cash hand-in |
| Office staff | Receive and weigh, print labels, load the truck, record arrivals, hand over, cash in the office |
| Manager | Network map, figures, late shipments, all shipments, offices, prices |

There are no accounts or permissions in the demo. The real app needs a sign-in for each user.

## What is not real

Delivery areas, prices and the parcel limits (40 cm a side, 5 kg) are real. Transit times and delivery rules are borrowed. Seven places are not on the leaflet. Tajoura, Janzour, Al Sarraj and Sidi Slim (15 LYD), Al Riyayna (35) and Nalut (50) come from the page of a shop that ships with Darb Assabil; Hay Al-Andalus has the Tripoli price. That shop's page also shows 30 for Gharyan and Msallata (25 on the leaflet) and 60 for Traghen, Murzuq and Ghat (45, 45 and 50); the demo keeps the leaflet. Which office serves which town is assumed. Customers and shipments in `js/data.js` are samples. Between two towns outside Tripoli the demo charges the dearer town's price, which is assumed. Scanning is a tap on a label, not the camera. The delivery code is worked out from the shipment number and shown on screen; the real app must make a random one and send it to the recipient. Photos stay in the visitor's browser. There is no server or sign-in. Changes are kept only in the visitor's own browser.

The logo was traced from a screenshot of the website. Replace `assets/logo-white.svg` and `assets/logo.svg` with the original files.

## Files

- `js/data.js`: delivery areas and prices, sample data, roads
- `js/app.js`: screens and actions
- `js/staff.js`: courier, office and manager screens, and the switch
- `js/proof.js`: labels, scanning and proof of delivery
- `js/art.js`: icons, road scene, route map
- `js/land.js`: coastlines from Natural Earth (public domain)
- `css/app.css`: colours and layout
