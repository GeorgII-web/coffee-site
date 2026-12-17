"""Generates world.svg: a dotted world map (land dots on a 2.5 degree grid) for the Origins section.

Run once; the result is committed, the build only copies it.
Input: Natural Earth 110m land outlines (public domain), e.g.
https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson
Usage: python3 scripts/world-map.py <ne_110m_land.geojson>

Projection: equirectangular, longitude -180..180, latitude 80..-58 (no Antarctica), 2 units per degree.
scripts/build.mjs places the farm pins with the same bounds (MAP in build.mjs).
"""
import json
import sys

NORTH, SOUTH, STEP, SCALE = 80, -58, 2.5, 2


def inside(x, y, ring):
    hit = False
    for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            hit = not hit
    return hit


def polygons(geometry):
    if geometry['type'] == 'Polygon':
        return [geometry['coordinates']]
    return geometry['coordinates']


land = [p for f in json.load(open(sys.argv[1]))['features'] for p in polygons(f['geometry'])]
dots = []
lat = NORTH - STEP / 2
while lat > SOUTH:
    lon = -180 + STEP / 2
    while lon < 180:
        if any(inside(lon, lat, p[0]) and not any(inside(lon, lat, h) for h in p[1:]) for p in land):
            dots.append(f'M{(lon + 180) * SCALE:g} {(NORTH - lat) * SCALE:g}h0')
        lon += STEP
    lat -= STEP

w, h = 360 * SCALE, (NORTH - SOUTH) * SCALE
with open('world.svg', 'w') as out:
    out.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">'
              f'<path d="{"".join(dots)}" stroke="#000" stroke-width="2.6" stroke-linecap="round"/></svg>\n')
print(f'world.svg: {len(dots)} dots')
