// ================= SCENE =================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 20, 220);

// ================= CAMERA =================
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

// ================= RENDERER =================
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ================= LIGHT =================
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const sun = new THREE.DirectionalLight(0xffffff, 1);
sun.position.set(5, 10, 5);
scene.add(sun);

// ================= ROAD (INFINITE) =================
const ROAD_LIMIT = 8;
const roadMaterial = new THREE.MeshStandardMaterial({ color: 0x333333 });
const roads = [];

for (let i = 0; i < 3; i++) {
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(20, 150),
        roadMaterial
    );
    road.rotation.x = -Math.PI / 2;
    road.position.z = -i * 150;
    scene.add(road);
    roads.push(road);
}

// ================= CONTROLS =================
let keys = {};
let speed = 0;

document.addEventListener("keydown", e => keys[e.key.toLowerCase()] = true);
document.addEventListener("keyup", e => keys[e.key.toLowerCase()] = false);

// ================= HUD / HEALTH =================
let health = 3;
const hud = document.getElementById("hud");

// ================= MODELS =================
const loader = new THREE.GLTFLoader();
let car;
let enemies = [];

// -------- PLAYER CAR --------
loader.load("models/car.glb", gltf => {
    car = gltf.scene;
    car.scale.set(0.8, 0.8, 0.8);
    car.position.set(0, 0, 0);
    scene.add(car);
});

// -------- ENEMY CAR --------
function createEnemy() {
    if (!car) return;

    loader.load("models/enemy.glb", gltf => {
        const enemy = gltf.scene;
        enemy.scale.set(0.8, 0.8, 0.8);

        enemy.position.set(
            (Math.random() * 12) - 6,
            0,
            car.position.z - 120
        );

        enemy.userData.speed = 0.5 + Math.random() * 0.6;
        scene.add(enemy);
        enemies.push(enemy);
    });
}
setInterval(createEnemy, 1800);

// ================= GAME LOOP =================
function animate() {
    requestAnimationFrame(animate);
    if (!car) return;

    // ---- PLAYER MOVE ----
    if (keys.w) speed += 0.02;
    if (keys.s) speed -= 0.03;
    if (keys.a) car.position.x -= 0.18;
    if (keys.d) car.position.x += 0.18;

    speed = Math.max(0, Math.min(speed, 1.5));
    car.position.z -= speed;

    // Yo‘ldan chiqmasin
    car.position.x = Math.max(-ROAD_LIMIT, Math.min(ROAD_LIMIT, car.position.x));

    // ---- CAMERA FOLLOW ----
    camera.position.set(
        car.position.x,
        4,
        car.position.z + 8
    );
    camera.lookAt(car.position);

    // ---- INFINITE ROAD ----
    roads.forEach(road => {
        if (road.position.z - car.position.z > 150) {
            road.position.z -= 450;
        }
    });

    // ---- ENEMIES (HAMMASI OLDINGA YURADI) ----
    enemies.forEach((enemy, i) => {

        // enemy ham oldinga yuradi
        enemy.position.z -= enemy.userData.speed;

        // juda orqada qolsa o‘chadi
        if (enemy.position.z > car.position.z + 40) {
            scene.remove(enemy);
            enemies.splice(i, 1);
        }

        // to‘qnashuv
        if (enemy.position.distanceTo(car.position) < 2.5) {
            scene.remove(enemy);
            enemies.splice(i, 1);
            health--;
            hud.innerText = "❤️ ".repeat(health);

            if (health <= 0) {
                alert("sardor zor");
                location.reload();
            }
        }
    });

    renderer.render(scene, camera);
}

animate();

// ================= RESIZE =================
window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
