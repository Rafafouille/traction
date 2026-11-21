<?php // Page principale ?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <!-- Encodage des caractères -->
    <meta charset="UTF-8">
    <!-- Affichage adapté aux écrans mobiles -->
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <!-- Titre de l'onglet -->
    <title>Traction</title>
    <!-- Feuille de style de la page -->
    <link rel="stylesheet" href="./sources/style/style.css">
    <!-- jQuery et jQuery UI, chargés dans l'ordre de leurs dépendances -->
    <link rel="stylesheet" href="https://code.jquery.com/ui/1.14.2/themes/base/jquery-ui.css">

    <script src="https://code.jquery.com/jquery-3.7.1.js"></script>
    <script src="https://code.jquery.com/ui/1.14.2/jquery-ui.js"></script>

    <!-- Bibliothèque de tracé du graphique -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"></script>
    <!-- Zoom interactif du graphique -->
    <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-zoom@2.2.0/dist/chartjs-plugin-zoom.min.js"></script>
 
    <!-- Déclaration des modules Three.js (CDN) -->
    <script type="importmap">
    {
        "imports": {
            "three": "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js",
            "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"
        }
    }
    </script>





    <!-- Fonctions utilitaires (exécutées après l'analyse du HTML) -->
    <script src="./sources/JS/fonctions.js"></script>
    <!-- Classe des éléments discrets, chargée avant leur création -->
    <script src="./sources/JS/classes/CLASS_ElementDiscret.js"></script>
    <!-- Classe de l'éprouvette, chargée avant sa création -->
    <script src="./sources/JS/classes/CLASS_Eprouvette.js"></script>
</head>
<body>



    <!-- Variables globales JS -->
    <script>
        var F=1000; // Force appliquée (en N)

        // Eprouvette
        var EPROUVETTE = new Eprouvette();
        var ELEMENTS = EPROUVETTE.elements;
        // Référence Three.js, affectée au démarrage de main.js
        var THREE;
        // Graphique Chart.js, affecté après son initialisation
        var GRAPHIQUE;

        // Longueur précédente de l'éprouvette depuis la dernière mise à jour
        var L_PRECEDENT = 0;

        // Dernier point placé sur la graphique
        var DERNIER_POINT_GRAPH = [0,0];

        // Groupes 3D (assignés dans main.js)
        var SCENE_COMPLETE, BATI, TRAVERSE_MOBILE, GROUPE_EPROUVETTE;
    </script>



    <div id="vues">
        <!-- SCENE 3D -->
        <div id="scene3d"></div>

        <!-- Graphique -->
        <div id="graphique"></div>
    </div>

    <!-- MENU -->
    <div id="menu">
        <label for="forceSlider">Force (N): 
        <input type="range" id="forceSlider" min="-80000" max="80000" value="0">
         (<span id="forceValue">0</span></label>)

        <br/>

        <label for="deplacementSlider">Déplacement : 
        <input type="range" oninput="$('#deplacementValue').text(this.value)" id="deplacementSlider" step="0.005" min="-10" max="10" value="0">
        (<span id="deplacementValue">0</span>mm</label>)

        <label for="menu_ChoixMateriau">Texture :</label>
        <select id="menu_ChoixMateriau" onChange="EPROUVETTE.setMateriau(this.value)">
            <option value="filaire">Filaire</option>
            <option value="metal">Metal</option>
            <option value="basique">Basique</option>
        </select>
    </div>

    <!-- Script principal Three.js : appelle la fonction d'initialisation du modèle 3D après le chargement du HTML -->
    <script type="module">
        // Lancement du modèle 3D une fois le HTML chargé
        window.addEventListener('DOMContentLoaded', async () => {
            const { init_3D, init_graphique } = await import('./sources/JS/main.js');
            init_3D(document.getElementById('scene3d'));
            GRAPHIQUE = init_graphique();


            // CODE POUR CHARGER LE FICHIER D'EVENEMENTS (après que tout soit bien mis en place)
            // Charge les événements une fois la scène prête, puis active le curseur.
          /*  const evenements = document.createElement('script');
            evenements.src = './sources/JS/evenements.js';
            document.body.appendChild(evenements);*/
        });

    </script>
    <script src="./sources/JS/evenements.js"></script>
</body>
</html>
