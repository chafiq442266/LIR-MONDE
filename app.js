/**
 * ===================================
 * LireMonde - Application Principale
 * Gestion du DOM, navigation, UI
 * ===================================
 */
 
// ===== ÉTAT GLOBAL =====
let tousLivres = [];        // Cache de tous les livres
let filtreGenreActif = 'tous'; // Filtre genre actif
let rechercheActuelle = '';    // Texte de recherche actuel
let livreEnEdition = null;     // ID du livre en cours d'édition
 
// ===== ÉLÉMENTS DOM =====
const grilleLivres    = document.getElementById('grille-livres');
const filtresGenres   = document.getElementById('filtres-genres');
const barreRecherche  = document.getElementById('barre-recherche');
const navBadge        = document.getElementById('nav-badge-alire');
const listeAlire      = document.getElementById('liste-alire');
const statsAlire      = document.getElementById('stats-alire');
const tableauAdmin    = document.getElementById('tableau-admin');
const compteAdmin     = document.getElementById('compte-admin');
const formLivre       = document.getElementById('form-livre');
const formTitre       = document.getElementById('form-titre');
const btnAnnulerEdit  = document.getElementById('btn-annuler-edit');
const titreForme      = document.getElementById('titre-form');
const modalOverlay    = document.getElementById('modal-overlay');
const confirmOverlay  = document.getElementById('confirm-overlay');
const toastContainer  = document.getElementById('toast-container');
 
// ===== NAVIGATION =====
/**
 * Naviguer vers une page
 * @param {string} pageId - ID de la page cible
 */
function naviguerVers(pageId) {
  // Cacher toutes les pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  // Afficher la page cible
  document.getElementById(`page-${pageId}`).classList.add('active');
 
  // Mettre à jour les liens nav
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.querySelector(`[data-page="${pageId}"]`).classList.add('active');
 
  // Scroll en haut
  window.scrollTo({ top: 0, behavior: 'smooth' });
 
  // Recharger le contenu selon la page
  if (pageId === 'accueil') afficherLivres();
  if (pageId === 'alire') afficherListeAlire();
  if (pageId === 'admin') afficherTableauAdmin();
}
 
// ===== CHARGEMENT INITIAL =====
/**
 * Charger tous les livres depuis l'API et initialiser l'interface
 */
async function initialiser() {
  afficherSquelettes();
  try {
    tousLivres = await getTousLivres();
    afficherLivres();
    genererFiltresGenres();
    mettreAJourBadge();
  } catch (error) {
    afficherErreurChargement();
    afficherToast('Impossible de charger les livres. Vérifiez que JSON Server est lancé.', 'error');
  }
}
 
// ===== AFFICHAGE LIVRES =====
/**
 * Afficher les livres filtrés dans la grille
 */
