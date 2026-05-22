/**
 * ===================================
 * LireMonde - API Service
 * Gestion de toutes les requêtes REST
 * ===================================
 */
 
// URL de base de l'API (JSON Server)
const API_URL = 'http://localhost:3000/livres';
 
/**
 * Récupérer tous les livres
 * @returns {Promise<Array>} - Liste de tous les livres
 */
async function getTousLivres() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);
    const livres = await response.json();
    return livres;
  } catch (error) {
    console.error('Erreur lors de la récupération des livres:', error);
    throw error;
  }
}
 
/**
 * Récupérer un livre par son ID
 * @param {number} id - L'identifiant du livre
 * @returns {Promise<Object>} - Le livre trouvé
 */
async function getLivreParId(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) throw new Error(`Livre introuvable (ID: ${id})`);
    const livre = await response.json();
    return livre;
  } catch (error) {
    console.error(`Erreur lors de la récupération du livre ${id}:`, error);
    throw error;
  }
}
 
/**
 * Ajouter un nouveau livre
 * @param {Object} livre - Les données du nouveau livre
 * @returns {Promise<Object>} - Le livre créé
 */
async function ajouterLivre(livre) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(livre)
    });
    if (!response.ok) throw new Error(`Erreur lors de l'ajout: ${response.status}`);
    const nouveauLivre = await response.json();
    return nouveauLivre;
  } catch (error) {
    console.error('Erreur lors de l\'ajout du livre:', error);
    throw error;
  }
}
 
/**
 * Modifier un livre existant (remplacement complet)
 * @param {number} id - L'identifiant du livre
 * @param {Object} livre - Les nouvelles données du livre
 * @returns {Promise<Object>} - Le livre modifié
 */
async function modifierLivre(id, livre) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(livre)
    });
    if (!response.ok) throw new Error(`Erreur lors de la modification: ${response.status}`);
    const livreModifie = await response.json();
    return livreModifie;
  } catch (error) {
    console.error(`Erreur lors de la modification du livre ${id}:`, error);
    throw error;
  }
}
 
/**
 * Supprimer un livre
 * @param {number} id - L'identifiant du livre à supprimer
 * @returns {Promise<void>}
 */
async function supprimerLivre(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error(`Erreur lors de la suppression: ${response.status}`);
    return true;
  } catch (error) {
    console.error(`Erreur lors de la suppression du livre ${id}:`, error);
    throw error;
  }
}
 
/**
 * Basculer le statut "À lire" d'un livre (PATCH)
 * @param {number} id - L'identifiant du livre
 * @param {boolean} statut - Le nouveau statut (true/false)
 * @returns {Promise<Object>} - Le livre mis à jour
 */
async function toggleALire(id, statut) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ aLire: statut })
    });
    if (!response.ok) throw new Error(`Erreur lors de la mise à jour: ${response.status}`);
    const livreMAJ = await response.json();
    return livreMAJ;
  } catch (error) {
    console.error(`Erreur lors du toggle À lire du livre ${id}:`, error);
    throw error;
  }
}