---
title: Services & routing
description: Enable and configure optional services (routing engines, Overpass, street photos) in the admin area.
---

The user edition ships several **optional services** that you enable individually
in the admin area under **“Services/Integrations”**. They are off by default;
only what you enable shows up in the editor. They all draw on free sources of the
**OpenStreetMap ecosystem** (OpenStreetMap, Wikipedia, Panoramax, etc.) — a great,
community-maintained resource that thrives on participation and self-hosting.
Running your **own instance** (OSRM, Overpass, vector tiles …) is usually the most
reliable and fairest option and takes load off the public demo servers.

:::danger[Licenses & fair use — no warranty]
All license, attribution and fair-use information in this documentation **and** in
the admin area is only **non-binding guidance without any warranty**. It may be
incomplete or outdated, and providers’ terms can change at any time. **As the
operator you are solely responsible** for checking the current terms of use,
licenses and fair-use/rate limits of each source **yourself** before using it —
including whether embedding into exported files (GeoJSON/GPX/HTML/ZIP) is permitted
for your scenario. Tourlocate accepts **no liability** for this.
:::

## Routing (road route)

The **“Route”** connection type computes a real route via a routing engine. The
default is the **FOSSGIS OSRM demo** (key-less) — routing works out of the box
without any configuration.

Under **“Routing (road route)”** you can switch the engine:

- **Own OSRM server** — base URL e.g. `https://host/routed-{profile}/route/v1`
  (`{profile}` is replaced by `car`/`bike`/`foot`).
- **GraphHopper** — base URL before `/route` (e.g. `https://graphhopper.com/api/1`)
  + API key.
- **Valhalla** — base URL before `/route`.
- **No routing** — hides the “Route” option.

:::tip[Protect the GraphHopper key]
Enable **“Use the server proxy for the key”**. GraphHopper then runs through
`app/api/route.php` and the key stays **server-side** — it is not in the editor
source. Without the proxy, a key entered here would be visible in the browser.
:::

Check each engine’s **license / fair use** yourself. The FOSSGIS demo and
GraphHopper’s free tier are rate-limited.

### Setting up GraphHopper (step by step)

