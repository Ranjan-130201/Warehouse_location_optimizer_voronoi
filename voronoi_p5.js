// const { version } = require("react");
let seedpoints = []
let del;

function setup(){
    createCanvas(windowWidth,windowHeight);
    for(let i = 0; i<10; i++){
        seedpoints[i] = createVector(random(width),random(height))
    }
    // del = new d3.Delaunay(seedpoints)
    del = convertPoints(seedpoints)
}

function convertPoints(points){
    let parray=[];
    for (v of points){
        parray.push([v.x, v.y])
    }
    return d3.Delaunay.from(parray)
}

function draw(){
    background(255);
    strokeWeight(4);
    for(let v of seedpoints){
        point(v.x,v.y);
    }
    let voronoi = del.voronoi([0,0,width,height]);
    let polygon = voronoi.cellPolygons();
    strokeWeight(1)
    noFill();
    for(let poly of polygon){
        beginShape();
        for(let p of poly){
            vertex(p[0], p[1]);
        }
        endShape(CLOSE);
    }
} 