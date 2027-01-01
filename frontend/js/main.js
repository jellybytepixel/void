
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==========================================
// 1. SCENE
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02020a);


// ==========================================
// 2. CAMERA AND RENDERER
// ==========================================

const container = document.getElementById("universe");

const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(0, 12, 35);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(
    container.clientWidth,
    container.clientHeight
);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);


// ==========================================
// 3. CAMERA CONTROLS
// ==========================================

const controls = new OrbitControls(
    camera,
    renderer.domElement
);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 5;
controls.maxDistance = 100;


// ==========================================
// 4. LIGHTING
// ==========================================

scene.add(
    new THREE.AmbientLight(0xffffff, 0.4)
);

const sunLight = new THREE.PointLight(
    0xffffff,
    500,
    200
);

scene.add(sunLight);


// ==========================================
// 5. TEXTURE LOADER
// ==========================================

const textureLoader = new THREE.TextureLoader();

function loadTexture(filename) {

    const texture = textureLoader.load(
        `/assets/textures/${filename}`
    );

    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;
}


// ==========================================
// 6. SUN
// ==========================================

const sun = new THREE.Mesh(
    new THREE.SphereGeometry(3, 64, 64),
    new THREE.MeshBasicMaterial({
        map: loadTexture("sun.jpg")
    })
);

scene.add(sun);


// ==========================================
// 7. PLANETS
// ==========================================

const planets = [];

function createPlanet(name, size, distance, textureName, speed) {

    const geometry = new THREE.SphereGeometry(
        size,
        64,
        64
    );

    const material = new THREE.MeshStandardMaterial({
    map: loadTexture(textureName),
    roughness: 0.85,
    metalness: 0
});

// Add extra Earth surface details
if (name === "Earth") {

    material.normalMap = loadTexture("earth_normal.jpg");

    material.normalScale.set(0.5, 0.5);

    material.roughnessMap = loadTexture("earth_specular.jpg");

    material.emissive = new THREE.Color(0xffffff);

    material.emissiveMap = loadTexture("earth_night.jpg");

    material.emissiveIntensity = 1.5;

}

    const planet = new THREE.Mesh(geometry, material);

    scene.add(planet);

    planets.push({
        name,
        mesh: planet,
        distance,
        speed,
        angle: Math.random() * Math.PI * 2
    });

    // Orbital path

    const points = [];

    for (let i = 0; i <= 128; i++) {

        const angle = (i / 128) * Math.PI * 2;

        points.push(
            new THREE.Vector3(
                Math.cos(angle) * distance,
                0,
                Math.sin(angle) * distance
            )
        );
    }

    const orbitGeometry = new THREE.BufferGeometry()
        .setFromPoints(points);

    const orbitMaterial = new THREE.LineBasicMaterial({
        color: 0x444466,
        transparent: true,
        opacity: 0.5
    });

    scene.add(
        new THREE.Line(orbitGeometry, orbitMaterial)
    );
}


// ==========================================
// 8. CREATE ALL EIGHT PLANETS
// ==========================================

createPlanet("Mercury", 0.4, 5, "mercury.jpg", 1.5);
createPlanet("Venus", 0.7, 8, "venus.jpg", 1.1);
createPlanet("Earth", 0.8, 12, "earth.jpg", 0.8);
// ==========================================
// EARTH CLOUD LAYER
// ==========================================

const earth = planets.find(
    planet => planet.name === "Earth"
);

const cloudGeometry = new THREE.SphereGeometry(
    0.815,
    64,
    64
);

const cloudMaterial = new THREE.MeshStandardMaterial({
    map: loadTexture("earth_clouds.jpg"),
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    roughness: 1
});

const clouds = new THREE.Mesh(
    cloudGeometry,
    cloudMaterial
);

earth.mesh.add(clouds);
earth.clouds = clouds;
createPlanet("Mars", 0.6, 16, "mars.jpg", 0.6);
createPlanet("Jupiter", 1.8, 22, "jupiter.jpg", 0.35);

createPlanet("Saturn", 1.5, 28, "saturn.jpg", 0.25);
createPlanet("Uranus", 1.2, 34, "uranus.jpg", 0.18);
createPlanet("Neptune", 1.15, 40, "neptune.jpg", 0.12);


// ==========================================
// 9. SATURN'S RINGS
// ==========================================

const saturn = planets.find(
    planet => planet.name === "Saturn"
);

const ringGeometry = new THREE.RingGeometry(
    2,
    3,
    128
);

const ringMaterial = new THREE.MeshStandardMaterial({
    color: 0xcbb88a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
});

const saturnRing = new THREE.Mesh(
    ringGeometry,
    ringMaterial
);

saturnRing.rotation.x = Math.PI / 2;
saturn.mesh.add(saturnRing);


 



 // ==========================================
 // REALISTIC ASTEROID BELT V2
 // ==========================================

const asteroidBelt = new THREE.Group();
scene.add(asteroidBelt);

