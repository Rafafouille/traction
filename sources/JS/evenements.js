// Ce fichier recense les événements liés à l'interface utilisateur, comme le curseur de force



        // Gestion du curseur de force
        document.getElementById('forceSlider').addEventListener('input', (event) => {
            F = parseInt(event.target.value);
            document.getElementById('forceValue').textContent = F;
            update();
        });


        // Gestion du curseur de force
        document.getElementById('forceSlider').addEventListener('input', (event) => {
            F = parseInt(event.target.value);
            document.getElementById('forceValue').textContent = F;
            update();
        });


        // Gestion du choix du matériau de l'éprouvette
       /* document.getElementById('menu_ChoixMateriau').addEventListener('change', (event) => {
            EPROUVETTE.setMateriau(event.target.value);
        });*/