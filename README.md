# Oya Al Sabaq shipping app: clickable demo

A demo of a customer shipping app for Oya Al Sabaq, in Arabic (default) and English. It exists so the company can try the idea before the real app is built.

Open `index.html` in a browser. There is nothing to install or build.

## What works

| Screen | What it does | Where the idea comes from |
| --- | --- | --- |
| Tracking | Map, stages and expected date | Darb Assabil |
| New shipment | Three steps, live price, tracking number | Darb Assabil |
| Ship-to addresses | Warehouse addresses with the customer's number | Darb Assabil |
| Wallet | Balance, payments, activity | Darb Assabil |
| Buy for me | Request a purchase from a product link | Adapted: Darb Assabil lists stores to browse |
| Branches | List of branches | Darb Assabil |
| Price calculator | Sea, air and land prices | Oya's website has "Request Instant Quote" |
| Land freight | Egypt and Tunisia routes | Oya's website lists land freight; the routes are a guess |

## What is not real

Rates, transit times, addresses, branches, customers and shipments in `js/data.js` are samples. There is no server, sign-in or payment. Changes are kept only in the visitor's own browser.

The logo was traced from a screenshot of the website. Replace `assets/logo-white.svg` and `assets/logo.svg` with the original files.

## Files

- `js/data.js`: all sample data and rates
- `js/app.js`: screens and actions
- `js/art.js`: icons, port scene, route map
- `js/land.js`: coastlines from Natural Earth (public domain)
- `css/app.css`: colours and layout
