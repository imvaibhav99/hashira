const fs = require('fs');

// Read file name from command line
const fileName = process.argv[2];
if (!fileName) {
    console.error("Usage: node polynomial.js <input.json>");
    process.exit(1);
}

// Parse JSON input
const inputData = JSON.parse(fs.readFileSync(fileName, 'utf-8'));
const numberOfPoints = inputData.keys.n;
const minPointsNeeded = inputData.keys.k;

let points = [];

// Decode values into points
for (let key in inputData) {
    if (key !== "keys") {
        let xVal = BigInt(key); 
        let baseVal = parseInt(inputData[key].base);
        let valueStr = inputData[key].value;
        let yVal = BigInt(parseInt(valueStr, baseVal));
        points.push({ x: xVal, y: yVal });
    }
}

console.log("Decoded Points (x, y):");
points.forEach(point => console.log(`(${point.x}, ${point.y})`));

// Use first 3 points for quadratic interpolation
let [point1, point2, point3] = points;

// Solve coefficients a, b, c using interpolation
function interpolateQuadratic(pt1, pt2, pt3) {
    let [x1, y1] = [pt1.x, pt1.y];
    let [x2, y2] = [pt2.x, pt2.y];
    let [x3, y3] = [pt3.x, pt3.y];

    let denom = (x1 - x2) * (x1 - x3) * (x2 - x3);

    let a = ((y1 * (x2 - x3)) + (y2 * (x3 - x1)) + (y3 * (x1 - x2))) / denom;
    let b = ((y1 * (x3 ** 2n - x2 ** 2n)) + (y2 * (x1 ** 2n - x3 ** 2n)) + (y3 * (x2 ** 2n - x1 ** 2n))) / denom;
    let c = ((y1 * (x2 * x3 * (x2 - x3))) + (y2 * (x3 * x1 * (x3 - x1))) + (y3 * (x1 * x2 * (x1 - x2)))) / denom;

    return { a, b, c };
}

let { a, b, c } = interpolateQuadratic(point1, point2, point3);

console.log(`\nSecret Constant c = ${c.toString()}`);
