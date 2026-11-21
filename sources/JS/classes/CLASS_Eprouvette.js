var Eprouvette = class Eprouvette {


    constructor({ E = 210e9, nu = 0.3, D0 = 10e-3, L0 = 50e-3, N = 20 } = {}) {
        this.E = E;   // Module de Young
        this.nu = nu; // Coefficient de Poisson
        this.D0 = D0; // Diamètre initial
        this.L0 = L0; // Longueur utile initiale
        this.N = N;


        // création des éléments discrets 
        this.elements = [];
        // On prend une valeur au hazar entre 0.1L0 et 0.9L0
        var X_striction = (0.1+ Math.random() * 0.8) * this.L0;
        console.log(X_striction)
        for (var i = 0; i < this.#N; i++) {
            // On va mettre presque le meme diamère sur chaque élément, sauf là où on va faire la striction : on va diminuer légèrement artificiellement la section
            var X = i * this.L0 / this.#N+0.5*this.L0/this.#N;
            var sig_gaussienne = this.D0 * 0.3; // On s'étale sur 1/10e du diamètre
            var amp_gaussienne = this.D0/5*100;
            var diametre = this.D0- amp_gaussienne* (sig_gaussienne*Math.sqrt(2*Math.PI)) * Math.exp(-(X-X_striction)*(X-X_striction)/(2*sig_gaussienne*sig_gaussienne))
            this.elements.push(new ElementDiscret({ dL0: this.L0 / this.#N, D0: diametre, i: i , parent: this }));
        }
    }

   

    // ==========================================
    // DIMENSIONS
    // Diamètre initial
    #D0 = undefined;
    get D0() {
        return this.#D0;
    }
    set D0(valeur) {
        this.#D0 = valeur;
    }
    // Longueur utile initiale
    #L0 = undefined;
    get L0() {
        return this.#L0;
    }
    set L0(valeur) {
        this.#L0 = valeur;
    }

    //Longueur actuelle
    get L()
    {
        return this.elements[this.elements.length - 1].y_top - this.elements[0].y_bottom;
    }

    // Déforamtion relative (epsilon)
    get epsilone() {
        return (this.L - this.L0) / this.L0;
    }
    
    // ======================================
    // Effort (en N)
        #F = 0
        get F()
            {return this.#F;}
        set F(valeur)
            {this.#F = valeur;}

        // Contrainte conventionnelle
        get sigma(){
            return this.#F / (Math.PI * Math.pow(this.D0 / 2, 2)); // sigma = F / S, avec S = section circulaire
        }

    // =========================================
    // PARAMETRES MATERIAUX
    #E = undefined;
    get E() {
        return this.#E;
    }

    set E(valeur) {
        this.#E = valeur;
    }

    #nu = undefined;
    get nu() {
        return this.#nu;
    }

    set nu(valeur) {
        this.#nu = valeur;
    }


    // ==========================================
    // ELEMENTS
    // Nombre d'éléments
    #N = undefined;
    get N() {
        return this.#N;
    }
    set N(valeur) {
        this.#N = valeur;
    }

    // Éléments discrets de l'éprouvette
    elements = [];
    


    // ==========================================
    // GRAPHISMES

    #maillage = undefined;
    #typeMateriau = 'filaire';

    redessine() {
        if (!THREE || !GROUPE_EPROUVETTE) {
            throw new Error("Impossible de redessiner l'éprouvette avant l'initialisation de la scène.");
        }

        const noeuds = [];
        const faces = [];

        // Construit les sections aux extrémités et au centre de chaque élément.
        const premier = this.elements[0];
        const dernier = this.elements[this.elements.length - 1];
        const sectionBase = premier.sectionGeometry0;

        // etage 0 ------
        for (const point of sectionBase) {
            noeuds.push([point.x, premier.y_bottom, point.z]);
        }

        // Etage pour chaque élément -------------
        for (const element of this.elements) {
            const section = element.sectionGeometry;
            for (const point of section) {
                noeuds.push([point.x, point.y, point.z]);
            }
            connecte2Couches(section, noeuds, faces);
        }
        // Dernier etage ----------------
        const sectionSommet = dernier.sectionGeometry0;
        for (const point of sectionSommet) {
            noeuds.push([point.x, dernier.y_top, point.z]);
        }
        connecte2Couches(sectionSommet, noeuds, faces);

        // Crée ou met à jour le maillage de l'éprouvette
        // Calcule les normales des faces partageant chaque noeud.
        const normalesFaces = [];
        const facesParNoeud = Array.from({ length: noeuds.length }, () => []);
        for (const [index, face] of faces.entries()) {
            const [a, b, c] = face.map(i => new THREE.Vector3(...noeuds[i]));
            const normale = b.sub(a).cross(c.sub(a)).normalize();
            normalesFaces.push(normale);
            for (const i of face) facesParNoeud[i].push(index);
        }

        // Lisse les faces voisines à moins de 30 degrés en conservant les arêtes vives.
        const positions = [];
        const normales = [];
        const seuil = Math.cos(THREE.MathUtils.degToRad(30));
        for (const [index, face] of faces.entries()) {
            for (const i of face) {
                positions.push(...noeuds[i]);
                const normale = new THREE.Vector3();
                for (const voisin of facesParNoeud[i]) {
                    if (normalesFaces[index].dot(normalesFaces[voisin]) >= seuil) {
                        normale.add(normalesFaces[voisin]);
                    }
                }
                normales.push(...normale.normalize().toArray());
            }
        }

        // Crée la géométrie du maillage avec les positions et normales calculées.
        const geometrie = new THREE.BufferGeometry();
        geometrie.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometrie.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
        const maillage = new THREE.Mesh(
            geometrie,
            this.#maillage ? this.#maillage.material : this.#creeMateriau(this.#typeMateriau)
        );

        // Réutilise le matériau et libère la géométrie remplacée.
        if (this.#maillage) {
            this.#maillage.removeFromParent();
            this.#maillage.geometry.dispose();
        }
        this.#maillage = maillage;
        GROUPE_EPROUVETTE.add(maillage);
    }

    #creeMateriau(type) {
        switch (type) {
            case 'filaire':
                return new THREE.MeshBasicMaterial({ color: 0x44aaff, wireframe: true });
            case 'metal':
                return new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.9, roughness: 0.2 });
            case 'basique':
                return new THREE.MeshStandardMaterial({ color: 0x44aaff });
            default:
                throw new Error(`Matériau inconnu : ${type}`);
        }
    }

    setMateriau(type) {
        switch (type) {
            case 'contrainte':
            case 'déformation':
            case 'déplacement':
            case 'déformation plastique':
                console.log('matériau non-disponible');
                return;
            case 'filaire':
            case 'metal':
            case 'basique':
                break;
            default:
                throw new Error(`Matériau inconnu : ${type}`);
        }

        if (this.#maillage && type !== this.#typeMateriau) {
            const ancienMateriau = this.#maillage.material;
            this.#maillage.material = this.#creeMateriau(type);
            ancienMateriau.dispose();
        }
        this.#typeMateriau = type;
    }
    
};