function afficherLivres() {
  const livresFiltres = filtrerLivres();
 
  if (livresFiltres.length === 0) {
    grilleLivres.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📚</div>
        <h3>Aucun livre trouvé</h3>
        <p>Essayez un autre terme de recherche ou un autre genre.</p>
      </div>`;
    return;
  }
 
  grilleLivres.innerHTML = livresFiltres.map((livre, index) =>
    creerCarteHTML(livre, index)
  ).join('');
 
  // Ajouter les événements sur les cartes
  grilleLivres.querySelectorAll('.book-card').forEach(carte => {
    carte.addEventListener('click', () => ouvrirModaleLivre(parseInt(carte.dataset.id)));
  });
}
 
/**
 * Filtrer les livres selon le genre et la recherche
 * @returns {Array} - Livres filtrés
 */
function filtrerLivres() {
  return tousLivres.filter(livre => {
    const correspondGenre = filtreGenreActif === 'tous' ||
      livre.genre.toLowerCase() === filtreGenreActif.toLowerCase();
 
    const terme = rechercheActuelle.toLowerCase().trim();
    const correspondRecherche = !terme ||
      livre.titre.toLowerCase().includes(terme) ||
      livre.auteur.toLowerCase().includes(terme) ||
      livre.genre.toLowerCase().includes(terme);
 
    return correspondGenre && correspondRecherche;
  });
}
 
/**
 * Créer le HTML d'une carte livre
 * @param {Object} livre - Les données du livre
 * @param {number} index - L'index pour l'animation
 * @returns {string} - HTML de la carte
 */
function creerCarteHTML(livre, index) {
  const imgFallback = `https://via.placeholder.com/300x420/211f1b/c9843a?text=${encodeURIComponent(livre.titre.substring(0,15))}`;
  return `
    <div class="book-card" data-id="${livre.id}" style="animation-delay: ${index * 0.05}s" role="button" tabindex="0" aria-label="Voir les détails de ${livre.titre}">
      <div class="book-cover-wrap">
        <img
          class="book-cover"
          src="${livre.couverture || imgFallback}"
          alt="Couverture de ${livre.titre}"
          loading="lazy"
          onerror="this.src='${imgFallback}'"
        />
        <div class="book-cover-overlay">
          <span class="book-overlay-btn">Voir les détails</span>
        </div>
        <span class="book-genre-badge">${livre.genre}</span>
        <span class="book-alire-indicator ${livre.aLire ? 'visible' : ''}" title="Dans ma liste À lire">🔖</span>
      </div>
      <div class="book-info">
        <h3 class="book-title">${livre.titre}</h3>
        <p class="book-author">${livre.auteur}</p>
      </div>
    </div>`;
}
 
// ===== SQUELETTES (Loading) =====
/**
 * Afficher les squelettes de chargement
 */
function afficherSquelettes() {
  grilleLivres.innerHTML = Array(8).fill(0).map(() => `
    <div class="skeleton">
      <div class="skeleton-cover"></div>
      <div class="skeleton-body">
        <div class="skeleton-line"></div>
        <div class="skeleton-line short"></div>
      </div>
    </div>`).join('');
}
 
/**
 * Afficher un message d'erreur de chargement
 */
function afficherErreurChargement() {
  grilleLivres.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">⚠️</div>
      <h3>Erreur de connexion</h3>
      <p>Impossible de joindre l'API. Lancez JSON Server avec :<br>
      <code style="color:var(--accent);font-size:0.85rem">json-server --watch db.json</code></p>
    </div>`;
}
 
// ===== FILTRES PAR GENRE =====
/**
 * Générer dynamiquement les boutons de filtre par genre
 */
function genererFiltresGenres() {
  const genres = [...new Set(tousLivres.map(l => l.genre))].sort();
  filtresGenres.innerHTML = `
    <button class="filter-btn active" data-genre="tous">Tous</button>
    ${genres.map(genre => `
      <button class="filter-btn" data-genre="${genre}">${genre}</button>
    `).join('')}`;
 
  filtresGenres.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filtresGenres.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filtreGenreActif = btn.dataset.genre;
      afficherLivres();
    });
  });
}
 
// ===== RECHERCHE EN TEMPS RÉEL =====
/**
 * Gérer la saisie dans la barre de recherche
 */
function gererRecherche(e) {
  rechercheActuelle = e.target.value;
  // Synchroniser les deux barres de recherche
  document.querySelectorAll('.search-sync').forEach(input => {
    input.value = rechercheActuelle;
  });
  // Si on est sur la page accueil, filtrer
  if (document.getElementById('page-accueil').classList.contains('active')) {
    afficherLivres();
  }
}
 
// ===== MODALE DÉTAILS =====
/**
 * Ouvrir la modale de détails d'un livre
 * @param {number} id - ID du livre
 */
async function ouvrirModaleLivre(id) {
  try {
    const livre = await getLivreParId(id);
    afficherModaleLivre(livre);
  } catch (error) {
    afficherToast('Impossible de charger les détails du livre.', 'error');
  }
}
 
/**
 * Afficher le contenu de la modale
 * @param {Object} livre - Les données du livre
 */
function afficherModaleLivre(livre) {
  const imgFallback = `https://via.placeholder.com/400x600/211f1b/c9843a?text=${encodeURIComponent(livre.titre.substring(0,15))}`;
  const genreClass = obtenirClasseGenre(livre.genre);
 
  document.getElementById('modal-contenu').innerHTML = `
    <div class="modal-wrapper">
      <button class="modal-close" id="btn-fermer-modal" aria-label="Fermer">✕</button>
      <div class="modal-content">
        <div class="modal-cover-side">
          <img
            class="modal-cover"
            src="${livre.couverture || imgFallback}"
            alt="Couverture de ${livre.titre}"
            onerror="this.src='${imgFallback}'"
          />
          <div class="modal-cover-gradient"></div>
        </div>
        <div class="modal-body">
          <span class="modal-genre">${livre.genre}</span>
          <h2 class="modal-title">${livre.titre}</h2>
          <p class="modal-author">par ${livre.auteur}</p>
          <div class="modal-divider"></div>
          <p class="modal-description">${livre.description}</p>
          <div class="modal-actions">
            <button
              class="btn ${livre.aLire ? 'btn-danger' : 'btn-primary'}"
              id="btn-toggle-alire"
              data-id="${livre.id}"
              data-alire="${livre.aLire}"
            >
              ${livre.aLire ? '🗑️ Retirer de la liste' : '🔖 Ajouter à "À lire"'}
            </button>
            <button class="btn btn-ghost" id="btn-fermer-modal-2">Fermer</button>
          </div>
        </div>
      </div>
    </div>`;
 
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
 
  // Événements de fermeture
  document.getElementById('btn-fermer-modal').addEventListener('click', fermerModale);
  document.getElementById('btn-fermer-modal-2').addEventListener('click', fermerModale);
 
  // Événement toggle À lire
  document.getElementById('btn-toggle-alire').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const id = parseInt(btn.dataset.id);
    const estALire = btn.dataset.alire === 'true';
    await gererToggleALire(id, !estALire);
    fermerModale();
  });
}
 
