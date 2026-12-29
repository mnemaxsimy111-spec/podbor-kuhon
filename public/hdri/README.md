# External HDRI Environment (Optional)

Place `sky_sunset.hdr` here and enable it in `public/assets-manifest.json`.
`js/heroThree.js` loads it with `THREE.RGBELoader` + `THREE.PMREMGenerator.fromEquirectangular`.
