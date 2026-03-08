// create a empty map with view centered on a
// specific location (latitude, longitude) and zoom level
const cityBoundary = turf.polygon([[
    [77.45,12.85],
    [77.75,12.85],
    [77.75,13.10],
    [77.45,13.10],
    [77.45,12.85]
]]);
const map = L.map('map').setView([12.9716, 77.5946], 15);

// (map graphics)
// imports location data tiles from OpenStreetMap and adds them to the empty map
L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    attribution: '© OpenStreetMap'
  }
).addTo(map);

let seedpoints = []
let del;
let voronoiLayer; // global variable to hold the Voronoi layer

function isPointInsideCity(lat, lon){
    let point = turf.point([lon, lat]); // GeoJSON uses [lng, lat]
    return turf.booleanPointInPolygon(point, cityBoundary);
}

function LatLngToPixel(latLng) {
//  convert latLng to pixel coordinates using Leaflet's projection
    return latLng.map(p=>{
    // get the pixel coordinates for each latLng point
        let pt = map.latLngToContainerPoint(p);
        return [pt.x, pt.y];
    });
}

function computeVoronoi(){
    // initialize the Delaunay triangulation with the pixel coordinates of the seed points
    if(seedpoints.length < 2) return;

    if(voronoiLayer){
        map.removeLayer(voronoiLayer);
    }
    
    const delaunay = d3.Delaunay.from(LatLngToPixel(seedpoints));

    // Voronoi tile for map dimensions with polygons 
    // clipped to the map boundaries
    const size = map.getSize();
    const voronoi = delaunay.voronoi([
        0,
        0,
        size.x, //clips to the entire map width
        size.y //clips to the entire map height
    ]);
    let geoJSONfeatures = [];

    // convert Voronoi cell polygons from pixel coordinates
    //  back to latLng and create GeoJSON features
    for (let poly of voronoi.cellPolygons()) {
        let coords = [];
        for (let p of poly) {
            let latlng = map.containerPointToLatLng([p[0], p[1]]);
            coords.push([latlng.lng, latlng.lat]);
        }
        coords.push(coords[0]);
        let cell = turf.polygon([coords]);
        let clipped = turf.intersect(cell, cityBoundary);
        if(clipped){
            geoJSONfeatures.push(clipped);
        }
    }

    const geojson = {
        type: "FeatureCollection",
        features: geoJSONfeatures
    };

    voronoiLayer = L.geoJSON(geojson, {
    style: {
        color: "blue",
        weight: 1,
        fillOpacity: 0.25
    }
    }).addTo(map);
}

function setup(){
    L.geoJSON(cityBoundary, {
    style: {
        color: "red",
        weight: 1,
        fillOpacity: 0
    }
    }).addTo(map);
    map.on("moveend", computeVoronoi);
    // map.on("zoomend", computeVoronoi);
    map.on("click", function(e){
        let latlng = [e.latlng.lat, e.latlng.lng];
        if(!isPointInsideCity(e.latlng.lat, e.latlng.lng)){
            alert("Point is outside the city boundary!");
            return;
        }
        seedpoints.push(latlng);
        L.marker(latlng).addTo(map);
        computeVoronoi();
    });

    document.getElementById("addLocation").onclick = async function(){
        let query = document.getElementById("locationInput").value;
        let url = `https://nominatim.openstreetmap.org/search?format=json&q=${query}`;
        let response = await fetch(url);
        let data = await response.json();
        if(data.length === 0){
            alert("Location not found");
            return;
        }
        let lat = parseFloat(data[0].lat);
        let lon = parseFloat(data[0].lon);
        let point = [lat, lon];
        if(!isPointInsideCity(lat, lon)){
            alert("Point is outside the city boundary!");
            return;
        }
        seedpoints.push(point);
        L.marker(point).addTo(map);
        map.setView(point, 13);
        computeVoronoi();
    }
}

setup()