/**
 * Fermer la modale
 */
function fermerModale() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
}
 
// ===== GESTION "À LIRE" =====
/**
 * Basculer le statut "À lire" d'un livre
 * @param {number} id - ID du livre
 * @param {boolean} nouveauStatut - Nouveau statut
 */
async function gererToggleALire(id, nouveauStatut) {
  try {
    await toggleALire(id, nouveauStatut);
 
    // Mettre à jour le cache local
    const livre = tousLivres.find(l => l.id === id);
    if (livre) livre.aLire = nouveauStatut;
 
    afficherLivres();
    mettreAJourBadge();
 
    const msg = nouveauStatut
      ? `"${livre?.titre}" ajouté à votre liste !`
      : `"${livre?.titre}" retiré de la liste.`;
    afficherToast(msg, nouveauStatut ? 'success' : 'info');
  } catch (error) {
    afficherToast('Impossible de mettre à jour la liste.', 'error');
  }
}
 
/**
 * Mettre à jour le badge de la nav
 */
function mettreAJourBadge() {
  const count = tousLivres.filter(l => l.aLire).length;
  navBadge.textContent = count;
  navBadge.style.display = count > 0 ? 'inline' : 'none';
}
 
// ===== PAGE "À LIRE" =====
/**
 * Afficher la liste des livres marqués "À lire"
 */
function afficherListeAlire() {
  const livresALire = tousLivres.filter(l => l.aLire);
 
  // Stats
  statsAlire.innerHTML = `
    <div class="stat-card">
      <div class="stat-icon">📚</div>
      <div class="stat-info">
        <div class="stat-value">${livresALire.length}</div>
        <div class="stat-label">Livre${livresALire.length > 1 ? 's' : ''} à lire</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">🎭</div>
      <div class="stat-info">
        <div class="stat-value">${new Set(livresALire.map(l => l.genre)).size}</div>
        <div class="stat-label">Genre${new Set(livresALire.map(l => l.genre)).size > 1 ? 's' : ''} différent${new Set(livresALire.map(l => l.genre)).size > 1 ? 's' : ''}</div>
      </div>
    </div>`;
 
  if (livresALire.length === 0) {
    listeAlire.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔖</div>
        <h3>Votre liste est vide</h3>
        <p>Parcourez le catalogue et ajoutez des livres à votre liste "À lire".</p>
      </div>`;
    return;
  }
 
  listeAlire.innerHTML = livresALire.map((livre, index) => {
    const imgFallback = `https://via.placeholder.com/60x80/211f1b/c9843a?text=?`;
    return `
      <div class="alire-item" style="animation-delay: ${index * 0.07}s">
        <img
          class="alire-cover"
          src="${livre.couverture || imgFallback}"
          alt="${livre.titre}"
          onerror="this.src='${imgFallback}'"
        />
        <div class="alire-info">
          <h3 class="alire-titre">${livre.titre}</h3>
          <p class="alire-auteur">${livre.auteur}</p>
        </div>
        <span class="alire-genre-badge">${livre.genre}</span>
        <button
          class="alire-remove"
          data-id="${livre.id}"
          title="Retirer de la liste"
          aria-label="Retirer ${livre.titre} de la liste"
        >✕</button>
      </div>`;
  }).join('');
 
  // Ajouter événements de suppression
  listeAlire.querySelectorAll('.alire-remove').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = parseInt(e.currentTarget.dataset.id);
      await gererToggleALire(id, false);
      afficherListeAlire();
    });
  });
}
 
