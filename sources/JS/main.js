import * as ThreeModule from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';

// Fonction d'initialisation du graphique
export function init_graphique() {
    // Crée le canvas dans son conteneur pour que Chart.js puisse adapter sa taille.
    const canvas = document.createElement('canvas');
    document.getElementById('graphique').appendChild(canvas);

    let axesZoom = 'xy';
    // Ajoute une graduation entre chaque paire pour affiner la grille même après un zoom.
    const affineGrille = (axe) => {
        const graduations = [...axe.ticks];
        // Garantit une ligne à zéro lorsque cet axe est visible.
        if (axe.min <= 0 && axe.max >= 0 && !graduations.some(graduation => graduation.value === 0)) {
            graduations.push({ value: 0 });
            const ordre = graduations.length > 2 && graduations[0].value > graduations[1].value ? -1 : 1;
            graduations.sort((a, b) => ordre * (a.value - b.value));
        }
        const nouvellesGraduations = [];
        for (let i = 0; i < graduations.length; i++) {
            nouvellesGraduations.push(graduations[i]);
            if (i + 1 < graduations.length) {
                nouvellesGraduations.push({ value: (graduations[i].value + graduations[i + 1].value) / 2 });
            }
        }
        axe.ticks = nouvellesGraduations;
    };
    const epaisseurGrille = (contexte) => contexte.tick?.value === 0 ? 4 : 1;
    const graphique = new Chart(canvas, {
        type: 'scatter',
        data: { datasets: [] },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            transitions: {
                zoom: {
                    animation: { duration: 0 }
                }
            },
            plugins: {
                zoom: {
                    zoom: {
                        wheel: { enabled: true },
                        // Ctrl ou Maj limite le zoom à un axe ; ensemble, ils conservent les deux.
                        onZoomStart: ({ event }) => {
                            axesZoom = event.ctrlKey === event.shiftKey ? 'xy' : event.ctrlKey ? 'x' : 'y';
                        },
                        mode: () => axesZoom
                    }
                }
            },
            scales: {
                x: {
                    type: 'linear',
                    min: -0.01,
                    max: 0.25,
                    title: { display: true, text: 'ε', color: '#fff' },
                    ticks: { color: '#fff', autoSkip: false },
                    afterBuildTicks: affineGrille,
                    grid: { display: true, color: '#555', lineWidth: epaisseurGrille }
                },
                y: {
                    min: -10,
                    max: 300,
                    title: { display: true, text: 'σ (MPa)', color: '#fff' },
                    ticks: { color: '#fff', autoSkip: false },
                    afterBuildTicks: affineGrille,
                    grid: { display: true, color: '#555', lineWidth: epaisseurGrille }
                }
            }
        }
    });

    // Déplace les axes tant que le bouton central de la souris est maintenu.
    let deplacement = null;
    canvas.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 1 || deplacement) return;
        event.preventDefault();
        deplacement = { id: event.pointerId, x: event.clientX, y: event.clientY };
        canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (!deplacement || event.pointerId !== deplacement.id) return;
        if (!(event.buttons & 4)) {
            canvas.releasePointerCapture(event.pointerId);
            deplacement = null;
            return;
        }
        graphique.pan({ x: event.clientX - deplacement.x, y: event.clientY - deplacement.y });
        deplacement.x = event.clientX;
        deplacement.y = event.clientY;
    });
    canvas.addEventListener('pointerup', (event) => {
        if (deplacement && event.pointerId === deplacement.id) {
            canvas.releasePointerCapture(event.pointerId);
            deplacement = null;
        }
    });
    canvas.addEventListener('lostpointercapture', (event) => {
        if (deplacement && event.pointerId === deplacement.id) deplacement = null;
    });
    canvas.addEventListener('pointercancel', (event) => {
        if (deplacement && event.pointerId === deplacement.id) deplacement = null;
    });

    // Première série du graphique, initialisée à l'origine.
    graphique.data.datasets.push({
        label: 'Éprouvette',
        data: [{ x: 0, y: 0 }],
        backgroundColor: '#44aaff',
        borderColor: '#44aaff',
        showLine: true,
        pointRadius: 0
    });
    graphique.update();

    return graphique;
}


// Fonction d'initialisation de la scène 3D
export function init_3D(container) {
    // Rend Three.js accessible aux scripts classiques.
    globalThis.THREE = ThreeModule;

    // Scène
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    // Charge le panorama PNG et l'utilise comme environnement pour les reflets.
    new THREE.TextureLoader().load(
        './sources/images/environnement.png',
        (texture) => {
            texture.mapping = THREE.EquirectangularReflectionMapping;
            texture.colorSpace = THREE.SRGBColorSpace;
            scene.environment = texture;
        },
        undefined,
        (erreur) => console.error("Chargement de la carte d'environnement impossible :", erreur)
    );

    // Groupes de la scène (références globales déclarées dans index.php)
    SCENE_COMPLETE = new THREE.Group();
    SCENE_COMPLETE.name = 'SCENE_COMPLETE';
    BATI = new THREE.Group();
    BATI.name = 'BATI';
    TRAVERSE_MOBILE = new THREE.Group();
    TRAVERSE_MOBILE.name = 'TRAVERSE_MOBILE';
    GROUPE_EPROUVETTE = new THREE.Group();
    GROUPE_EPROUVETTE.name = 'EPROUVETTE';
    SCENE_COMPLETE.add(BATI, TRAVERSE_MOBILE, GROUPE_EPROUVETTE);
    scene.add(SCENE_COMPLETE);

    // Caméra
    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.0001, 1);
    camera.position.set(0.015, 0.035, 0.06);

    // Rendu WebGL ajouté à la page
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // CHARGE MACHINE
    chargeMachine(OBJLoader, MTLLoader);

    // Éprouvette
    EPROUVETTE.redessine();

    // Éclairage
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(5, 8, 4);
    scene.add(light);

    // Contrôles à la souris (OrbitControls)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0.003, 0.028, 0.003);

    // Adaptation au redimensionnement du conteneur
    new ResizeObserver(() => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }).observe(container);

    // Boucle d'animation
    renderer.setAnimationLoop(() => {
        
            update();

        controls.update();
        renderer.render(scene, camera);
    });
}
