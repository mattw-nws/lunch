# LUNCH: Local Unit Normalized Composite Hydrograph

LUNCH is a browser-based tool for exploring modeled streamflow across a
geographic area. It overlays hydrographs for a sample of river reaches or
gage locations on one plot, alongside a map representation of the selected 
features.

In order to make the flows of diversely sized streams across a wide area
somewhat comparable, Unit Discharge (absolute flow divided by the total 
upstream drainage area) is used as the default metric. This "spaghetti plot"
rendering should help to visualize timing of an event over an area, and to
an extent the magnitude of the event across a range of applicable stream 
reaches. Alternatively, the absolute streamflow can be visualized in the
plot instead.

Sampling can be limited to gage-associated reaches; this does not
display observed gage measurements, rather modeled flow for the reaches
associated with those gage locations.

The [GitHub Pages demo](https://mattw-nws.github.io/lunch/) uses static example
data from the companion [lunch-data repository](https://github.com/mattw-nws/lunch-data).
The example model runs are snapshots, not a live forecast feed.

## Exploring a hydrograph

1. Pan and zoom the map to the area of interest.
2. Select **Reaches** or **Gages**, choose a model dataset, and set **Max
   Features**. For reaches, use the stream-order slider to limit the orders
   included; the slider does not apply to gages. (**None** can be selected to
   reduce clutter when finding a location on the map, but won't select any 
   locations).
3. Click **Load**. LUNCH randomly samples up to the requested number of
   eligible features in the current map extent and overlays their time series.
   Click **Load** again after changing the extent or selection to draw a new
   sample. The progress bar shows how many features have been loaded.
4. Choose **Discharge** (cubic feet per second) or **Unit Discharge** (cubic
   feet per second per square mile), and a linear or logarithmic vertical axis.
   Unit discharge is model discharge divided by the feature's total drainage
   area. These controls update the existing plot; changing the model loads the
   new model's values for the existing selection.

Reaches in the current selection are highlighted on the map. Hover over a 
plotted line to highlight it on the map and show its flow, unit flow, stream 
order, and drainage area. The Plotly's graph enables further interaction such
as drag-to-zoom, pan, and PNG export.

Geographic data is stored in a PMTiles file for fast, efficient, tiled
rendering. Depending on the data file used, tiles can omit smaller reaches
at low zoom levels, so zoom in to explore more of the network--if a reach
is not shown at a specific zoom level (usually limited to higher stream
orders when zoomed out), it will not be considered for sampling in the
plot, so be aware of this impact zoom may have on what data is plotted.

### Links to a view

The URL fragment can contain URL-encoded JSON to set an initial view or update
one when the fragment changes. Supported fields are `bbox` (longitude/latitude
in `[west, south, east, north]` order), `model` (configuration key),
`feature_type` (`reaches`, `gages`, or `none`), `max_features`,
`stream_order` (`[min, max]`), `series` (`q` or `uq`), `ylog` (boolean or
`linear`/`log`), and `load` (set to `true` to load a plot).

For example, append the result of the following expression to the application
URL. The `sr` model key is present in the demo configuration.

```js
'#' + encodeURIComponent(JSON.stringify({
  bbox: [-99, 34, -97, 36],
  model: 'sr',
  feature_type: 'reaches',
  max_features: 25,
  stream_order: [3, 9],
  series: 'uq',
  ylog: false,
  load: true
}))
```

## Run locally

Use Node.js 20.19 or later in the 20.x series, or Node.js 22.12 or later, and
npm. From the repository root:

```sh
npm ci
```

If you do not already have local configuration files, copy the `*.json.sample` 
files into place and edit their URLs: 

```sh
cp config/lunch.json.sample config/lunch.json
cp config/model_defs.json.sample config/model_defs.json
npm run dev
```

(The examples in `config/*.json.gh` point to public demo data, which should 
also work from a local build.)

Open the URL printed by Vite. The local `config/*.json` files are ignored by
Git. Do not overwrite them if they already contain configuration you want to
keep.

## Data and configuration

LUNCH needs browser-accessible map and model data. The example configuration
shows the expected structure:

- [`config/lunch.json`](config/lunch.json) defines `data_sources.reaches`
  (a PMTiles vector archive with reach IDs and an `order` property), `gages`
  (GeoJSON with `feature_id` and `site_name` properties), and `totda` (a Zarr
  store containing `id` and `totda` arrays). The optional reaches
  `attributions` array is displayed on the map.
- [`config/model_defs.json`](config/model_defs.json) maps model keys to
  their display `name`, number of time `steps` to read, and Zarr `storeUrl`.
  The example includes `root`, `ref_time`, `feature_ids`, and `times` as
  `null`; these are populated internally as the model is loaded.

The model store must provide `feature_id`, `reference_time`, `time`, and
`streamflow` arrays. Times are interpreted as seconds since the Unix epoch;
streamflow is interpreted as cubic meters per second. Streamflow arrays are
read as `[time, feature_id]` or `[time, reference_time, feature_id]`. The
drainage-area store must align its `id` and `totda` arrays, with areas in
square kilometers. Reach IDs, gage `feature_id` values, model feature IDs, and
drainage-area IDs must refer to the same network.

Data URLs may be absolute or relative to the application page. The browser
must be able to access the files, including individual Zarr metadata and chunk
URLs; cross-origin hosts must permit CORS. The PMTiles host must support HTTP
byte-range requests. The basemap also requires access to OpenStreetMap tiles.

### Fetched or embedded configuration

The two configuration files can be supplied independently in either form:

- **Fetched at runtime:** leave `src/assets/lunch.json` and/or
  `src/assets/model_defs.json` as `{}`. The app fetches the corresponding file
  from `../config/`, resolved relative to the page URL. For example, a page at
  `https://example.org/lunch/` fetches `https://example.org/config/lunch.json`.
  Your web server must serve the files at those URLs; a build does not copy
  them there.
- **Embedded at build time:** copy the desired JSON into the corresponding
  `src/assets/` file before building. A nonempty embedded object takes
  precedence over its fetched counterpart. Rebuild to change an embedded 
  configuration. Embedding configuration does not embed the data: the browser 
  still fetches the configured map and Zarr resources.

## Build and host

After installing dependencies and choosing fetched or embedded configuration:

```sh
npm run build                         # standard build in dist/
npx vite build --mode singlefile       # single-file build in dist-singlefile/
```

The standard build uses relative asset paths and can be hosted under a
subdirectory. The single-file build inlines the application JavaScript and
CSS into `index.html`; data and any fetched configuration remain external.
Serve the output over HTTP(S), with the configuration and data URLs accessible
as described above.

## Dependencies

* Node.js v20+
* OpenLayers 10.x
* ol-pmtiles 2.x
* Plotly.js v3.7
* Zarrita v0.6.x
* nouislider
* Bootstrap 5.x
* Vite 8.x


## Contributing and license

Please report bugs and requests in the repository's issue tracker. See
[CONTRIBUTING](CONTRIBUTING.md), [TERMS](TERMS.md), and [LICENSE](LICENSE).