// ===== PAGE ADMIN =====
/**
 * Afficher le tableau admin avec tous les livres
 */
async function afficherTableauAdmin() {
  try {
    tousLivres = await getTousLivres();
    compteAdmin.textContent = `${tousLivres.length} livre${tousLivres.length > 1 ? 's' : ''}`;
 
    if (tousLivres.length === 0) {
      tableauAdmin.querySelector('tbody').innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center;padding:3rem;color:var(--text-muted)">
            Aucun livre dans la base de données.
          </td>
        </tr>`;
      return;
    }
 
    tableauAdmin.querySelector('tbody').innerHTML = tousLivres.map(livre => {
      const imgFallback = `https://via.placeholder.com/36x48/211f1b/c9843a?text=?`;
      const genreClass = obtenirClasseGenre(livre.genre);
      return `
        <tr>
          <td>
            <div class="table-book-info">
              <img
                class="table-cover"
                src="${livre.couverture || imgFallback}"
                alt="${livre.titre}"
                onerror="this.src='${imgFallback}'"
              />
              <div>
                <div class="table-title">${livre.titre}</div>
                <div class="table-author">${livre.auteur}</div>
              </div>
            </div>
          </td>
          <td><span class="genre-pill ${genreClass}">${livre.genre}</span></td>
          <td style="max-width:250px;color:var(--text-muted);font-size:0.8rem">${livre.description.substring(0, 80)}...</td>
          <td>
            <span class="table-alire-badge ${livre.aLire ? 'oui' : 'non'}">
              ${livre.aLire ? '🔖 Oui' : '— Non'}
            </span>
          </td>
          <td>
            <div class="table-actions">
              <button class="action-btn action-edit" data-id="${livre.id}" title="Modifier">✏️</button>
              <button class="action-btn action-delete" data-id="${livre.id}" title="Supprimer">🗑️</button>
            </div>
          </td>
        </tr>`;
    }).join('');
 
    // Événements modifier
    tableauAdmin.querySelectorAll('.action-edit').forEach(btn => {
      btn.addEventListener('click', () => chargerFormModification(parseInt(btn.dataset.id)));
    });
 
    // Événements supprimer
    tableauAdmin.querySelectorAll('.action-delete').forEach(btn => {
      btn.addEventListener('click', () => confirmerSuppression(parseInt(btn.dataset.id)));
    });
 
  } catch (error) {
    afficherToast('Impossible de charger les données admin.', 'error');
  }
}
 
// ===== FORMULAIRE ADMIN =====
/**
 * Gérer la soumission du formulaire (Ajout ou Modification)
 */
async function gererFormulaireLivre(e) {
  e.preventDefault();
 
  // Récupérer les valeurs du formulaire
  const donnees = {
    titre:       document.getElementById('input-titre').value.trim(),
    auteur:      document.getElementById('input-auteur').value.trim(),
    genre:       document.getElementById('input-genre').value,
    description: document.getElementById('input-description').value.trim(),
    couverture:  document.getElementById('input-couverture').value.trim(),
    aLire:       false
  };
 
  // Validation basique
  if (!donnees.titre || !donnees.auteur || !donnees.genre || !donnees.description) {
    afficherToast('Veuillez remplir tous les champs obligatoires.', 'error');
    return;
  }
 
  try {
    if (livreEnEdition) {
      // Mode modification - conserver le statut aLire existant
      const livreExistant = tousLivres.find(l => l.id === livreEnEdition);
      donnees.aLire = livreExistant ? livreExistant.aLire : false;
      await modifierLivre(livreEnEdition, donnees);
      afficherToast(`"${donnees.titre}" modifié avec succès !`, 'success');
    } else {
      // Mode ajout
      await ajouterLivre(donnees);
      afficherToast(`"${donnees.titre}" ajouté avec succès !`, 'success');
    }
 
    reinitialiserFormulaire();
    await afficherTableauAdmin();
    tousLivres = await getTousLivres();
    mettreAJourBadge();
 
  } catch (error) {
    afficherToast('Une erreur est survenue. Réessayez.', 'error');
  }
}
 
/**
 * Charger les données d'un livre dans le formulaire pour modification
 * @param {number} id - ID du livre à modifier
 */