// Create smoother, irregular asteroid shapes
function createAsteroidGeometry() {

    const geometry = new THREE.IcosahedronGeometry(0.5, 2);
    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {

        const x = positions.getX(i);
        const y = positions.getY(i);
        const z = positions.getZ(i);

        // Gentle deformation instead of extreme spikes
        const noise =
            1 +
            0.12 * Math.sin(x * 8 + y * 4) +
            0.08 * Math.cos(z * 7 + x * 3);

        positions.setXYZ(
            i,
            x * noise,
            y * noise,
            z * noise
        );
    }

    geometry.computeVertexNormals();

    return geometry;
}


// Asteroid material
const asteroidMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1,
    metalness: 0,
    flatShading: false
});


// Create asteroid geometry variations
const asteroidGeometries = [
    createAsteroidGeometry(),
    createAsteroidGeometry(),
    createAsteroidGeometry()
];


// Create three separate batches
const asteroidCount = 1000;
const dummy = new THREE.Object3D();

const asteroidColors = [
    0x81766b,
    0x625c56,
    0x948778,
    0x76665a,
    0xaaa099
];

for (let type = 0; type < 3; type++) {

    const asteroids = new THREE.InstancedMesh(
        asteroidGeometries[type],
        asteroidMaterial,
        asteroidCount
    );

    for (let i = 0; i < asteroidCount; i++) {

        const angle = Math.random() * Math.PI * 2;

        // Wider asteroid belt
        const radius = 16.5 + Math.random() * 4;

        // Thin vertical distribution
        const height = (Math.random() - 0.5) * 0.5;

        dummy.position.set(
            Math.cos(angle) * radius,
            height,
            Math.sin(angle) * radius
        );

        // Much smaller asteroids
        const scale = 0.08 + Math.random() * 0.18;

        dummy.scale.set(
            scale * (0.8 + Math.random() * 0.5),
            scale * (0.7 + Math.random() * 0.5),
            scale * (0.8 + Math.random() * 0.5)
        );

        dummy.rotation.set(
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2,
            Math.random() * Math.PI * 2
        );

        dummy.updateMatrix();

        asteroids.setMatrixAt(i, dummy.matrix);

        const color = new THREE.Color(
            asteroidColors[
                Math.floor(Math.random() * asteroidColors.length)
            ]
        );

        asteroids.setColorAt(i, color);
    }

    asteroids.instanceMatrix.needsUpdate = true;

    if (asteroids.instanceColor) {
        asteroids.instanceColor.needsUpdate = true;
    }

    asteroidBelt.add(asteroids);
}


// ==========================================
// 11. STARFIELD
// ==========================================

const starGeometry = new THREE.BufferGeometry();

const starPositions = [];

for (let i = 0; i < 3000; i++) {

    starPositions.push(
        (Math.random() - 0.5) * 300,
        (Math.random() - 0.5) * 300,
        (Math.random() - 0.5) * 300
    );
}

starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.15
});

const stars = new THREE.Points(
    starGeometry,
    starMaterial
);

scene.add(stars);


// ==========================================
// 12. ANIMATION
// ==========================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    sun.rotation.y += delta * 0.1;

    planets.forEach((planet) => {
        if (planet.name === "Earth" && planet.clouds) {
    planet.clouds.rotation.y += delta * 0.36;
}

        planet.angle += delta * planet.speed * 0.3;

        planet.mesh.position.x =
            Math.cos(planet.angle) * planet.distance;

        planet.mesh.position.z =
            Math.sin(planet.angle) * planet.distance;

        planet.mesh.rotation.y += delta * 0.3;
    });

    // Slowly rotate asteroid belt
    asteroidBelt.rotation.y += delta * 0.025;

    stars.rotation.y += delta * 0.005;

    controls.update();

    renderer.render(scene, camera);
}

animate();


// ==========================================
// 13. RESPONSIVE WINDOW
// ==========================================

window.addEventListener("resize", () => {

    const width = container.clientWidth;
    const height = container.clientHeight;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
});
// ==========================================
// EARTH ATMOSPHERE
// ==========================================

const atmosphereGeometry = new THREE.SphereGeometry(
    0.86,
    64,
    64
);

const atmosphereMaterial = new THREE.ShaderMaterial({

    vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;

        void main() {
            vNormal = normalize(normalMatrix * normal);

            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

            vViewPosition = -mvPosition.xyz;

            gl_Position = projectionMatrix * mvPosition;
        }
    `,

    fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;

        void main() {

            vec3 viewDirection = normalize(vViewPosition);

            float intensity = pow(
                0.75 - dot(vNormal, viewDirection),
                3.0
            );

            gl_FragColor = vec4(
                0.15,
                0.45,
                1.0,
                intensity * 0.65
            );
        }
    `,

    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false
});

const atmosphere = new THREE.Mesh(
    atmosphereGeometry,
    atmosphereMaterial
);

earth.mesh.add(atmosphere);
