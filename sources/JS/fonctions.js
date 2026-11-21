
// =================================================================================
// Charge les modèles 3D de la machine (bâti et traverse mobile)
function chargeMachine(OBJLoader, MTLLoader) {
    const mtlLoader = new MTLLoader();
    const objLoader = new OBJLoader();

    // Charge le bâti
    mtlLoader.load('./sources/modeles/bati.mtl', (materials) => {
        materials.preload();
        objLoader.setMaterials(materials);
        objLoader.load('./sources/modeles/bati.obj', (object) => {
            object.scale.set(0.1, 0.1, 0.1);
            object.position.set(0, 0, 0);
            BATI.add(object);
        });
    });

    // Charge la traverse mobile
    mtlLoader.load('./sources/modeles/traverse_mobile.mtl', (materials) => {
        materials.preload();
        objLoader.setMaterials(materials);
        objLoader.load('./sources/modeles/traverse_mobile.obj', (object) => {
            object.scale.set(0.1, 0.1, 0.1);
            object.position.set(0, 0, 0);
            TRAVERSE_MOBILE.add(object);
            // On cache la traverse mobile
            //TRAVERSE_MOBILE.visible = false;
        });
    });
}

// Fonction qui crée des faces dans faces, en connectant deux étages
function connecte2Couches(section,noeuds,faces)
{   
    const n = section.length;
    const offset = noeuds.length - n;
    for (let i = 0; i < n; i++)
    {   
        const a = offset + i; // sommet actuel de la couche supérieure
        const b = offset + (i + 1) % n; // sommet suivant de la couche supérieure
        const c = a - n; // sommet correspondant de la couche inférieure
        const d = b - n; // sommet suivant de la couche inférieure
        faces.push([a, b, c]);
        faces.push([b, d, c]);
    }
}




// Fonction qui mets à jour le dessin
function update()
{
    // Eprouvette que l'on redessine si elle a changé de position
    if(Math.abs(EPROUVETTE.L - L_PRECEDENT) > 1e-6)
    {
        EPROUVETTE.redessine();
        L_PRECEDENT = EPROUVETTE.L;
        console.log("update")
    }

    // Ajoute le point actuel au graphique si les valeurs ont changé significativement
    const x = EPROUVETTE.epsilone;
    const y = EPROUVETTE.sigma/1e6;
    if (Math.abs(x - DERNIER_POINT_GRAPH[0]) > 0.01 || Math.abs(y - DERNIER_POINT_GRAPH[1]) > 5) {
        ajoutePointDansGraphique(x, y);
        DERNIER_POINT_GRAPH = [x, y];
    }

    // Asservissement en déplacement, sur l'effort
    const X_consigne=EPROUVETTE.L0+getAllongement()/1000;
    const X_mesure = ELEMENTS[EPROUVETTE.N-1].y_top; // Hauteur actuelle du dernier élément
    const coef_integrale=1000000
    const erreur = X_consigne - X_mesure;
    const correction = coef_integrale * erreur;
    EPROUVETTE.F+= correction;
    //afficheElements();
    

    // Position de la traverse mobile sur le haut du dernier élément
    TRAVERSE_MOBILE.position.set(0, ELEMENTS[EPROUVETTE.N-1].y_top, 0); // Met à jour la position de la traverse mobile (exemple)
}


// Fonction de debug qui affiche la liste des objets élement
function afficheElements()
{
    for (let i = 0; i < ELEMENTS.length; i++) {
        console.log(ELEMENTS[i]);
    }
}

// Fonction qui renvoie l'allongement (contenu dans le curseur)
function getAllongement()
{
    return parseFloat(document.getElementById('deplacementSlider').value);
}



// Ajoute un point à la première série du graphique.
function ajoutePointDansGraphique(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
        throw new TypeError('Les coordonnées du point doivent être des nombres finis.');
    }
    if (!GRAPHIQUE || !GRAPHIQUE.data.datasets[0]) {
        throw new Error("Le graphique n'est pas encore initialisé.");
    }
    GRAPHIQUE.data.datasets[0].data.push({ x, y });
    GRAPHIQUE.update('none');
}
