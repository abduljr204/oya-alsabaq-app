# Oya Al Sabaq shipping app: clickable demo

A demo of a customer app for Oya Al Sabaq, for shipping between cities inside Libya, in Arabic (default) and English. It exists so the company can try the idea before the real app is built.

Open `index.html` in a browser. There is nothing to install or build.

## What works

| Screen | What it does | Where the idea comes from |
| --- | --- | --- |
| Tracking | Map, stages and expected date | Darb Assabil |
| New shipment | Three steps, live price, tracking number | Darb Assabil |
| Courier pickup | Collect from the sender's door, for a fee | Assumed for local delivery |
| Wallet | Balance, payments, activity | Darb Assabil |
| Branches | List of branches | Darb Assabil |
| Price calculator | Standard and express prices in Libyan dinars | Oya's website has "Request Instant Quote" |

## What is not real

Rates, transit times, cities served, branches, customers and shipments in `js/data.js` are samples. There is no server, sign-in or payment. Changes are kept only in the visitor's own browser.

The logo was traced from a screenshot of the website. Replace `assets/logo-white.svg` and `assets/logo.svg` with the original files.

## Files

- `js/data.js`: all sample data, rates, cities and roads
- `js/app.js`: screens and actions
- `js/art.js`: icons, road scene, route map
- `js/land.js`: coastlines from Natural Earth (public domain)
- `css/app.css`: colours and layout
