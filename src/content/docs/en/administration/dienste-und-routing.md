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
(With segment-wise routing, **each** leg counts as one request.)

## Segment-wise routing (automatic)

Nothing to configure here — it runs in the background: the route is computed
**per segment** (stop to stop) and cached. Benefits:

- When you move or add a stop, only the **adjacent segments** are recomputed —
  not the whole tour.
- GraphHopper’s free-tier **5-waypoint limit** no longer matters (each request
  has only two waypoints).
- In proxy mode the server caches successful responses (`route_cache`, 30 days)
  **across users** → fewer API calls.
- The editor stores the route geometry with the presentation: reopening it
  re-routes nothing (as long as engine/profile stay the same).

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

## Nearby places (Overpass)

Overpass queries the **OpenStreetMap database** and finds places/objects by
category or tag (museums, viewpoints, defibrillators …) that can be added as
stops. Enable it under **“Nearby places (OSM)”** and optionally enter an
**endpoint**.

:::caution[Own endpoint recommended]
The public instance `overpass-api.de` is often overloaded (error
“unavailable”/502). For reliable operation, set up your own Overpass server
(e.g. Docker image `wiktorn/overpass-api` with a regional OSM extract) and enter
its URL here. The endpoint must allow **CORS** (the query runs directly from the
browser).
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
