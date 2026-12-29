# External 3D Models (Optional)

Place your GLB assets here:
- `moscow_city.glb`
- `apartment_bw.glb`

Then enable them in `public/assets-manifest.json`:
```json
{
  "enabled": true,
  "moscow_city": "public/models/moscow_city.glb",
  "apartment_bw": "public/models/apartment_bw.glb",
  "sky_sunset_hdr": "public/hdri/sky_sunset.hdr"
}
```
When `enabled` is `false`, `js/heroThree.js` renders clean moiré-free architectural geometry with zero external 404 requests.