function chargerFormModification(id) {
  const livre = tousLivres.find(l => l.id === id);
  if (!livre) return;
 
  livreEnEdition = id;
 
  document.getElementById('input-titre').value       = livre.titre;
  document.getElementById('input-auteur').value      = livre.auteur;
  document.getElementById('input-genre').value       = livre.genre;
  document.getElementById('input-description').value = livre.description;
  document.getElementById('input-couverture').value  = livre.couverture || '';
 
  titreForme.textContent = '✏️ Modifier le livre';
  btnAnnulerEdit.style.display = 'inline-flex';
 
  // Scroll vers le formulaire
  document.getElementById('admin-form-section').scrollIntoView({ behavior: 'smooth' });
}
 
/**
 * Réinitialiser le formulaire
 */
function reinitialiserFormulaire() {
  formLivre.reset();
  livreEnEdition = null;
  titreForme.textContent = '➕ Ajouter un livre';
  btnAnnulerEdit.style.display = 'none';
}
 
// ===== SUPPRESSION AVEC CONFIRMATION =====
let suppressionEnAttente = null;
 
/**
 * Afficher la boîte de confirmation de suppression
 * @param {number} id - ID du livre à supprimer
 */
function confirmerSuppression(id) {
  const livre = tousLivres.find(l => l.id === id);
  suppressionEnAttente = id;
 
  document.getElementById('confirm-message').textContent =
    `Êtes-vous sûr de vouloir supprimer "${livre?.titre}" ? Cette action est irréversible.`;
 
  confirmOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}
 
/**
 * Exécuter la suppression confirmée
 */
async function executerSuppression() {
  if (!suppressionEnAttente) return;
 
  const livre = tousLivres.find(l => l.id === suppressionEnAttente);
  try {
    await supprimerLivre(suppressionEnAttente);
    afficherToast(`"${livre?.titre}" supprimé.`, 'info');
    fermerConfirmation();
    await afficherTableauAdmin();
    tousLivres = await getTousLivres();
    mettreAJourBadge();
  } catch (error) {
    afficherToast('Impossible de supprimer le livre.', 'error');
    fermerConfirmation();
  }
}
 
/**
 * Fermer la boîte de confirmation
 */
function fermerConfirmation() {
  confirmOverlay.classList.remove('open');
  document.body.style.overflow = '';
  suppressionEnAttente = null;
}
 
// ===== TOASTS (Notifications) =====
/**
 * Afficher une notification toast
 * @param {string} message - Le message à afficher
 * @param {string} type - Type : 'success' | 'error' | 'info'
 */
function afficherToast(message, type = 'success') {
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type]}</span>
    <span>${message}</span>`;
 
  toastContainer.appendChild(toast);
 
  // Auto-suppression après 3.5 secondes
  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
 
// ===== UTILITAIRES =====
/**
 * Obtenir la classe CSS pour un genre
 * @param {string} genre - Le genre du livre
 * @returns {string} - La classe CSS
 */
function obtenirClasseGenre(genre) {
  const classes = {
    'Classique':       'genre-classique',
    'Science-fiction': 'genre-science-fiction',
    'Drame':           'genre-drame',
    'Fantasy':         'genre-fantasy'
  };
  return classes[genre] || 'genre-default';
}
 
// ===== INITIALISATION DES ÉVÉNEMENTS =====
document.addEventListener('DOMContentLoaded', () => {
  // Navigation
  document.querySelectorAll('.nav-link').forEach(lien => {
    lien.addEventListener('click', () => naviguerVers(lien.dataset.page));
  });
 
  // Footer navigation
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => naviguerVers(el.dataset.nav));
  });
 
  // Recherche (toutes les instances)
  document.querySelectorAll('.search-sync').forEach(input => {
    input.addEventListener('input', gererRecherche);
  });
 
  // Fermer modale au clic sur l'overlay
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) fermerModale();
  });
 
  // Fermer avec Échap
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalOverlay.classList.contains('open')) fermerModale();
      if (confirmOverlay.classList.contains('open')) fermerConfirmation();
    }
  });
 
  // Formulaire admin
  formLivre.addEventListener('submit', gererFormulaireLivre);
  btnAnnulerEdit.addEventListener('click', reinitialiserFormulaire);
 
  // Confirmation suppression
  document.getElementById('btn-confirmer-suppression').addEventListener('click', executerSuppression);
  document.getElementById('btn-annuler-suppression').addEventListener('click', fermerConfirmation);
  confirmOverlay.addEventListener('click', (e) => {
    if (e.target === confirmOverlay) fermerConfirmation();
  });
 
  // Lancer l'application
  initialiser();
});