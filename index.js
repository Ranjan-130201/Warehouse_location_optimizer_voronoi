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
        parray.push(v.x, v.y)
    }
    console.log(parray)
    return new d3.Delaunay(parray)
}

function draw(){
    background(255);
    for(let v of seedpoints){
        // stroke(0);
        strokeWeight(4);
        point(v.x,v.y);
    }
    noFill();
    strokeWeight(1)
    // let {points, triangles} = del;
    // for (let i = 0; i< triangles.length;i+=3){
    //     let seedA=2*del.triangles[i];
    //     let seedB=2*del.triangles[i+1];
    //     let seedC=2*del.triangles[i+2];
    //     triangle(points[seedA],points[seedA+1],
    //         points[seedB],points[seedB+1],
    //         points[seedC],points[seedC+1]);
    // }

    let voronoi = del.voronoi([0,0,width,height]);
    let polygon = voronoi.cellPolygons();
    for(let poly of polygon){
        beginShape();
        for(let i = 0; i< poly.length; i++){
            vertex(poly[i][0], poly[i][1]);
        }
        endShape(CLOSE);
    }
} 