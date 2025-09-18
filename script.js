document.addEventListener('DOMContentLoaded', () => {

    // --- State and Data Management 💾 ---
    const db = {
        entreprises: [],
        suivis: [],
        bilansMensuels: []
    };

    // --- DOM Elements 🏗️ ---
    const sections = document.querySelectorAll('.content-section');
    const navLinks = document.querySelectorAll('.nav-link');
    const nomPDGInput = document.getElementById('nomPDGInput');
    const datetimeDiv = document.getElementById('datetime');

    const beneficeNetEl = document.getElementById('beneficeNet');
    const beneficeRecuEl = document.getElementById('beneficeRecu');
    const bilanTableBody = document.querySelector('#bilanTable tbody');

    const formEntreprise = document.getElementById('formEntreprise');
    const entrepriseTableBody = document.querySelector('#entrepriseTable tbody');

    const formSuivi = document.getElementById('formSuivi');
    const entrepriseSuiviSelect = document.getElementById('entrepriseSuivi');
    const suiviTableBody = document.querySelector('#suiviTable tbody');

    const formBilan = document.getElementById('formBilan');
    const entrepriseBilanSelect = document.getElementById('entrepriseBilan');
    const genererBilanBtn = document.getElementById('genererBilan');
    const imprimerBilanBtn = document.getElementById('imprimerBilan');
    const beneficeNetBilan = document.getElementById('beneficeNetBilan');
    const beneficeRecuBilan = document.getElementById('beneficeRecuBilan');
    const masseSalarialeBilan = document.getElementById('masseSalarialeBilan');
    const achatsBilan = document.getElementById('achatsBilan');
    const productionBilan = document.getElementById('productionBilan');
    const ventesBilan = document.getElementById('ventesBilan');
    const depensesBilan = document.getElementById('depensesBilan');

    const entrepriseDiagrammeSelect = document.getElementById('entrepriseDiagramme');
    const moisDiagrammeSelect = document.getElementById('moisDiagramme');
    const anneeDiagrammeInput = document.getElementById('anneeDiagramme');
    const genererDiagrammeBtn = document.getElementById('genererDiagramme');
    const conseilMessageDiv = document.getElementById('conseil-message');
    const conseilBtn = document.getElementById('conseilBtn');
    let myChart = null; 

    // --- Utility Functions ⚙️ ---
    const formatFCFA = (amount) => {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'XOF'
        }).format(amount);
    };

    const generateNumeroRapport = (type) => {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `${type.toUpperCase()}-${timestamp}-${random}`;
    };

    // --- Local Storage Management 📦 ---
    const saveData = () => {
        localStorage.setItem('galibussinesDB', JSON.stringify(db));
    };

    const loadData = () => {
        const storedDB = localStorage.getItem('galibussinesDB');
        if (storedDB) {
            Object.assign(db, JSON.parse(storedDB));
        }
        updateUI();
    };

    // --- UI Update Functions 🔄 ---
    const updateUI = () => {
        updateDashboard();
        populateTables();
        populateSelects();
    };

    const updateDashboard = () => {
        const totalBeneficeNet = db.bilansMensuels.reduce((sum, bilan) => sum + bilan.beneficeNet, 0);
        const totalBeneficeRecu = db.bilansMensuels.reduce((sum, bilan) => sum + bilan.beneficeRecu, 0);

        beneficeNetEl.textContent = formatFCFA(totalBeneficeNet);
        beneficeRecuEl.textContent = formatFCFA(totalBeneficeRecu);
    };

    const populateTables = () => {
        entrepriseTableBody.innerHTML = '';
        suiviTableBody.innerHTML = '';
        bilanTableBody.innerHTML = '';

        db.entreprises.forEach((entreprise, index) => {
            const row = entrepriseTableBody.insertRow();
            row.innerHTML = `
                <td>${entreprise.numeroRapportE}</td>
                <td>${entreprise.entreprise}</td>
                <td>${entreprise.nomDG}</td>
                <td>${nomPDGInput.value || 'N/A'}</td>
                <td>
                    <button class="btn delete-btn" data-index="${index}" data-type="entreprise">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            `;
        });

        db.suivis.forEach((suivi, index) => {
            const row = suiviTableBody.insertRow();
            row.innerHTML = `
                <td>${suivi.numeroRapportS}</td>
                <td>${suivi.entreprise}</td>
                <td>${formatFCFA(suivi.achats)}</td>
                <td>${formatFCFA(suivi.production)}</td>
                <td>${formatFCFA(suivi.ventes)}</td>
                <td>${formatFCFA(suivi.depenses)}</td>
                <td>
                    <button class="btn delete-btn" data-index="${index}" data-type="suivi">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            `;
        });

        db.bilansMensuels.forEach((bilan, index) => {
            const row = bilanTableBody.insertRow();
            row.innerHTML = `
                <td>${bilan.mois.charAt(0).toUpperCase() + bilan.mois.slice(1)} ${bilan.annee}</td>
                <td>${bilan.entreprise}</td>
                <td>${formatFCFA(bilan.beneficeNet)}</td>
                <td>${formatFCFA(bilan.beneficeRecu)}</td>
                <td>${formatFCFA(bilan.masseSalariale)}</td>
                <td>
                    <button class="btn delete-btn" data-index="${index}" data-type="bilan">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            `;
        });

        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const index = e.currentTarget.dataset.index;
                const type = e.currentTarget.dataset.type;
                if (confirm(`Êtes-vous sûr de vouloir supprimer cet enregistrement de ${type}?`)) {
                    deleteData(type, index);
                }
            });
        });
    };

    const populateSelects = () => {
        const selectElements = [entrepriseSuiviSelect, entrepriseBilanSelect, entrepriseDiagrammeSelect];

        selectElements.forEach(select => {
            const selectedValue = select.value;
            select.innerHTML = '<option value="">Sélectionnez une entreprise</option>';
            db.entreprises.forEach(entreprise => {
                const option = document.createElement('option');
                option.value = entreprise.entreprise;
                option.textContent = entreprise.entreprise;
                select.appendChild(option);
            });
            select.value = selectedValue;
        });
    };

    const deleteData = (type, index) => {
        if (type === 'entreprise') {
            db.entreprises.splice(index, 1);
        } else if (type === 'suivi') {
            db.suivis.splice(index, 1);
        } else if (type === 'bilan') {
            db.bilansMensuels.splice(index, 1);
        }
        saveData();
        updateUI();
    };

    const generateConseil = (bilan, entrepriseData) => {
        let message = '';
        if (bilan.beneficeNet > 0) {
            message += "🥳 Le bénéfice net est positif ! Continuez sur cette lancée. Pensez à réinvestir une partie des bénéfices dans la production ou le marketing.";
        } else {
            message += "😥 Le bénéfice net est négatif. Analysons les points faibles : ";
        }
        if (bilan.ventes < bilan.achats) {
            message += " Les ventes sont inférieures aux achats. Il faut peut-être revoir la stratégie commerciale ou les prix de vente. ";
        }
        if (bilan.depenses > bilan.ventes * 0.5) {
            message += " Les dépenses sont très élevées par rapport aux ventes. Cherchez des moyens de réduire les coûts ou de négocier de meilleurs tarifs avec les fournisseurs. ";
        }
        if (bilan.beneficeRecu < 0) {
             message += " Le bénéfice reçu est négatif. La masse salariale est un coût important. Assurez-vous que les dépenses salariales sont justifiées par la productivité. ";
        }
        if (message.length < 50) {
            message += "Votre situation financière semble équilibrée. Continuez à surveiller vos indicateurs clés.";
        }
        return message.trim();
    };

    // --- Event Listeners and Handlers 🚀 ---
    
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = e.currentTarget.getAttribute('href').substring(1);

            navLinks.forEach(l => l.classList.remove('active'));
            e.currentTarget.classList.add('active');

            sections.forEach(section => {
                if (section.id === targetId) {
                    section.classList.add('active');
                } else {
                    section.classList.remove('active');
                }
            });
        });
    });

    // Clock and date/time
    const updateDateTime = () => {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        };
        datetimeDiv.textContent = now.toLocaleDateString('fr-FR', options);
    };
    setInterval(updateDateTime, 1000);
    updateDateTime();

    // Entreprise Form Submission
    formEntreprise.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(formEntreprise);
        const nouvelleEntreprise = {
            numeroRapportE: generateNumeroRapport('ENT'),
            entreprise: formData.get('entreprise'),
            nomDG: formData.get('nomDG'),
            nomDC: formData.get('nomDC'),
            masseSalariale: parseInt(formData.get('masseSalariale')),
            dateE: formData.get('dateE')
        };
        db.entreprises.push(nouvelleEntreprise);
        saveData();
        updateUI();
        formEntreprise.reset();
        alert('Entreprise enregistrée avec succès!');
    });

    // Suivi Financier Form Submission
    formSuivi.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(formSuivi);
        const nouveauSuivi = {
            numeroRapportS: generateNumeroRapport('SUIVI'),
            entreprise: formData.get('entreprise'),
            achats: parseInt(formData.get('achats')),
            production: parseInt(formData.get('production')),
            ventes: parseInt(formData.get('ventes')),
            depenses: parseInt(formData.get('depenses')),
            dateS: formData.get('dateS')
        };
        db.suivis.push(nouveauSuivi);
        saveData();
        updateUI();
        formSuivi.reset();
        alert('Suivi financier enregistré avec succès!');
    });

    // Generate Bilan
    genererBilanBtn.addEventListener('click', () => {
        const mois = moisBilan.value;
        const annee = anneeBilan.value;
        const entrepriseNom = entrepriseBilan.value;

        if (!mois || !annee || !entrepriseNom) {
            alert("Veuillez remplir tous les champs du formulaire de bilan.");
            return;
        }

        const suivisDuMois = db.suivis.filter(s => {
            const dateSuivi = new Date(s.dateS);
            return s.entreprise === entrepriseNom &&
                   dateSuivi.getFullYear() == annee &&
                   dateSuivi.toLocaleString('fr-FR', { month: 'long' }).toLowerCase() === mois;
        });

        const entrepriseData = db.entreprises.find(e => e.entreprise === entrepriseNom);

        if (suivisDuMois.length > 0 && entrepriseData) {
            const totalAchats = suivisDuMois.reduce((sum, s) => sum + s.achats, 0);
            const totalProduction = suivisDuMois.reduce((sum, s) => sum + s.production, 0);
            const totalVentes = suivisDuMois.reduce((sum, s) => sum + s.ventes, 0);
            const totalDepenses = suivisDuMois.reduce((sum, s) => sum + s.depenses, 0);

            const beneficeNet = totalVentes - (totalAchats + totalDepenses);
            const beneficeRecu = beneficeNet - entrepriseData.masseSalariale;

            beneficeNetBilan.textContent = formatFCFA(beneficeNet);
            beneficeRecuBilan.textContent = formatFCFA(beneficeRecu);
            masseSalarialeBilan.textContent = formatFCFA(entrepriseData.masseSalariale);
            achatsBilan.textContent = formatFCFA(totalAchats);
            productionBilan.textContent = formatFCFA(totalProduction);
            ventesBilan.textContent = formatFCFA(totalVentes);
            depensesBilan.textContent = formatFCFA(totalDepenses);

            const existingBilanIndex = db.bilansMensuels.findIndex(b =>
                b.mois === mois && b.annee == annee && b.entreprise === entrepriseNom
            );

            const nouveauBilan = {
                mois,
                annee: parseInt(annee),
                entreprise: entrepriseNom,
                beneficeNet,
                beneficeRecu,
                masseSalariale: entrepriseData.masseSalariale,
                achats: totalAchats,
                production: totalProduction,
                ventes: totalVentes,
                depenses: totalDepenses,
                dateCreation: new Date().toISOString()
            };

            if (existingBilanIndex !== -1) {
                db.bilansMensuels[existingBilanIndex] = nouveauBilan;
                alert('Bilan mis à jour avec succès!');
            } else {
                db.bilansMensuels.push(nouveauBilan);
                alert('Bilan généré et enregistré avec succès!');
            }

            saveData();
            updateUI();

        } else {
            alert("Aucune donnée de suivi trouvée pour cette entreprise et ce mois.");
            beneficeNetBilan.textContent = '0 FCFA';
            beneficeRecuBilan.textContent = '0 FCFA';
            masseSalarialeBilan.textContent = '0 FCFA';
            achatsBilan.textContent = '0 FCFA';
            productionBilan.textContent = '0 FCFA';
            ventesBilan.textContent = '0 FCFA';
            depensesBilan.textContent = '0 FCFA';
        }
    });

    // Print Bilan
    imprimerBilanBtn.addEventListener('click', () => {
        const mois = moisBilan.value;
        const annee = anneeBilan.value;
        const entrepriseNom = entrepriseBilan.value;

        const bilan = db.bilansMensuels.find(b =>
            b.entreprise === entrepriseNom && b.mois === mois && b.annee == annee
        );

        if (!bilan) {
            alert("Veuillez d'abord générer le bilan pour l'imprimer.");
            return;
        }

        const entrepriseData = db.entreprises.find(e => e.entreprise === entrepriseNom);
        const typeEntreprise = "Type d'entreprise"; // Placeholder for the business type
        
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Récapitulatif du Bilan</title>');
        
        printWindow.document.write('<style>');
        printWindow.document.write(`
            body { font-family: 'Poppins', sans-serif; color: #000; background-color: #fff; padding: 20mm; }
            .receipt-header, .receipt-details, .receipt-results, .receipt-chart-container, .receipt-advice {
                margin-bottom: 20px;
                border-bottom: 1px dashed #ccc;
                padding-bottom: 10px;
            }
            .receipt-header h2 { text-align: center; margin-bottom: 15px; }
            .receipt-details h3, .receipt-results h3, .receipt-chart-container h3, .receipt-advice h3 {
                margin-bottom: 10px;
                font-size: 1.2rem;
            }
            .receipt-details p, .receipt-results p, .receipt-advice p { margin-bottom: 5px; }
            .receipt-chart-container { text-align: center; }
            #receipt-chart { max-width: 300px; height: auto; margin: 0 auto; }
        `);
        printWindow.document.write('</style></head><body>');

        printWindow.document.write(`
            <div class="receipt-header">
                <h2 id="receipt-title">Récapitulatif du Bilan</h2>
                <p><strong>Nom du PDG :</strong> ${nomPDGInput.value}</p>
                <p><strong>Date et Heure :</strong> ${datetimeDiv.textContent}</p>
            </div>
            <div class="receipt-details">
                <h3>Détails de l'entreprise</h3>
                <p><strong>Entreprise :</strong> ${entrepriseNom}</p>
                <p><strong>Type d'entreprise :</strong> ${typeEntreprise}</p>
                <p><strong>Mois :</strong> ${mois.charAt(0).toUpperCase() + mois.slice(1)}</p>
                <p><strong>Directeur Général :</strong> ${entrepriseData.nomDG}</p>
                <p><strong>Directeur Commercial :</strong> ${entrepriseData.nomDC}</p>
            </div>
            <div class="receipt-results">
                <h3>Résultats du Bilan</h3>
                <p><strong>Bénéfice Net :</strong> ${formatFCFA(bilan.beneficeNet)}</p>
                <p><strong>Bénéfice Reçu :</strong> ${formatFCFA(bilan.beneficeRecu)}</p>
                <p><strong>Masse Salariale :</strong> ${formatFCFA(bilan.masseSalariale)}</p>
                <p><strong>Achats :</strong> ${formatFCFA(bilan.achats)}</p>
                <p><strong>Production :</strong> ${formatFCFA(bilan.production)}</p>
                <p><strong>Ventes :</strong> ${formatFCFA(bilan.ventes)}</p>
                <p><strong>Dépenses :</strong> ${formatFCFA(bilan.depenses)}</p>
            </div>
            <div class="receipt-chart-container">
                <h3>Répartition du Bilan</h3>
                <canvas id="receipt-chart"></canvas>
            </div>
            <div class="receipt-advice">
                <h3>Conseils</h3>
                <p id="receipt-conseil">${generateConseil(bilan, entrepriseData)}</p>
            </div>
        `);
        
        printWindow.document.write('</body></html>');
        printWindow.document.close();

        // The chart must be created after the new window's content is fully written
        const ctx = printWindow.document.getElementById('receipt-chart').getContext('2d');
        const chartData = {
            labels: ['Achats', 'Production', 'Ventes', 'Dépenses', 'Masse Salariale'],
            datasets: [{
                label: 'Répartition Financière',
                data: [bilan.achats, bilan.production, bilan.ventes, bilan.depenses, bilan.masseSalariale],
                backgroundColor: ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'],
                borderColor: ['#c0392b', '#f39c12', '#27ae60', '#2980b9', '#8e44ad'],
                borderWidth: 1
            }]
        };
        new Chart(ctx, { type: 'doughnut', data: chartData });

        setTimeout(() => {
            printWindow.focus();
            printWindow.print();
            printWindow.close();
        }, 500);
    });
    
    // Generate Chart
    genererDiagrammeBtn.addEventListener('click', () => {
        const entrepriseNom = entrepriseDiagrammeSelect.value;
        const mois = moisDiagrammeSelect.value;
        const annee = anneeDiagrammeInput.value;

        if (!entrepriseNom || !mois || !annee) {
            alert("Veuillez sélectionner une entreprise, un mois et une année.");
            return;
        }

        const bilan = db.bilansMensuels.find(b =>
            b.entreprise === entrepriseNom && b.mois === mois && b.annee == annee
        );

        if (bilan) {
            const data = {
                labels: ['Achats', 'Production', 'Ventes', 'Dépenses', 'Masse Salariale'],
                datasets: [{
                    label: 'Répartition Financière',
                    data: [bilan.achats, bilan.production, bilan.ventes, bilan.depenses, bilan.masseSalariale],
                    backgroundColor: ['#e74c3c', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6'],
                    borderColor: ['#c0392b', '#f39c12', '#27ae60', '#2980b9', '#8e44ad'],
                    borderWidth: 1
                }]
            };

            const config = {
                type: 'doughnut',
                data: data,
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                        },
                        title: {
                            display: true,
                            text: `Répartition du Bilan de ${entrepriseNom}`
                        }
                    }
                },
            };

            if (myChart) {
                myChart.destroy();
            }

            const ctx = document.getElementById('evolutionChart').getContext('2d');
            myChart = new Chart(ctx, config);
        } else {
            alert("Aucun bilan trouvé pour cette période et cette entreprise.");
            if (myChart) {
                myChart.destroy();
            }
        }
    });

    // Display financial advice
    conseilBtn.addEventListener('click', () => {
        const entrepriseNom = entrepriseDiagrammeSelect.value;
        const mois = moisDiagrammeSelect.value;
        const annee = anneeDiagrammeInput.value;

        if (!entrepriseNom || !mois || !annee) {
            conseilMessageDiv.textContent = "Veuillez d'abord sélectionner une entreprise, un mois et une année pour obtenir des conseils.";
            return;
        }

        const bilan = db.bilansMensuels.find(b =>
            b.entreprise === entrepriseNom && b.mois === mois && b.annee == annee
        );

        if (!bilan) {
            conseilMessageDiv.textContent = "Aucun bilan trouvé pour cette période. Générez d'abord le bilan pour obtenir des conseils.";
            return;
        }

        const entrepriseData = db.entreprises.find(e => e.entreprise === entrepriseNom);
        const conseilMessage = generateConseil(bilan, entrepriseData);
        conseilMessageDiv.textContent = conseilMessage;
    });

    // --- Initialization 🏁 ---
    loadData();
});