After creating a [GraphHopper account](https://www.graphhopper.com/) you’ll find
the API key in the GraphHopper dashboard. In the Tourlocate admin area under
**“Services/Integrations” → “Routing (road route)”**:

1. Switch **Engine** from “Default (FOSSGIS OSRM demo)” to **“GraphHopper”**.
2. Enter the **Base URL**: `https://graphhopper.com/api/1`
   (the base **before** `/route`, without a trailing `/route`).
3. Paste the **API key** from your GraphHopper dashboard.
4. Tick **“Use the server proxy for the key”** (recommended — see above).
5. **Save**. In the editor, build a tour with the **“Route”** connection mode;
   after saving, **hard-reload** the browser (Ctrl/Cmd + Shift + R) so the new
   configuration is loaded.

![Admin area: routing set to GraphHopper — engine “GraphHopper”, base URL https://graphhopper.com/api/1, API key and the server proxy enabled.](../../../../assets/graphhopper-admin.png)

:::danger[Common mistake: engine left on “Default”]
Entering just the URL and key is **not** enough. As long as the **engine** is set
to “Default (FOSSGIS OSRM demo)”, the app keeps routing through **OSRM** and
ignores your GraphHopper settings — the GraphHopper dashboard then shows
**0 requests/credits**. Set the **engine** to “GraphHopper” first.
:::

You can check whether it works in the GraphHopper dashboard under
**Analytics/Usage**: after a few route calculations the request count goes up.
(**Each request** counts — depending on the batch size, one request covers
several segments, see below.)

## Segment-wise routing & batching (automatic)

Nothing to configure here — it runs in the background. The route is computed
**per segment** (stop to stop), cached, and queried in **batches**:

- When you move or add a stop, only the **adjacent segments** are recomputed —
  not the whole tour.
- Several consecutive, not-yet-stored segments are **bundled into a single
  multi-waypoint request**, and the response is split back per segment. So the
  **first full calculation costs only a fraction of the requests** (instead of one
  per segment), while editing stays cheap.
- In proxy mode the server caches successful responses (`route_cache`, 30 days)
  **across users** → fewer API calls.
- The editor stores the route geometry with the presentation: reopening it
  re-routes nothing (as long as engine/profile stay the same).

### Batch size (bundling requests)

How many segments go into **one** request is controlled by **“Max. waypoints per
routing request”**. **Empty = automatic** per engine (GraphHopper free **5**,
your own OSRM/Valhalla much more).

- **Higher** = fewer requests = less load/credits — ideal when the tour is barely
  edited anymore.
- But one failed block then affects **more segments at once**.
- **GraphHopper free allows at most 5 waypoints** — don’t enter anything higher
  there (own instances tolerate more).

Editing stays cheap either way: thanks to the per-segment split, even with a large
batch size only **changed** segments are re-routed.

### Behavior on error / exhausted quota

If the engine rejects a segment (e.g. daily quota used up, a brief rate limit),
**“Behavior on error / exhausted quota”** controls what happens:

- **Straight line (default):** the affected segments are drawn **straight** —
  transparent, and **no other service is used unasked**. Already computed segments
  keep their real route; after the quota resets, normal routing resumes
  automatically. A short note appears in the route display.
- **Fallback engine:** the affected segments are tried via the **fallback engine**
  configured under **“Hybrid routing”** (typically FOSSGIS-OSRM, key-less). That
  keeps a real road route even when the primary engine’s quota is exhausted.

:::note
“Straight line” is deliberately the default: it is the most honest behavior and
consumes no third-party quota. “Fallback engine” is opt-in — check the fallback
engine’s fair-use terms yourself.
:::

## Hybrid routing (region + fallback)

If you run **your own routing server for one region only** (e.g. a province),
you can combine it with a **global fallback engine**. Under **“Hybrid routing
(region + fallback)”**:

1. Enter the **coverage** as a bounding box (north/south/east/west). A route
   segment uses the primary engine (chosen above) only if **both ends are
   inside** it; all other segments go to the fallback engine. All four fields
   empty = **no** hybrid.
2. Choose the **fallback engine** (default FOSSGIS OSRM, own OSRM, GraphHopper
   or Valhalla) + URL/key if needed.

:::note
The fallback runs **without** the server proxy — a GraphHopper fallback key would
be visible in the editor source. The usual (and recommended) fallback is the
**FOSSGIS OSRM default** (key-less, worldwide).
:::

## Search (geocoder)

The search box (top left) finds addresses and places. The search engine is
selectable under **“Services/Integrations” → “Search (geocoder)”**:

- **Nominatim** (default): precise address and place search; results appear once
  you press **Enter**.
- **Photon** (Komoot): built for **type-ahead** — suggestions appear **while you
  type**, typo-tolerant and smooth (the way osmapp does it). Pleasant for quick
  address search with street and house number.

Both are key-less. **Leave empty** = public instance
(`nominatim.openstreetmap.org` or `photon.komoot.io`); for your own instance enter
the base URL (for Photon **without** a trailing `/api`).

:::caution[Fair use]
The public endpoints have usage limits. For heavy use run your **own instance**.
Check license / terms yourself — no warranty.
:::

## Nearby places (Overpass)

Overpass queries the **OpenStreetMap database** and finds places/objects by
category or a free **OSM tag** (museums, viewpoints, defibrillators …) that can be
added as stops. Enable it under **“Nearby places (OSM)”** and optionally enter an
**endpoint**.

Two entry points in the editor (both only when Overpass is enabled):

- The **📍 “Discover nearby places”** button (top right on the map): pick a
  category (or your own tag) → matches in the current view.
- The **search box**: type a category term (“defibrillator”, “café” …) and a
  category entry “— in view” appears alongside the addresses.

Results appear **both as a list and as clickable markers on the map** (list and
map are linked) — so you can see *where* they are and pick the ones you want for
the tour. **Unnamed** objects are found too: defibrillators, benches, drinking
water etc. rarely have a `name` tag in OSM — they get the category name plus a
detail (e.g. operator or address) instead of being dropped as before. **“More
info”** on a result opens a detail panel with further details (opening hours,
contact, photo/short text from Wikipedia/Wikidata …) — the same panel also opens
when you click an object on the **“OSM interactive”** base map.

:::caution[Own endpoint recommended]
The public instance `overpass-api.de` is often overloaded (error
“unavailable”/502). For reliable operation, set up your own Overpass server
(e.g. Docker image `wiktorn/overpass-api` with a regional OSM extract) and enter
its URL here. The endpoint must allow **CORS** (the query runs directly from the
browser).
:::

:::note[Automatic failover (EU)]
Tourlocate queries the instances **in order**: your endpoint first (if set), then
built-in public **EU instances** (`overpass-api.de` and `overpass.private.coffee`
— both key-less, with worldwide data). If one is overloaded (429/5xx) or
unreachable, the next is tried automatically. “Overpass unavailable” therefore
rarely happens — but your **own** server remains the fastest option and sits first
in the chain.
:::

## Street photos & Wikipedia

- **Panoramax** (key-less, CC-BY-SA) and optionally **Mapillary** (token
  required, live display only) provide switchable map layers with camera
  markers. Enable under “Street photos”.
- **Wikipedia/Commons nearby** is key-less and always available — find
  articles/photos in the POI dialog and add them as a link or image (with
  source/license credit).

Which optional **base maps** (topo, satellite) the editor offers is also set in
the “Services/Integrations” section.
